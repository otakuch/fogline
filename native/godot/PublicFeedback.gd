extends Node3D
## Presentation of public, already-resolved events, never a weapon simulator.
## No predictions, hidden targets, or inferred altitude. All lines are schematic.
const SEA = preload("res://assets/audio/sea_ambience.wav")
const CUE_OK = preload("res://assets/audio/intercept_confirm.wav")
const CUE_FAIL = preload("res://assets/audio/intercept_attempt.wav")
const AGE_LIMIT := 8.0
const MAX_EVENTS := 12
var mesh_node: MeshInstance3D
var sea: AudioStreamPlayer
var cue: AudioStreamPlayer
var current_events: Array[Dictionary] = []
var last_event_id := 0
var session_key := ""
var last_time := -1.0
var running := false
var visual_level := 2
var motion_reduced := false
var ambience_volume := .36
var alert_volume := .55
var cue_count := 0 # instrumentation of actual dispatches, not a game score
var connected := false
var render_key := ""

func _ready() -> void:
    mesh_node=MeshInstance3D.new()
    mesh_node.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
    add_child(mesh_node)
    var m:=StandardMaterial3D.new()
    m.shading_mode=BaseMaterial3D.SHADING_MODE_UNSHADED
    m.vertex_color_use_as_albedo=true
    m.transparency=BaseMaterial3D.TRANSPARENCY_ALPHA
    mesh_node.material_override=m
    sea=AudioStreamPlayer.new()
    var loop: AudioStreamWAV=SEA.duplicate()
    loop.loop_mode=AudioStreamWAV.LOOP_FORWARD
    loop.loop_end=int(loop.data.size()/2) # mono 16-bit source
    sea.stream=loop
    add_child(sea)
    cue=AudioStreamPlayer.new()
    add_child(cue)
    set_ambience(ambience_volume)
    set_alerts(alert_volume)

func set_ambience(v: float) -> void:
    ambience_volume=clampf(v,0,1)
    if is_instance_valid(sea):
        sea.volume_db=linear_to_db(maxf(ambience_volume,.0001))
        if ambience_volume==0:sea.stop()
        elif running and not sea.playing:sea.play()

func set_alerts(v: float) -> void:
    alert_volume=clampf(v,0,1)
    if is_instance_valid(cue):
        cue.volume_db=linear_to_db(maxf(alert_volume,.0001))
        if alert_volume==0:cue.stop()

func reset_connection() -> void:
    connected=false
    running=false
    last_time=-1.0
    current_events.clear()
    render_key=""
    if is_instance_valid(mesh_node):mesh_node.mesh=null
    if is_instance_valid(sea):sea.stop()
    if is_instance_valid(cue):cue.stop()

func set_view(next: int, reduced: bool) -> void:
    visual_level=next
    motion_reduced=reduced
    if is_instance_valid(mesh_node):
        mesh_node.visible=visual_level<3
        redraw()

func point_valid(p: Variant) -> bool:
    return p is Dictionary and p.has("x") and p.has("y") and (p.x is float or p.x is int) and (p.y is float or p.y is int) and is_finite(float(p.x)) and is_finite(float(p.y))

func ingest(data: Dictionary) -> void:
    var now:=float(data.get("time",0))
    var key:=str(data.get("mission",""))+"/"+str(data.get("country",""))+"/"+str(data.get("seed",""))
    var baseline:=not connected or session_key!=key or now<last_time
    connected=true
    session_key=key
    last_time=now
    running=data.get("active",false) and not data.get("paused",true)
    if not running:
        sea.stop()
        cue.stop()
    elif ambience_volume>0 and not sea.playing:sea.play()
    var new_cue:=""
    if baseline:
        current_events.clear();last_event_id=0
        cue.stop()
    for e in data.get("defenseEvents",[]):
        var id:=int(e.get("id",0))
        if id<=last_event_id:continue
        last_event_id=id
        if baseline or not data.get("active",false):continue
        if not point_valid(e.get("origin")) or not point_valid(e.get("point")):continue
        if e.get("result") not in ["intercepted","attempt_failed"]:continue
        var age:=now-float(e.get("time",now))
        if age<0 or age>AGE_LIMIT:continue
        current_events.append(e.duplicate(true))
        # At most one cue per snapshot. No backlog replay on connecting or resuming.
        if running and age<=3.0:new_cue=str(e.result)
    current_events=current_events.filter(func(e):return now-float(e.time)<=AGE_LIMIT and now>=float(e.time))
    if not data.get("active",false):current_events.clear()
    while current_events.size()>MAX_EVENTS:current_events.pop_front()
    if not new_cue.is_empty() and alert_volume>0:
        cue.stream=CUE_OK if new_cue=="intercepted" else CUE_FAIL
        cue.play();cue_count+=1
    redraw()

func add_line(st: SurfaceTool,a: Vector3,b: Vector3,col: Color) -> void:
    st.set_color(col);st.add_vertex(a)
    st.set_color(col);st.add_vertex(b)

func redraw() -> void:
    if not is_instance_valid(mesh_node):return
    var key:=str(current_events)+"/"+str(visual_level)+"/"+str(motion_reduced)
    if key==render_key:return
    render_key=key
    mesh_node.visible=visual_level<3
    if current_events.is_empty():
        mesh_node.mesh=null
        return
    var st:=SurfaceTool.new()
    st.begin(Mesh.PRIMITIVE_LINES)
    var radius: float=[6.0,2.4,.8,0.5][visual_level]
    for e in current_events:
        var a:=Vector3(float(e.origin.x),.76,float(e.origin.y))
        var b:=Vector3(float(e.point.x),.76,float(e.point.y))
        var color:=Color("#89dfc6") if e.result=="intercepted" else Color("#e5ad68")
        # Segmented line = report of an event, explicitly not a projectile flight.
        if not motion_reduced:
            for i in range(10):
                add_line(st,a.lerp(b,float(i)/10),a.lerp(b,(float(i)+.55)/10),Color(color,.65))
        for i in range(32):
            var th:=TAU*float(i)/32
            var th2:=TAU*float(i+1)/32
            add_line(st,b+Vector3(cos(th)*radius,0,sin(th)*radius),b+Vector3(cos(th2)*radius,0,sin(th2)*radius),color)
        if e.result=="intercepted":
            add_line(st,b+Vector3(-radius*.5,0,-radius*.5),b+Vector3(radius*.5,0,radius*.5),color)
            add_line(st,b+Vector3(-radius*.5,0,radius*.5),b+Vector3(radius*.5,0,-radius*.5),color)
    mesh_node.mesh=st.commit()

func shutdown_audio()->void:
    running=false
    if is_instance_valid(sea):
        sea.stop()
        sea.stream=null
    if is_instance_valid(cue):
        cue.stop()
        cue.stream=null

func _exit_tree()->void:
    shutdown_audio()
