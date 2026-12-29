extends Control
## A bounded read-only public snapshot journal. No orders, hidden world, or interpolation of contacts.
const LIMIT=600
var frames:Array[Dictionary]=[]
var session:=""
var cursor:=0
var playing:=false
var accumulator:=0.
var replay_speed:=1.0
var board:Control
var seek:HSlider
var caption:Label
var play_button:Button
var close_button:Button
signal closed
class Plot extends Control:
    var frame:Dictionary={}
    var region:Rect2=Rect2()
    func _draw()->void:
        var r:=Rect2(Vector2(24,18),size-Vector2(48,36))
        draw_rect(r,Color("#081c28"))
        for i in range(1,8):
            var x:=r.position.x+r.size.x*i/8.
            var y:=r.position.y+r.size.y*i/8.
            draw_line(Vector2(x,r.position.y),Vector2(x,r.end.y),Color("#183d49"))
            draw_line(Vector2(r.position.x,y),Vector2(r.end.x,y),Color("#183d49"))
        if frame.is_empty():return
        var pts:Array[Vector2]=[]
        for u in frame.units:pts.append(Vector2(u.x,u.y))
        for e in frame.events:pts.append(Vector2(e.point.x,e.point.y))
        if pts.is_empty():return
        var lo:=pts[0];var hi:=pts[0]
        for p in pts:lo=lo.min(p);hi=hi.max(p)
        if region.size!=Vector2.ZERO:
            lo=region.position;hi=region.end
        var span:=maxf(40.,maxf(hi.x-lo.x,hi.y-lo.y))*1.28
        var center:Vector2=(hi+lo)*.5
        var scale:=minf(r.size.x,r.size.y)/span
        var font:=ThemeDB.fallback_font
        for u in frame.units:
            var p:=r.get_center()+(Vector2(u.x,u.y)-center)*scale
            draw_rect(Rect2(p-Vector2(6,6),Vector2(12,12)),Color("#8fe6c6"),false,2.)
            draw_string(font,p+Vector2(10,-10),str(u.id),HORIZONTAL_ALIGNMENT_LEFT,-1,16,Color("#b7ded8"))
        for e in frame.events:
            var p:=r.get_center()+(Vector2(e.point.x,e.point.y)-center)*scale
            var c:=Color("#e7b46d") if e.stage=="resolve" else Color("#81daf1")
            draw_arc(p,13.,0.,TAU,32,c,2.,true)
            draw_line(p-Vector2(4,0),p+Vector2(4,0),c,2.)
            draw_line(p-Vector2(0,4),p+Vector2(0,4),c,2.)
            draw_string(font,p+Vector2(16,12),"RÉSOLUTION" if e.stage=="resolve" else "LANCEMENT",HORIZONTAL_ALIGNMENT_LEFT,-1,15,c)
        draw_rect(r,Color("#326170"),false,1.)
func _ready()->void:
    set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
    mouse_filter=Control.MOUSE_FILTER_STOP
    var shade:=ColorRect.new();shade.color=Color(.012,.025,.035,.92)
    add_child(shade);shade.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT);shade.mouse_filter=Control.MOUSE_FILTER_IGNORE
    var panel:=PanelContainer.new();add_child(panel)
    panel.set_anchors_and_offsets_preset(Control.PRESET_CENTER)
    panel.offset_left=-615;panel.offset_right=615;panel.offset_top=-415;panel.offset_bottom=415
    var col:=VBoxContainer.new();panel.add_child(col);col.add_theme_constant_override("separation",10)
    var head:=HBoxContainer.new();col.add_child(head)
    var title:=Label.new();title.text="REJEU DES ENGAGEMENTS • JOURNAL PUBLIC";title.add_theme_font_size_override("font_size",24);title.size_flags_horizontal=Control.SIZE_EXPAND_FILL;head.add_child(title)
    close_button=Button.new();close_button.text="Fermer · Échap";head.add_child(close_button);close_button.pressed.connect(close)
    board=Plot.new();board.custom_minimum_size=Vector2(1100,545);col.add_child(board)
    caption=Label.new();caption.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART;caption.custom_minimum_size.y=54;col.add_child(caption)
    var row:=HBoxContainer.new();col.add_child(row)
    play_button=Button.new();play_button.text="Lecture";row.add_child(play_button);play_button.pressed.connect(toggle)
    var speed:=OptionButton.new();row.add_child(speed)
    speed.add_item("×1");speed.add_item("×½");speed.item_selected.connect(func(i:int):replay_speed=0.5 if i==1 else 1.0)
    seek=HSlider.new();seek.min_value=0.;seek.step=1.;seek.size_flags_horizontal=Control.SIZE_EXPAND_FILL;row.add_child(seek)
    seek.value_changed.connect(func(v):show_frame(int(v)))
    var note:=Label.new();note.text="Échantillons publics enregistrés • positions observées, aucun ordre ni trajectoire extrapolée.";note.add_theme_font_size_override("font_size",16);col.add_child(note)
    hide()
func reset(key:String)->void:
    close()
    session=key;frames.clear();cursor=0
func record(s:Dictionary)->void:
    if int(s.get("schema",0))!=1 or not s.has("runId"):return
    var key:=str(s.runId)+"/"+str(s.get("country",""))+"/"+str(s.get("seed",""))+"/"+str(s.get("mission",""))
    var now:=float(s.get("time",0.))
    if key!=session or (not frames.is_empty() and now<float(frames.back().time)):reset(key)
    var events:Array=[]
    for e in s.get("weaponEvents",[]):
        if not e is Dictionary or not e.get("point") is Dictionary:continue
        if not e.point.has("x") or not e.point.has("y"):continue
        var age:=now-float(e.get("time",now))
        if age<0. or age>2.6 or not e.get("stage") in ["launch","resolve"]:continue
        events.append({"id":e.get("id"),"time":e.get("time"),"stage":e.stage,"family":str(e.get("family","")),"result":str(e.get("result","")),"point":{"x":float(e.point.x),"y":float(e.point.y)}})
    var units:Array=[]
    for u in s.get("units",[]):
        if u.get("surface",u.get("knownType","") in ["fregate","navire_surface"]) and u.has("x") and u.has("y"):
            units.append({"id":str(u.id),"x":float(u.x),"y":float(u.y)})
    if units.is_empty():return
    var frame:Dictionary={"time":now,"units":units,"events":events}
    if not frames.is_empty() and floori(now/.7)==floori(float(frames.back().time)/.7):
        frames[-1]=frame
        return
    frames.append(frame)
    if frames.size()>LIMIT:frames.pop_front()
func open()->void:
    if frames.is_empty():return
    playing=false;play_button.text="Lecture";accumulator=0.;seek.max_value=frames.size()-1
    var points:Array[Vector2]=[]
    for f in frames:
        for u in f.units:points.append(Vector2(u.x,u.y))
        for e in f.events:points.append(Vector2(e.point.x,e.point.y))
    if not points.is_empty():
        var bounds:=Rect2(points[0],Vector2.ZERO)
        for p in points:bounds=bounds.expand(p)
        board.region=bounds
    var idx:=0
    for i in range(frames.size()):
        if not frames[i].events.is_empty():idx=i;break
    seek.set_value_no_signal(idx);show_frame(idx);show()
func close()->void:
    if visible:hide();playing=false;closed.emit()
func show_frame(i:int)->void:
    if frames.is_empty():return
    cursor=clampi(i,0,frames.size()-1)
    var f:Dictionary=frames[cursor]
    board.frame=f;board.queue_redraw()
    var t:=int(f.time)
    var txt:Array[String]=[]
    for e in f.events:
        var family:String={"mer_air":"mer-air","antinavire":"antinavire","canon":"canon","torpille":"torpille"}.get(e.family,e.family)
        var result:String={"intercepted":"interception","hit":"impact","miss":"manqué","destroyed":"détruit","expired":"expiré"}.get(e.result,e.result)
        txt.append(family+" • "+("lancement" if e.stage=="launch" else result))
    caption.text="T+ %02d:%02d  ·  %d/%d  |  "%[t/60,t%60,cursor+1,frames.size()]+("Aucun engagement observé" if txt.is_empty() else " / ".join(txt))
func toggle()->void:
    playing=not playing
    if playing and cursor>=frames.size()-1:seek.value=0.
    accumulator=0.;play_button.text="Pause" if playing else "Lecture"
func _process(delta:float)->void:
    if not visible or not playing:return
    if cursor>=frames.size()-1:playing=false;play_button.text="Lecture";return
    accumulator+=delta*replay_speed
    var wait:=maxf(.12,float(frames[cursor+1].time)-float(frames[cursor].time))
    if accumulator>=wait:
        accumulator-=wait;seek.value=cursor+1
