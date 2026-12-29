extends Control
# Public own-unit telemetry only: this diagram never draws a hostile submarine.
var profile:Dictionary={}
const MINT=Color("#92e7d3")
const GREY=Color("#b7c8d6")
const AMBER=Color("#f2b544")
func set_profile(value:Variant)->void:
    profile=value if value is Dictionary else {}
    visible=not profile.is_empty()
    queue_redraw()
func _ready()->void:
    custom_minimum_size=Vector2(240,190)
    mouse_filter=Control.MOUSE_FILTER_IGNORE
func line_text(at:Vector2,msg:String,col:Color=GREY)->void:
    draw_string(ThemeDB.fallback_font,at,msg,HORIZONTAL_ALIGNMENT_LEFT,-1,16,col)
func _draw()->void:
    if profile.is_empty():return
    draw_rect(Rect2(Vector2.ZERO,size),Color("#101e29"))
    line_text(Vector2(10,21),"PROFIL ACOUSTIQUE LOCAL",MINT)
    var sample:Variant=profile.get("sample")
    var z:Variant=profile.get("depth")
    var role:String=str(profile.get("role","idle"))
    var role_name:String={"idle":"Disponible","search":"Recherche","follow":"Suivi"}.get(role,"Disponible")
    line_text(Vector2(10,42),role_name+(" • "+str(profile.contact) if profile.get("contact")!=null else ""))
    var current:Variant=profile.get("remaining")
    if current!=null:line_text(Vector2(10,62),"Relevé en cours : %d s"%int(current),MINT)
    elif sample is Dictionary:line_text(Vector2(10,62),"Relevé : %d s • ± %d m (jeu)"%[int(sample.age),int(sample.uncertainty)])
    else:line_text(Vector2(10,62),"Profil local non relevé")
    var floor:float=float(sample.floor) if sample is Dictionary else float(profile.get("floor",0)) if profile.get("floor")!=null else 0.0
    var layer:Variant=sample.get("layer") if sample is Dictionary else null
    var scale:float=maxf(100.0,minf(floor,420.0))
    if z!=null:scale=maxf(scale,float(z)+20.0)
    if layer is Dictionary:scale=maxf(scale,float(layer.base)+20.0)
    var y0:=77.0
    var h:=78.0
    var w:=minf(72.0,size.x*.3)
    draw_rect(Rect2(10,y0,w,h),Color("#183849"))
    # Isometric local section: only a sampled/own floor, never invented terrain.
    draw_colored_polygon(PackedVector2Array([Vector2(10,y0),Vector2(10+w,y0),Vector2(10+w+12,y0-7),Vector2(22,y0-7)]),Color("#315768"))
    draw_line(Vector2(10,y0),Vector2(10+w,y0),MINT,2)
    if layer is Dictionary:
        var top:=clampf(float(layer.top)/scale,0,1)*h+y0
        var base:=clampf(float(layer.base)/scale,0,1)*h+y0
        draw_rect(Rect2(10,top,w,maxf(base-top,3)),Color("#99743b"))
        line_text(Vector2(w+20,97),"Couche %d–%d m"%[int(layer.top),int(layer.base)],AMBER)
    elif sample is Dictionary:line_text(Vector2(w+20,97),"Couche non relevée")
    if z!=null:
        var zy:=y0+clampf(float(z)/scale,0,1)*h
        draw_rect(Rect2(19,zy-3,w-18,6),MINT)
        var tz:float=float(profile.get("targetDepth",z))
        var ty:=y0+clampf(tz/scale,0,1)*h
        draw_line(Vector2(11,ty),Vector2(10+w,ty),GREY,1)
        line_text(Vector2(w+20,119),"Immersion %d m"%int(z),MINT)
        line_text(Vector2(w+20,139),"Consigne %d m"%int(tz))
    if floor>0 and floor<=scale:
        var fy:=y0+clampf(floor/scale,0,1)*h
        draw_colored_polygon(PackedVector2Array([Vector2(10,fy),Vector2(10+w,fy),Vector2(10+w+12,fy-7),Vector2(22,fy-7)]),Color("#647b70"))
        draw_line(Vector2(10,fy),Vector2(10+w,fy),GREY,2)
    if floor>0:line_text(Vector2(w+20,159),"Fond ≈ %d m"%int(floor))
    if profile.get("notice")!=null:line_text(Vector2(10,180),"Trajet interrompu : profondeur",AMBER)
    else:line_text(Vector2(10,180),"Unité propre • modèle de jeu")
