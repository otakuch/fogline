extends Control
## Gestures own a press through release. Only an unhandled press on the map can arm one.
const MINT=Color("#92f7d1")
const CYAN=Color("#86ddff")
const AMBER=Color("#ffc077")
const INK=Color("#061822ee")
const DEAD_ZONE=7.0
var view
var pointers=preload("res://ChartPointers.gd").new()
var gesture:=""
var button:=0
var origin:=Vector2.ZERO
var pointer:=Vector2.ZERO
var source:=""
var start_track:=""
var preview:={}
var preview_request: HTTPRequest
var preview_busy:=false
var requested:=Vector2.INF
var sample_at:=Vector2.INF
var epoch:=0
var request_epoch:=0
var next_request:=0
var shield:Control
var menu:PanelContainer
var items:VBoxContainer
var menu_request:HTTPRequest
var menu_busy:=false
var menu_held:=false
var menu_run:=0
var choice:={}
var heartbeat:=0
var notice:=""
var notice_end:=0
var menu_point:Vector2
var menu_unit:=""
var menu_track:=""
var menu_title:Label
var focus_after:=""
var focus_deadline:=0
var group_ids: Array[String]=[]
var draft_ids: Array[String]=[]
var draft: Array[Dictionary]=[]
var draft_preview: Dictionary={}
var draft_request: HTTPRequest
var draft_busy:=false
var draft_epoch:=0
var draft_sent_epoch:=-1
var draft_commit:=false
var shift_press:=false
var group_drag:=false
var saved_groups:Dictionary={}
var formation_request:HTTPRequest
var formation_busy:=false
var formation_data:Dictionary={}
var formation_preview:Dictionary={}
var formation_epoch:=0
var formation_sent:=-1
var formation_status:Label
var formation_confirm:Button
var formation_mode:=""
var formation_hover:=""
var menu_cursor:=""
var restore_camera:Dictionary={}
const FORMATIONS=[["screen","Écran"],["column","Colonne"],["ring","Périmètre"],["line","Ligne de front"],["echelon","Échelon"],["custom","Personnalisée"]]


func active_ids() -> Array[String]:
    if not group_ids.is_empty():return group_ids.duplicate()
    if surface(unit(view.selected_unit)):
        var ids: Array[String]=[str(view.selected_unit)]
        return ids
    return []

func clear_draft() -> void:
    draft.clear()
    draft_ids.clear()
    draft_epoch+=1
    draft_preview={}
    queue_redraw()

func select_box() -> void:
    var rect:=Rect2(origin,pointer-origin).abs()
    var ids:Array[String]=[]
    for u in view.last_snapshot.get("units",[]):
        if not surface(u) or u.type=="ally":continue
        var pos:Vector3=view.map_position(u)
        if view.camera.is_position_behind(pos):continue
        var pt:=screen(pos)
        if inside(pt) and rect.has_point(pt):ids.append(str(u.id))
    ids.sort()
    if ids.size()>12:ids.resize(12)
    if view.selected_unit in ids:
        ids.erase(view.selected_unit)
        ids.push_front(view.selected_unit)
    clear_draft()
    group_ids=ids
    if not ids.is_empty():
        view.change_pivot(false,view.camera_pivot())
        if ids[0]!=view.selected_unit:view.send_intent({"action":"select","unit":ids[0]})
    tell("%d navire(s) sélectionné(s)"%ids.size())

func edit_waypoint(hit) -> void:
    if hit==null:return
    var ids:=active_ids()
    if ids.is_empty():tell("Sélectionnez un navire de surface");return
    if draft_ids!=ids:clear_draft()
    if draft.size()>=8:tell("8 passages maximum • Retour arrière pour retirer");return
    draft_ids=ids
    draft.append({"x":hit.x,"y":hit.z})
    draft_epoch+=1
    draft_preview={}
    request_draft()

func request_draft() -> void:
    if draft_busy or draft.is_empty() or draft_sent_epoch==draft_epoch or view.offline_test:return
    draft_sent_epoch=draft_epoch
    draft_busy=post(draft_request,{"action":"nav_preview","run":view.last_snapshot.runId,"units":draft_ids,"points":draft})
    if not draft_busy:draft_preview={"ok":false,"reason":"Aperçu indisponible"}

func on_draft(result:int, code:int, _headers:PackedStringArray, body:PackedByteArray) -> void:
    draft_busy=false
    var data:Dictionary=view.decoded(result,code,body)
    if draft_commit:
        draft_commit=false
        if data.get("ok",false):
            clear_draft();tell("Route transmise")
        else:tell(str(data.get("reason","Ordre non transmis")))
        view.poll()
    elif draft_sent_epoch==draft_epoch:
        draft_preview=data if not data.is_empty() else {"ok":false,"reason":"Aperçu indisponible"}
    request_draft()

func commit_draft() -> void:
    if draft_busy or draft_commit or draft.is_empty():tell("Calcul en cours");return
    if not draft_preview.get("ok",false):tell(str(draft_preview.get("reason","Route à vérifier")));return
    if view.offline_test:return
    draft_commit=post(draft_request,{"action":"nav_route","run":view.last_snapshot.runId,"units":draft_ids,"points":draft})
    draft_busy=draft_commit
    if not draft_commit:tell("Transmission impossible")

func group_offer() -> Dictionary:
    for id in active_ids():
        if not unit(id).get("groupEligible",false):return {"ok":false,"why":id+" indisponible"}
    return {"ok":true}

func on_primary_selected() -> void:
    if view.following_group:view.change_pivot(false,view.camera_pivot())
    group_ids.clear()
    clear_draft()


func setup(owner_view) -> void:
    view=owner_view
    mouse_filter=MOUSE_FILTER_IGNORE
    set_anchors_and_offsets_preset(PRESET_FULL_RECT)
    preview_request=view.make_request(on_preview)
    menu_request=view.make_request(on_menu)
    draft_request=view.make_request(on_draft)
    formation_request=view.make_request(on_formation)
    shield=Control.new()
    add_child(shield)
    shield.set_anchors_and_offsets_preset(PRESET_FULL_RECT)
    shield.mouse_filter=MOUSE_FILTER_STOP
    shield.gui_input.connect(outside_menu)
    shield.hide()
    menu=PanelContainer.new()
    shield.add_child(menu)
    menu.mouse_filter=MOUSE_FILTER_STOP
    items=view.vertical(menu)
    items.add_theme_constant_override("separation",5)
    items.custom_minimum_size.x=290
    get_window().focus_exited.connect(interrupt)

func _exit_tree() -> void:
    pointers.use("")

func enabled() -> bool:
    return is_instance_valid(view) and (view.connected_live or view.offline_test) and view.last_snapshot.get("active",false) and not view.crisis_console.visible and not view.read_only_view()

func unit(id: String) -> Dictionary:
    for u in view.last_snapshot.get("units",[]):
        if u.id==id:return u
    return {}

func offer(u: Dictionary, id: String) -> Dictionary:
    for o in u.get("orders",[]):
        if o.id==id:return o
    return {}

func surface(u: Dictionary) -> bool:
    return u.get("surface",false) and view.terrain_loaded

func sea(p: Vector2):
    return Plane(Vector3.UP,0).intersects_ray(view.camera.project_ray_origin(p),view.camera.project_ray_normal(p))

func screen(a: Vector3) -> Vector2:
    return view.camera.unproject_position(a)

func inside(p: Vector2) -> bool:
    if not get_viewport_rect().has_point(p):return false
    for c in view.hud.get_children():
        if c is Control and c!=self and c.visible and c.mouse_filter!=MOUSE_FILTER_IGNORE and c.get_global_rect().has_point(p):return false
    return true

func pick(p: Vector2, tracks:=false) -> String:
    var best:=INF
    var found:=""
    var labels:Dictionary=view.overlays if tracks else view.unit_markers
    for id in labels:
        var marker:Label=labels[id]
        var pos:Vector3=view.find_track(id).position if tracks else view.models[id].position
        if view.camera.is_position_behind(pos):continue
        var distance:=p.distance_to(screen(pos))
        # Hit-test the displayed hull as well as its public anchor in close views.
        if not tracks and view.level>=2:
            var ship=view.models[id]
            if ship.initialized and not ship.is_air:
                var center:Vector3=ship.display.global_position
                var half:Vector3=ship.display.global_basis.z*ship.length_on_map*.44
                if not view.camera.is_position_behind(center+half) and not view.camera.is_position_behind(center-half):
                    var a:=screen(center+half)
                    var b:=screen(center-half)
                    var gap:=p.distance_to(Geometry2D.get_closest_point_to_segment(p,a,b))
                    var width:=screen(center).distance_to(screen(center+ship.display.global_basis.x*ship.length_on_map*.095))
                    distance=minf(distance,maxf(0,gap-width))
        var on_text:=marker.visible and marker.get_global_rect().has_point(p)
        if on_text:distance=minf(distance,18)
        if distance<best and distance<=22:
            found=id
            best=distance
    return found

func tell(msg: String) -> void:
    notice=msg
    notice_end=Time.get_ticks_msec()+2200

func reset_drag() -> void:
    gesture=""
    source=""
    start_track=""
    button=0
    epoch+=1
    requested=Vector2.INF
    preview={}
    pointers.use("")
    queue_redraw()

func interrupt() -> void:
    if not is_instance_valid(view):return
    if shield.visible:close_menu()
    view.move_pending=false
    focus_after=""
    clear_draft()
    reset_drag()

func key(k: int,ctrl:=false) -> bool:
    if shield.visible:
        if k==KEY_ESCAPE:close_menu()
        return true
    if not gesture.is_empty():
        if k==KEY_ESCAPE:
            interrupt()
            tell("Geste annulé")
        return true
    if not draft.is_empty():
        if k==KEY_ENTER or k==KEY_KP_ENTER:commit_draft();return true
        if k==KEY_BACKSPACE:
            if not draft_commit:
                draft.pop_back();draft_epoch+=1;draft_preview={};request_draft()
                if draft.is_empty():clear_draft()
            return true
        if k==KEY_ESCAPE:clear_draft();return true
    if k>=KEY_1 and k<=KEY_9:
        var slot:=k-KEY_0
        if ctrl:
            var ids:=active_ids()
            if ids.is_empty():
                tell("Aucun navire sélectionné")
            else:
                saved_groups[slot]=ids
                tell("Groupe %d mémorisé • %d navire(s)"%[slot,ids.size()])
        elif saved_groups.has(slot):
            var ids:Array[String]=[]
            for id in saved_groups[slot]:
                if surface(unit(id)) and unit(id).get("damage",{}).get("hull",100)>0:ids.append(id)
            if ids.is_empty():
                saved_groups.erase(slot)
                tell("Groupe vide")
                return true
            on_primary_selected()
            group_ids=ids
            view.change_pivot(false,view.camera_pivot())
            if view.selected_unit!=ids[0]:view.send_intent({"action":"select","unit":ids[0]})
            tell("Groupe %d rappelé"%slot)
        else:tell("Groupe %d non enregistré"%slot)
        return true
    if k==KEY_C:
        view.change_pivot(true,Vector3.ZERO,group_ids.size()>1)
        return true
    if k==KEY_N:
        view.orbit(Vector2.ZERO,true)
        return true
    return false

func _input(e: InputEvent) -> void:
    if not is_instance_valid(view) or view.read_only_view():return
    if draft_commit and (e is InputEventMouseButton or e is InputEventKey):
        get_viewport().set_input_as_handled()
        return
    if enabled() and not shield.visible and gesture=="" and e is InputEventKey and e.pressed and not e.echo and e.keycode>=KEY_1 and e.keycode<=KEY_9 and not (view.inspect_panel.visible if is_instance_valid(view.inspect_panel) else false):
        key(e.keycode,e.ctrl_pressed)
        get_viewport().set_input_as_handled()
        return
    if enabled() and not shield.visible and gesture=="" and e is InputEventKey and e.pressed and not e.echo and not draft.is_empty() and e.keycode in [KEY_ENTER,KEY_KP_ENTER,KEY_BACKSPACE]:
        key(e.keycode)
        get_viewport().set_input_as_handled()
        return
    if e is InputEventKey and e.pressed and e.keycode==KEY_ESCAPE and (shield.visible or gesture!="" or view.move_pending or not draft.is_empty()):
        interrupt()
        tell("Annulé")
        get_viewport().set_input_as_handled()
        return
    if shield.visible:
        if e is InputEventMouseButton and e.pressed and e.button_index==MOUSE_BUTTON_RIGHT:
            close_menu()
            get_viewport().set_input_as_handled()
        return
    if e is InputEventMouseMotion and gesture=="":pointer=e.position
    if gesture!="" and (e is InputEventMouseMotion or e is InputEventMouseButton):
        handle(e)
        get_viewport().set_input_as_handled()

func handle(e: InputEvent) -> bool:
    if not enabled() or shield.visible or menu_held or menu_busy or draft_commit:return false
    if e is InputEventMouseMotion:
        if gesture!="":motion(e.position)
        else:pointer=e.position
        return gesture!=""
    if not e is InputEventMouseButton:return false
    if gesture!="":
        if e.pressed and e.button_index==MOUSE_BUTTON_RIGHT and button!=MOUSE_BUTTON_RIGHT:
            interrupt()
            tell("Annulé")
        elif not e.pressed and e.button_index==button:
            if e.position!=pointer:motion(e.position)
            finish()
        return true
    if not e.pressed or not inside(e.position):return false
    pointer=e.position
    if e.button_index in [MOUSE_BUTTON_WHEEL_UP,MOUSE_BUTTON_WHEEL_DOWN]:
        view.wheel_zoom(1.0 if e.button_index==MOUSE_BUTTON_WHEEL_UP else -1.0,e.position)
        return true
    if e.button_index not in [MOUSE_BUTTON_LEFT,MOUSE_BUTTON_MIDDLE,MOUSE_BUTTON_RIGHT]:return false
    if view.move_pending and e.button_index==MOUSE_BUTTON_RIGHT:
        interrupt()
        tell("Ordre annulé")
        return true
    if not draft.is_empty() and e.button_index==MOUSE_BUTTON_RIGHT:
        # A brief right click cancels the draft; orbit still works after cancellation.
        clear_draft()
        tell("Brouillon annulé")
        return true
    origin=pointer
    shift_press=e.shift_pressed
    group_drag=false
    button=e.button_index
    source=pick(origin)
    start_track=pick(origin,true) if source=="" else ""
    if button==MOUSE_BUTTON_LEFT and view.move_pending:gesture="point"
    elif button==MOUSE_BUTTON_LEFT and shift_press:gesture="waypoint"
    elif button==MOUSE_BUTTON_LEFT and e.double_click:
        if source!="":select_ship(source,true)
        elif sea(pointer)!=null:view.change_pivot(false,sea(pointer))
        reset_drag()
    else:gesture="press"
    return true

func select_ship(id:String, follow:bool) -> void:
    on_primary_selected()
    if follow:
        focus_after=id
        focus_deadline=Time.get_ticks_msec()+2000
        if id==view.selected_unit:view.change_pivot(true)
    if id!=view.selected_unit:view.send_intent({"action":"select","unit":id})

func motion(pos:Vector2) -> void:
    var diff:=pos-pointer
    pointer=pos
    if gesture=="press":
        if origin.distance_to(pos)<DEAD_ZONE:return
        diff=pos-origin
        if button==MOUSE_BUTTON_RIGHT:
            gesture="orbit"
            if source==view.selected_unit and source!="" and not view.following_group:view.change_pivot(true)
            elif source!="" and source in group_ids and group_ids.size()>1:view.change_pivot(true,Vector3.ZERO,true)
            elif source!="" and view.models.has(source):view.change_pivot(false,view.models[source].position)
        elif button==MOUSE_BUTTON_MIDDLE:gesture="pan"
        elif surface(unit(source)):
            clear_draft()
            group_drag=group_ids.size()>1 and source in group_ids
            if group_drag:
                group_ids.erase(source)
                group_ids.push_front(source)
            gesture="route"
            epoch+=1
        elif button==MOUSE_BUTTON_LEFT and source=="" and start_track=="":gesture="box"
        else:gesture="ignore"
    if gesture=="orbit":view.orbit(diff)
    elif gesture=="pan":
        var a=sea(pos-diff)
        var b=sea(pos)
        if a!=null and b!=null:view.change_pivot(false,view.camera_pivot()+a-b)
    elif gesture=="route":request_preview()
    queue_redraw()

func finish() -> void:
    var hit=sea(pointer)
    if inside(pointer) and enabled():
        match gesture:
            "press":
                if button==MOUSE_BUTTON_RIGHT:open_menu(pointer,source,start_track)
                elif button==MOUSE_BUTTON_LEFT:
                    if source!="":select_ship(source,false)
                    elif start_track!="":view.select_track(start_track)
                    else:on_primary_selected()
            "box":
                select_box()
            "waypoint":
                if origin.distance_to(pointer)<DEAD_ZONE:edit_waypoint(hit)
            "point":
                view.move_pending=false
                if hit!=null and view.selected_unit!="":
                    view.send_intent({"action":"unit_order","option":view.pending_order,"unit":view.selected_unit,"x":hit.x,"y":hit.z})
                else:tell("Visez la carte")
            "route":
                var u:=unit(source)
                if hit==null or not surface(u) or not offer(u,"move").get("ok",false):tell("Déplacement indisponible")
                elif pointer.distance_to(origin)<DEAD_ZONE:tell("Route annulée")
                elif requested==pointer and preview.get("ok",false):
                    if group_drag:view.send_intent({"action":"nav_route","units":group_ids,"points":[{"x":hit.x,"y":hit.z}],"run":view.last_snapshot.runId})
                    else:
                        group_ids.clear()
                        view.send_intent({"action":"chart_move","unit":source,"x":hit.x,"y":hit.z,"run":view.last_snapshot.runId})
                elif requested==pointer and preview.has("reason"):tell(str(preview.reason))
                else:
                    # Fast drags never transmit a route before a fresh preview.
                    var ids:Array[String]=group_ids.duplicate() if group_drag else [source]
                    clear_draft()
                    draft_ids=ids
                    draft.append({"x":hit.x,"y":hit.z})
                    draft_epoch+=1
                    request_draft()
                    tell("Aperçu en cours • Entrée pour transmettre")
    elif gesture in ["route","point"]:
        view.move_pending=false
        tell("Ordre annulé")
    reset_drag()

func post(req:HTTPRequest, data:Dictionary) -> bool:
    return req.request(view.BASE_URL+"/intent",["Content-Type: application/json"],HTTPClient.METHOD_POST,JSON.stringify(data))==OK

func request_preview() -> void:
    if preview_busy or Time.get_ticks_msec()<next_request or not inside(pointer):return
    var hit=sea(pointer)
    if hit==null or not surface(unit(source)):return
    if requested==pointer and not preview.is_empty() and view.last_snapshot.paused:return
    sample_at=pointer
    request_epoch=epoch
    next_request=Time.get_ticks_msec()+(300 if requested==pointer else 100)
    if view.offline_test:return
    var data:Dictionary={"action":"chart_preview","unit":source,"x":hit.x,"y":hit.z,"run":view.last_snapshot.runId}
    if group_drag:data={"action":"nav_preview","units":group_ids,"points":[{"x":hit.x,"y":hit.z}],"run":view.last_snapshot.runId}
    preview_busy=post(preview_request,data)

func on_preview(result:int, code:int, _headers:PackedStringArray, body:PackedByteArray) -> void:
    preview_busy=false
    if request_epoch==epoch and gesture=="route":
        requested=sample_at
        preview=view.decoded(result,code,body)

func outside_menu(e:InputEvent) -> void:
    if e is InputEventMouseButton and e.pressed and not menu.get_global_rect().has_point(e.position):
        shield.accept_event()
        close_menu()

func add_item(title:String, callback:Callable, action:Dictionary={"ok":true}, cursor:="") -> Button:
    var b:Button=view.button(title,callback)
    b.alignment=HORIZONTAL_ALIGNMENT_LEFT
    b.disabled=not action.get("ok",false)
    b.add_theme_font_size_override("font_size",18)
    items.add_child(b)
    b.mouse_entered.connect(func():menu_cursor=cursor if not b.disabled else "blocked")
    b.mouse_exited.connect(func():menu_cursor="")
    if b.disabled:
        var reason:Label=view.label(str(action.get("why","Indisponible")),AMBER,16)
        reason.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
        items.add_child(reason)
    return b

func open_menu(p:Vector2, id:String, track:String) -> void:
    if not enabled() or menu_busy or menu_held:return
    get_viewport().gui_release_focus()
    clear_formation()
    menu_point=p
    menu_unit=id if id!="" else str(view.selected_unit)
    menu_track=track
    menu_run=int(view.last_snapshot.get("runId",0))
    for c in items.get_children():
        items.remove_child(c)
        c.queue_free()
    menu_title=view.label("PAUSE EN COURS…",MINT,17)
    items.add_child(menu_title)
    var u:=unit(menu_unit)
    var hit=sea(p)
    var multi:=group_ids.size()>1 and (id=="" or id in group_ids) and track==""
    if multi:
        var status:=group_offer()
        var ids:=group_ids.duplicate()
        if id=="" and hit!=null:add_item("Faire route • groupe (%d)"%ids.size(),start_route_preview.bind(ids,hit),status,"route")
        if view.last_snapshot.get("convoy",{}).get("afloat",0)>0:
            for pair in FORMATIONS:
                add_item("Escorte • "+str(pair[1]).to_lower(),start_formation.bind(str(pair[0]),ids),status,"escort")
        add_item("Annuler la navigation du groupe",close_menu.bind({"action":"nav_cancel","units":ids}),status)
    elif track!="":
        add_item("Consulter la piste",func():view.select_track(track);close_menu(),{"ok":true},"inspect")
    elif id!="":
        add_item("Sélectionner et suivre",func():on_primary_selected();focus_after=id;focus_deadline=Time.get_ticks_msec()+2000;close_menu({"action":"select","unit":id}))
        if id==view.selected_unit and view.models.has(id) and view.models[id].initialized:
            add_item("Inspection 3D",func():close_menu();view.open_inspector(),{"ok":true},"inspect")
    elif surface(u) and hit!=null:
        add_item("Faire route ici",start_route_preview.bind([menu_unit],hit),offer(u,"move"),"route")
        if not offer(u,"pat").is_empty():
            add_item("Patrouiller jusque-là",close_menu.bind({"action":"chart_pat","unit":menu_unit,"x":hit.x,"y":hit.z}),offer(u,"pat"))
    if not multi and track=="" and surface(u) and offer(u,"cancel_nav").get("ok",false):
        add_item("Annuler la navigation",close_menu.bind({"action":"chart_cancel","unit":menu_unit}))
    if hit!=null:
        add_item("Centrer la carte ici",func():view.change_pivot(false,hit);close_menu())
    add_item("Revenir à l’unité",func():view.change_pivot(true);close_menu())
    add_item("Fermer    Échap",close_menu)
    shield.show()
    menu.reset_size()
    clamp_menu()
    send_menu(true)

func clamp_menu() -> void:
    menu.position=(menu_point+Vector2(12,10)).clamp(Vector2(8,8),(size-menu.size-Vector2(8,8)).max(Vector2(8,8)))

func close_menu(order:Dictionary={}) -> void:
    clear_formation()
    restore_preview_camera()
    shield.hide()
    choice=order
    if not menu_busy and menu_held:send_menu(false)

func send_menu(open:bool) -> void:
    var data:={"action":"chart_menu","enabled":open,"run":menu_run}
    if not open and not choice.is_empty():data.choice=choice
    choice={}
    menu_held=open
    heartbeat=Time.get_ticks_msec()+1500
    if view.offline_test:return
    menu_busy=post(menu_request,data)
    if not menu_busy:
        shield.hide()
        menu_held=false
        tell("Menu indisponible")

func on_menu(result:int, code:int, _headers:PackedStringArray, body:PackedByteArray) -> void:
    menu_busy=false
    var data:Dictionary=view.decoded(result,code,body)
    if not data.get("ok",false):
        shield.hide()
        menu_held=false
        choice={}
        clear_formation()
        restore_preview_camera()
        tell(str(data.get("reason","Connexion interrompue")))
    elif menu_held:
        if not shield.visible:send_menu(false)
        elif is_instance_valid(menu_title) and formation_mode=="":menu_title.text="PAUSE    /    "+(menu_track if menu_track!="" else ("%d NAVIRES"%group_ids.size() if group_ids.size()>1 else menu_unit))
    view.poll()

func _process(_delta:float) -> void:
    if not is_instance_valid(view):return
    if not enabled():
        queue_redraw()
        if gesture!="" or shield.visible:interrupt()
        pointers.use(view.crisis_console.cursor_hint if view.crisis_console.visible else "")
        return
    for id in group_ids.duplicate():
        if unit(id).is_empty() or unit(id).get("damage",{}).get("hull",100)<=0:group_ids.erase(id);clear_draft()
    for slot in saved_groups.keys():
        saved_groups[slot]=saved_groups[slot].filter(func(id):return surface(unit(id)) and unit(id).get("damage",{}).get("hull",100)>0)
        if saved_groups[slot].is_empty():saved_groups.erase(slot)
    request_draft()
    if focus_after!="":
        if focus_after==view.selected_unit:
            view.change_pivot(true)
            focus_after=""
        elif Time.get_ticks_msec()>focus_deadline:focus_after=""
    if shield.visible:
        clamp_menu()
        if not menu_busy and Time.get_ticks_msec()>=heartbeat:send_menu(true)
        request_formation()
        pointers.use(menu_cursor)
    elif gesture=="route":
        request_preview()
        pointers.use("blocked" if not offer(unit(source),"move").get("ok",false) or not inside(pointer) or (requested==pointer and preview.has("reason")) or sea(pointer)==null else "route")
    elif gesture=="box":pointers.use("box")
    elif gesture=="waypoint" or (Input.is_key_pressed(KEY_SHIFT) and inside(pointer)):pointers.use("waypoint")
    elif gesture in ["pan","orbit"]:pointers.use(gesture)
    elif not inside(pointer):pointers.use("")
    elif view.move_pending:pointers.use("route" if view.pending_order=="move" else "inspect")
    elif pick(pointer)!="":pointers.use("ship")
    elif pick(pointer,true)!="":pointers.use("inspect")
    else:pointers.use("select")
    queue_redraw()

func banner(pos:Vector2,text:String,tone:Color) -> void:
    var font:Font=get_theme_default_font()
    var extent:=font.get_string_size(text,HORIZONTAL_ALIGNMENT_LEFT,-1,18)+Vector2(28,16)
    pos=pos.clamp(Vector2(8,8),(size-extent-Vector2(8,8)).max(Vector2(8,8)))
    draw_rect(Rect2(pos,extent),INK)
    draw_rect(Rect2(pos,Vector2(3,extent.y)),tone)
    draw_string(font,pos+Vector2(14,8+font.get_ascent(18)),text,HORIZONTAL_ALIGNMENT_LEFT,-1,18,tone)

func map_rect() -> Rect2:
    var left:float=8
    if view.objectives_panel.visible:left=view.objectives_panel.get_global_rect().end.x+10
    return Rect2(Vector2(left,92),Vector2(maxf(1,view.right_panel.get_global_rect().position.x-left-10),maxf(1,size.y-278)))

func clip_segment(a:Vector2,b:Vector2,r:Rect2) -> PackedVector2Array:
    var d:=b-a
    var t0:=0.0
    var t1:=1.0
    var p:=[-d.x,d.x,-d.y,d.y]
    var q:=[a.x-r.position.x,r.end.x-a.x,a.y-r.position.y,r.end.y-a.y]
    for i in 4:
        if absf(p[i])<.00001:
            if q[i]<0:return PackedVector2Array()
        else:
            var u:float=q[i]/p[i]
            if p[i]<0:t0=maxf(t0,u)
            else:t1=minf(t1,u)
            if t0>t1:return PackedVector2Array()
    return PackedVector2Array([a+d*t0,a+d*t1])

func draw_path(start:Vector3,path:Array,tone:Color) -> void:
    var a:=start
    for point in path:
        var b:Vector3=view.map_position(point)
        if not view.camera.is_position_behind(a) and not view.camera.is_position_behind(b):
            var p:=screen(a)
            var q:=screen(b)
            var clipped:=clip_segment(p,q,map_rect())
            if clipped.size()==2:
                draw_line(clipped[0],clipped[1],INK,5,true)
                draw_line(clipped[0],clipped[1],tone,2,true)
            if map_rect().has_point(q):draw_circle(q,5,tone,false,2,true)
        a=b

func _draw() -> void:
    if not enabled():return
    var joint:Variant=view.last_snapshot.get("joint")
    if joint is Dictionary and joint.mode=="relief":
        var markers=[{"point":joint.coast.sea,"label":"TRANSFERT","tone":MINT},{"point":joint.coast.shore,"label":"RIVE","tone":CYAN},{"point":joint.coast.site,"label":"SECOURS","tone":AMBER}]
        if joint.team.phase!="embarked":markers.append({"point":joint.team.point,"label":"ÉQUIPE","tone":Color.WHITE})
        for marker in markers:
            var mp:Vector3=view.map_position(marker.point)
            if view.camera.is_position_behind(mp):continue
            var sp:=screen(mp)
            if inside(sp):
                draw_rect(Rect2(sp-Vector2(7,7),Vector2(14,14)),marker.tone,false,2)
                draw_string(get_theme_default_font(),sp+Vector2(12,-5),marker.label,HORIZONTAL_ALIGNMENT_LEFT,-1,16,marker.tone)
    var ac:Variant=view.last_snapshot.get("airCombat")
    if ac is Dictionary:
        var z:Vector3=view.map_position(ac.sector)
        if not view.camera.is_position_behind(z):
            var center_air:=screen(z)
            if inside(center_air):
                draw_rect(Rect2(center_air-Vector2(18,18),Vector2(36,36)),MINT,false,1.5)
                draw_string(get_theme_default_font(),center_air+Vector2(22,0),"ZONE AIR",HORIZONTAL_ALIGNMENT_LEFT,-1,16,MINT)
        for p in ac.get("projectiles",[]):
            var missile:Vector3=view.map_position(p)
            if not view.camera.is_position_behind(missile):
                var q:=screen(missile)
                if inside(q):draw_circle(q,4,CYAN if p.side=="own" else AMBER)
    var u:=unit(view.selected_unit)
    if view.zoom_value<1.6:draw_tactical_symbols()
    if shield.visible and formation_preview.get("ok",false):
        draw_formation_preview()
    if view.level!=3 and not u.is_empty():
        if gesture!="route":draw_path(view.map_position(u),u.get("route",[]),CYAN)
        var center:=screen(view.map_position(u))
        if inside(center):draw_arc(center,20,0,TAU,48,MINT,2,true)
    if view.level!=3:
        for ship in view.last_snapshot.get("units",[]):
            var pos:Vector3=view.map_position(ship)
            if view.camera.is_position_behind(pos):continue
            var pt:=screen(pos)
            var f:Dictionary=ship.get("formation",{})
            var nav:Dictionary=ship.get("navigation",{})
            if ship.id in group_ids and inside(pt):
                draw_arc(pt,24,0,TAU,48,MINT,2,true)
            if ship.id in active_ids():
                if ship.id!=view.selected_unit and gesture!="route":draw_path(pos,ship.get("route",[]),CYAN)
                if not nav.is_empty():
                    var start:Vector3=view.map_position(nav.points[int(nav.index)])
                    for path in nav.get("remaining",[]):
                        draw_path(start,path,Color(0.52,0.87,1.0,0.65))
                        if not path.is_empty():start=view.map_position(path[-1])
                    for i in range(int(nav.index),nav.points.size()):
                        var target:=screen(view.map_position(nav.points[i]))
                        if inside(target):
                            draw_circle(target,7,CYAN,false,2)
                            draw_string(get_theme_default_font(),target+Vector2(9,-9),str(i+1),HORIZONTAL_ALIGNMENT_LEFT,-1,18,CYAN)
            if not f.is_empty() and f.get("target")!=null:
                var dest:Vector2=screen(view.map_position(f.target))
                if inside(dest):
                    var clipped:=clip_segment(pt,dest,map_rect())
                    if clipped.size()==2:draw_dashed_line(clipped[0],clipped[1],CYAN if f.state=="on_station" else AMBER,1.5,8)
                    draw_circle(dest,9,CYAN,false,2)
    if not group_ids.is_empty():
        banner(Vector2(map_rect().position.x+8,98),"%d navire(s) sélectionné(s) • Clic droit : ordres du groupe"%group_ids.size(),MINT)
    if gesture=="box":
        var box:=Rect2(origin,pointer-origin).abs().intersection(map_rect())
        draw_rect(box,Color(0.55,0.96,0.82,.095))
        draw_rect(box,MINT,false,1.5)
    if not draft.is_empty():
        var tone:=MINT if draft_preview.get("ok",false) else AMBER
        if draft_preview.get("ok",false):
            for plan in draft_preview.plans:
                var ship:=unit(plan.unit)
                if ship.is_empty():continue
                var start:Vector3=view.map_position(ship)
                for leg in plan.legs:
                    draw_path(start,leg.path,tone)
                    start=view.map_position(leg.target)
        else:
            var ship:=unit(draft_ids[0])
            if not ship.is_empty():draw_path(view.map_position(ship),draft,tone)
        for i in draft.size():
            var pos:=screen(view.map_position(draft[i]))
            if inside(pos):
                draw_circle(pos,10,INK)
                draw_circle(pos,10,tone,false,2)
                draw_string(get_theme_default_font(),pos+Vector2(13,-8),str(i+1),HORIZONTAL_ALIGNMENT_LEFT,-1,19,tone)
        var eta:=""
        if draft_preview.get("ok",false):
            var longest:int=0
            for plan in draft_preview.plans:
                if plan.seconds!=null:longest=maxi(longest,int(plan.seconds))
            eta=" • ≈ %d s"%longest
        var status:=str(draft_preview.get("reason","")) if draft_preview.has("reason") else ("Calcul…" if draft_busy else "Entrée : transmettre")
        banner(Vector2(map_rect().position.x+8,size.y-208),"%d/8 passages%s • %s • Retour arrière / Échap"%[draft.size(),eta,status],tone)
    var forward:Vector3=-view.camera.global_basis.z
    var compass:=Vector2(size.x-557,157)
    var bearing:=atan2(forward.x,-forward.z)
    var north:=Vector2.UP.rotated(-bearing)
    draw_circle(compass,32,INK)
    draw_arc(compass,30,0,TAU,48,CYAN,1,true)
    draw_colored_polygon(PackedVector2Array([compass+north*24,compass-north*9+north.orthogonal()*7,compass-north*4,compass-north*9-north.orthogonal()*7]),MINT)
    banner(compass+Vector2(-201,-19),"%03d°  /  %s"%[posmod(roundi(rad_to_deg(bearing)),360),("GROUPE" if view.following_group else "SUIVI") if view.following else "CARTE"],CYAN)
    if gesture=="route" and view.models.has(source):
        var start:Vector3=view.models[source].position
        var info:="Calcul de la route…"
        var tone:=CYAN
        if not inside(pointer) or sea(pointer)==null:
            info="Hors carte • relâcher pour annuler"
            tone=AMBER
        elif not offer(unit(source),"move").get("ok",false):
            tone=AMBER
            info=str(offer(unit(source),"move").get("why","Indisponible"))
        elif requested==pointer and preview.get("ok",false):
            tone=MINT
            if group_drag:
                info="Route du groupe • %d navires"%preview.plans.size()
                for plan in preview.plans:
                    var st:Vector3=view.map_position(unit(plan.unit))
                    for leg in plan.legs:
                        draw_path(st,leg.path,tone)
                        st=view.map_position(leg.target)
            else:
                info="Route • ≈ %d s"%int(preview.seconds) if preview.get("seconds")!=null else "Route calculée"
                draw_path(start,preview.path,tone)
        else:
            if requested==pointer and preview.has("reason"):
                tone=AMBER
                info=str(preview.reason)
            var clipped:=clip_segment(screen(start),pointer,map_rect())
            if clipped.size()==2:draw_dashed_line(clipped[0],clipped[1],tone,2,9)
        draw_arc(pointer,13,0,TAU,36,tone,2,true)
        banner(pointer+Vector2(23,23),info,tone)
    elif Time.get_ticks_msec()<notice_end:
        banner(Vector2(size.x*.5-120,size.y-216),notice,AMBER)

func clear_formation() -> void:
    formation_epoch+=1
    formation_data={}
    formation_preview={}
    formation_mode=""
    menu_cursor=""
    queue_redraw()

func rebuild_formation_menu(title:String) -> void:
    for c in items.get_children():
        items.remove_child(c)
        c.queue_free()
    menu_title=view.label(title,MINT,19)
    items.add_child(menu_title)

func start_route_preview(ids:Array, hit:Vector3) -> void:
    formation_mode="route"
    formation_data={"action":"nav_preview","run":menu_run,"units":ids,"points":[{"x":hit.x,"y":hit.z}]}
    rebuild_formation_menu("ROUTE • %d NAVIRE(S)"%ids.size())
    add_confirmation()
    invalidate_formation()

func start_formation(mode:String, ids:Array) -> void:
    formation_mode=mode
    formation_data={"action":"nav_formation_preview","run":menu_run,"mode":mode,"units":ids}
    var title:="ESCORTE"
    for pair in FORMATIONS:
        if pair[0]==mode:title+=" • "+str(pair[1]).to_upper()
    rebuild_formation_menu(title)
    if mode=="custom":
        var info:Label=view.label("Postes relatifs au convoi\nAvant / côté droit (unités carte)",CYAN,16)
        items.add_child(info)
        var scroll:=ScrollContainer.new()
        scroll.custom_minimum_size=Vector2(345,mini(350,ids.size()*74))
        scroll.horizontal_scroll_mode=ScrollContainer.SCROLL_MODE_DISABLED
        items.add_child(scroll)
        var rows:VBoxContainer=view.vertical(scroll)
        rows.size_flags_horizontal=Control.SIZE_EXPAND_FILL
        var offsets:Array=[]
        for i in ids.size():
            offsets.append({"forward":roundf(cos(TAU*i/ids.size())*38.0),"lateral":roundf(sin(TAU*i/ids.size())*38.0)})
        formation_data.offsets=offsets
        for i in ids.size():
            rows.add_child(view.label(str(ids[i]),MINT,16))
            var row:HBoxContainer=view.horizontal(rows)
            for k in ["forward","lateral"]:
                var spin:=SpinBox.new()
                spin.min_value=-100
                spin.max_value=100
                spin.step=1
                spin.value=offsets[i][k]
                spin.custom_minimum_size.x=152
                spin.add_theme_font_size_override("font_size",16)
                spin.get_line_edit().add_theme_font_size_override("font_size",16)
                spin.prefix="AV " if k=="forward" else "LAT "
                row.add_child(spin)
                spin.value_changed.connect(func(value:float):
                    if formation_mode=="custom":
                        formation_data.offsets[i][k]=value
                        invalidate_formation())
    add_confirmation()
    invalidate_formation()

func add_confirmation() -> void:
    formation_status=view.label("Calcul des postes et trajets…",CYAN,16)
    formation_status.autowrap_mode=TextServer.AUTOWRAP_WORD_SMART
    items.add_child(formation_status)
    formation_confirm=add_item("Confirmer l’ordre",confirm_formation,{"ok":true},"route" if formation_mode=="route" else "escort")
    formation_confirm.disabled=true
    add_item("Annuler    Échap",close_menu)
    # Keep preview paths visible at the centre.
    menu_point=Vector2(12,104)
    menu.reset_size()
    clamp_menu()

func invalidate_formation() -> void:
    formation_epoch+=1
    formation_preview={}
    if is_instance_valid(formation_confirm):formation_confirm.disabled=true
    if is_instance_valid(formation_status):formation_status.text="Calcul…"
    request_formation()

func request_formation() -> void:
    if formation_mode=="" or formation_data.is_empty() or formation_busy or formation_sent==formation_epoch or menu_busy or not menu_held or not shield.visible:return
    formation_sent=formation_epoch
    formation_busy=post(formation_request,formation_data)
    if not formation_busy and is_instance_valid(formation_status):formation_status.text="Aperçu indisponible"

func on_formation(result:int, code:int,_headers:PackedStringArray,body:PackedByteArray) -> void:
    formation_busy=false
    if not shield.visible or formation_mode=="" or formation_sent!=formation_epoch:
        request_formation()
        return
    formation_preview=view.decoded(result,code,body)
    var ok:=bool(formation_preview.get("ok",false))
    if ok:frame_formation_preview()
    formation_confirm.disabled=not ok
    if ok:
        var shifted:int=0
        for p in formation_preview.plans:
            if p.get("adjusted",false):shifted+=1
        formation_status.text="%d trajet(s) validé(s)"%formation_preview.plans.size()
        if shifted>0:formation_status.text+="\n%d poste(s) ajusté(s) en mer"%shifted
        formation_status.text+="\nConfirmer pour transmettre."
    else:
        formation_status.text=str(formation_preview.get("reason","Aperçu indisponible"))
    formation_status.add_theme_color_override("font_color",MINT if ok else AMBER)
    menu.reset_size()

func confirm_formation() -> void:
    if not formation_preview.get("ok",false) or formation_busy or formation_sent!=formation_epoch:return
    var order:Dictionary=formation_data.duplicate(true)
    order.action="nav_route" if formation_mode=="route" else "nav_formation"
    close_menu(order)

func draw_formation_preview() -> void:
    for plan in formation_preview.get("plans",[]):
        var u:=unit(plan.unit)
        if u.is_empty():continue
        var start:Vector3=view.map_position(u)
        var target:Dictionary={}
        if plan.has("legs"):
            for leg in plan.legs:
                draw_path(start,leg.path,MINT)
                start=view.map_position(leg.target)
                target=leg.target
        else:
            draw_path(start,plan.path,MINT)
            target=plan.target
        if not target.is_empty():
            var pos:Vector3=view.map_position(target)
            if view.camera.is_position_behind(pos):continue
            var point:=screen(pos)
            if map_rect().has_point(point):
                draw_circle(point,15,Color(0.55,.95,.8,.24))
                draw_arc(point,15,0,TAU,42,MINT,2,true)
                if map_rect().has_point(point+Vector2(110,-12)):draw_string(get_theme_default_font(),point+Vector2(18,-12),str(plan.unit),HORIZONTAL_ALIGNMENT_LEFT,-1,18,MINT)

func frame_formation_preview() -> void:
    if restore_camera.is_empty():
        restore_camera={"z":view.zoom_value,"following":view.following,"group":view.following_group,"pivot":view.camera_pivot()}
    var pts:Array[Vector2]=[]
    for plan in formation_preview.plans:
        var u:=unit(plan.unit)
        if u.is_empty():continue
        pts.append(Vector2(u.x,u.y))
        if plan.has("legs"):
            for leg in plan.legs:
                for p in leg.path:pts.append(Vector2(p.x,p.y))
        else:
            for p in plan.path:pts.append(Vector2(p.x,p.y))
    if pts.is_empty():return
    var bounds:=Rect2(pts[0],Vector2.ZERO)
    for p in pts:bounds=bounds.expand(p)
    var c:=bounds.get_center()
    var needed:=maxf(45.,bounds.size.length()*1.5)
    var z:=2.0
    while z>0.0 and view.zoom_span(z)<needed:z=maxf(0,z-.1)
    view.change_pivot(false,Vector3(c.x,0,c.y))
    view.set_zoom(z,true)

func restore_preview_camera() -> void:
    if restore_camera.is_empty():return
    view.change_pivot(restore_camera.following,restore_camera.pivot,restore_camera.group)
    view.set_zoom(restore_camera.z,true)
    restore_camera={}

func draw_tactical_symbols() -> void:
    for u in view.last_snapshot.get("units",[]):
        var pos:Vector3=view.map_position(u)
        if view.camera.is_position_behind(pos):continue
        var p:=screen(pos)
        if not map_rect().has_point(p):continue
        if u.get("surface",false):
            draw_rect(Rect2(p-Vector2(5,3),Vector2(10,6)),MINT,false,1.5)
        else:
            draw_polyline(PackedVector2Array([p+Vector2(-5,5),p+Vector2(0,-5),p+Vector2(5,5),p+Vector2(-5,5)]),MINT,1.5,true)
    for t in view.last_snapshot.get("tracks",[]):
        var pos:Vector3=view.map_position(t)
        if view.camera.is_position_behind(pos):continue
        var p:=screen(pos)
        if not map_rect().has_point(p):continue
        var tone:Color=view.track_color(t.state)
        if t.get("knownType","")=="airbase":
            draw_rect(Rect2(p-Vector2(10,10),Vector2(20,20)),MINT,false,2.0)
            draw_string(ThemeDB.fallback_font,p+Vector2(14,-8),str(t.get("classification","Base")),HORIZONTAL_ALIGNMENT_LEFT,-1,16,MINT)
            continue
        match t.state:
            "neutral","friendly":draw_rect(Rect2(p-Vector2(5,5),Vector2(10,10)),tone,false,1.5)
            "suspect","hostile":
                draw_polyline(PackedVector2Array([p+Vector2(0,-6),p+Vector2(6,0),p+Vector2(0,6),p+Vector2(-6,0),p+Vector2(0,-6)]),tone,1.5,true)
                if t.state=="hostile":draw_polyline(PackedVector2Array([p+Vector2(0,-3),p+Vector2(3,0),p+Vector2(0,3),p+Vector2(-3,0),p+Vector2(0,-3)]),tone,1.5,true)
            _:draw_arc(p,5,0,TAU,24,tone,1.5,true)
