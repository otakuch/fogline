extends Node3D
## Presentation of public weapon and damage events; audio assets are original procedural SFX.
const SOUNDS={
 "antinavire":preload("res://assets/audio/sfx_antiship.wav"),
 "mer_air":preload("res://assets/audio/sfx_sam.wav"),
 "canon":preload("res://assets/audio/sfx_cannon.wav"),
 "torpille":preload("res://assets/audio/sfx_torpedo.wav"),
 "hit":preload("res://assets/audio/sfx_impact.wav"),
 "intercepted":preload("res://assets/audio/sfx_intercept.wav"),
 "damage":preload("res://assets/audio/sfx_damage.wav"),
 "attempt_failed":preload("res://assets/audio/sfx_failure.wav"),
 "ping":preload("res://assets/audio/sfx_ping.wav")
}
const RADIO={
 "fire":preload("res://assets/audio/radio_fire.wav"),
 "flood":preload("res://assets/audio/radio_flood.wav"),
 "team_start":preload("res://assets/audio/radio_team_start.wav"),
 "team_cancel":preload("res://assets/audio/radio_team_cancel.wav"),
 "hazard_clear":preload("res://assets/audio/radio_hazard_clear.wav"),
 "repair_done":preload("res://assets/audio/radio_repair_done.wav"),
 "lost":preload("res://assets/audio/radio_lost.wav")
}
const MAX_VOICES=6
var radio:AudioStreamPlayer
var radio_volume:=.55
var radio_count:=0
var seen_support:=0
var last_radio:=""
var radio_priority:=0
var radio_caption:=""
var listener_camera:Camera3D
var underwater:AudioStreamPlayer
var own_sub_selected:=false
var session_running:=false
const WATER=preload("res://assets/audio/sfx_underwater.wav")
var voices:Array[AudioStreamPlayer3D]=[]
var voice_rank:Dictionary={}
var voice_serial:Dictionary={}
var serial:=0
var markers:Array[MeshInstance3D]=[]
var current:Array[Dictionary]=[]
var session=""
var last_time:=-1.0
var seen_weapon:=0
var seen_damage:=0
var volume:=.60
var dispatch_count:=0
var last_sound:=""
var level:=2
var reduced:=false
func _ready()->void:
    for i in range(MAX_VOICES):
        var p:=AudioStreamPlayer3D.new()
        p.attenuation_model=AudioStreamPlayer3D.ATTENUATION_DISABLED
        p.max_polyphony=1
        p.panning_strength=.85
        add_child(p);voices.append(p)
    radio=AudioStreamPlayer.new();add_child(radio);set_radio_volume(radio_volume)
    underwater=AudioStreamPlayer.new();add_child(underwater)
    var loop:AudioStreamWAV=WATER.duplicate()
    loop.loop_mode=AudioStreamWAV.LOOP_FORWARD;loop.loop_end=int(loop.data.size()/2)
    underwater.stream=loop
    var sphere:=SphereMesh.new();sphere.radius=.6;sphere.height=1.2
    var mat:=StandardMaterial3D.new();mat.shading_mode=BaseMaterial3D.SHADING_MODE_UNSHADED
    mat.albedo_color=Color("#efab58")
    mat.emission_enabled=true;mat.emission=Color("#efab58");mat.emission_energy_multiplier=1.2
    for i in range(12):
        var mark:=MeshInstance3D.new();mark.mesh=sphere;mark.material_override=mat
        mark.cast_shadow=GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
        add_child(mark);mark.hide();markers.append(mark)
func set_volume(v:float)->void:
    volume=clampf(v,0,1)
    for p in voices:
        p.volume_db=spatial_gain(p.global_position)
        if volume==0:p.stop()
    update_water()
func set_radio_volume(v:float)->void:
    radio_volume=clampf(v,0,1)
    if is_instance_valid(radio):
        radio.volume_db=linear_to_db(maxf(radio_volume*.65,.0001))
        if radio_volume==0:radio.stop()
func spatial_gain(point:Vector3)->float:
    var distance:=0.0
    if is_instance_valid(listener_camera):
        var reference:float=[1000.,350.,65.,12.][clampi(level,0,3)]
        distance=listener_camera.global_position.distance_to(point)/reference
    return linear_to_db(maxf(volume*.45/(1.+distance*.65),.0001))
func _process(_dt:float)->void:
    for p in voices:
        if p.playing:
            p.volume_db=spatial_gain(p.global_position)
            p.panning_strength=[.35,.55,.80,1.][clampi(level,0,3)]
func update_water()->void:
    if not is_instance_valid(underwater):return
    underwater.volume_db=linear_to_db(maxf(volume*.25,.0001))
    if session_running and own_sub_selected and level>=2 and volume>0:
        if not underwater.playing:underwater.play()
    else:underwater.stop()
func stop_all()->void:
    for p in voices:p.stop()
    voice_rank.clear();voice_serial.clear()
    if is_instance_valid(radio):radio.stop()
    if is_instance_valid(underwater):underwater.stop()
func reset_connection()->void:
    session_running=false;own_sub_selected=false
    session="";last_time=-1.;seen_weapon=0;seen_damage=0;seen_support=0;radio_caption="";current.clear();stop_all()
    for p in voices:p.stream=null
    if is_instance_valid(radio):radio.stream=null
    for m in markers:m.hide()
func set_view(v:int,r:bool)->void:
    level=v;reduced=r;draw_at(last_time);update_water()
func dispatch(sound:String,priority:bool,point:Dictionary)->void:
    if volume<=0 or not SOUNDS.has(sound) or not valid_point(point):return
    var voice:AudioStreamPlayer3D=null
    for p in voices:
        if not p.playing:voice=p;break
    var rank:=3 if priority else (2 if sound in ["hit","intercepted"] else 1)
    if voice==null:
        # Critical damage cannot be cut off by a routine launch.
        var victim:AudioStreamPlayer3D=null
        for p in voices:
            if int(voice_rank.get(p,0))>=rank:continue
            if victim==null or int(voice_rank.get(p,0))<int(voice_rank.get(victim,0)) or (voice_rank.get(p)==voice_rank.get(victim) and int(voice_serial.get(p,0))<int(voice_serial.get(victim,0))):victim=p
        if victim!=null:voice=victim;voice.stop()
    if voice==null:return
    serial+=1;voice_rank[voice]=rank;voice_serial[voice]=serial
    voice.panning_strength=[.35,.55,.80,1.][clampi(level,0,3)]
    voice.stream=SOUNDS[sound]
    voice.global_position=Vector3(float(point.x),.5,float(point.y))
    voice.volume_db=spatial_gain(voice.global_position)
    voice.play();dispatch_count+=1;last_sound=sound
func valid_point(p:Variant)->bool:
    return p is Dictionary and p.has("x") and p.has("y") and (p.x is float or p.x is int) and (p.y is float or p.y is int) and is_finite(float(p.x)) and is_finite(float(p.y))
func ingest(s:Dictionary)->void:
    var now:=float(s.get("time",0))
    var key:=str(s.get("runId","legacy"))+"/"+str(s.get("mission",""))+"/"+str(s.get("country",""))+"/"+str(s.get("seed",""))
    var baseline:=key!=session or now<last_time
    if baseline:reset_connection();session=key
    last_time=now
    var active:bool=s.get("active",false)
    var running:bool=active and not s.get("paused",true)
    session_running=running;own_sub_selected=false
    for u in s.get("units",[]):
        if u.get("id")==s.get("selectedUnit") and u.get("underwater",false):own_sub_selected=true
    if not running:stop_all()
    update_water()
    # Damage first, then weapon sounds; a fixed voice budget prevents a barrage of overlapping cues.
    for e in s.get("damageEvents",[]):
        var id:=int(e.get("id",0))
        if id<=seen_damage:continue
        seen_damage=id
        var age:=now-float(e.get("time",now))
        if baseline or not active or age<0 or age>3 or not valid_point(e.get("point")):continue
        if not e.get("zone") in ["propulsion","sensors","defense"]:continue
        current.append(e.duplicate(true))
        if running and age<=1.25:dispatch("damage",true,e.point)
    for e in s.get("weaponEvents",[]):
        var id:=int(e.get("id",0))
        if id<=seen_weapon:continue
        seen_weapon=id
        var age:=now-float(e.get("time",now))
        if baseline or not running or age<0 or age>1.25 or not valid_point(e.get("point")):continue
        if e.get("stage")=="launch" and e.get("family") in ["canon","mer_air","antinavire","torpille"]:dispatch(str(e.family),false,e.point)
        elif e.get("stage")=="resolve" and e.get("result") in ["hit","intercepted","attempt_failed"]:dispatch(str(e.result),false,e.point)
    var selected_voice:=""
    var selected_priority:=0
    for e in s.get("supportEvents",[]):
        var id:=int(e.get("id",0))
        if id<=seen_support:continue
        seen_support=id
        var age:=now-float(e.get("time",now))
        if baseline or not active or age<0 or age>1.25 or not valid_point(e.get("point")):continue
        var kind:=str(e.get("kind",""))
        if kind=="ping":
            radio_caption="Sonar actif émis"
            if running:dispatch("ping",true,e.point)
        elif RADIO.has(kind):
            radio_caption=str(e.get("unit",""))+" • "+str({"fire":"Incendie signalé","flood":"Voie d’eau signalée","team_start":"Équipe affectée","team_cancel":"Équipe rappelée","hazard_clear":"Avarie maîtrisée","repair_done":"Réparation temporaire achevée","lost":"Navire perdu"}[kind])
            var priority:int=3 if kind=="lost" else (2 if kind in ["fire","flood"] else 1)
            if priority>=selected_priority:
                selected_voice=kind;selected_priority=priority
    # One voice per snapshot; urgent events may preempt routine chatter.
    if running and radio_volume>0 and not selected_voice.is_empty() and (not radio.playing or selected_priority>=radio_priority):
        if radio.playing:radio.stop()
        radio.stream=RADIO[selected_voice];radio.play();radio_count+=1;last_radio=selected_voice;radio_priority=selected_priority
    current=current.filter(func(e):return active and now-float(e.time)<=3.0)
    while current.size()>12:current.pop_front()
    draw_at(now)
func draw_at(now:float)->void:
    for i in range(markers.size()):
        var m:=markers[i];m.hide()
        if reduced or level!=2 or i>=current.size():continue
        var e:=current[i];var age:=maxf(0,now-float(e.time))
        m.position=Vector3(float(e.point.x),1.1,float(e.point.y))
        m.scale=Vector3.ONE*(.8+age*.6);m.show()
func shutdown_audio()->void:
    session_running=false
    stop_all()
    for p in voices:
        if is_instance_valid(p):p.stream=null
    if is_instance_valid(radio):radio.stream=null
    if is_instance_valid(underwater):underwater.stream=null

func _exit_tree()->void:
    shutdown_audio()
