extends RefCounted
## Compact vector pointers, rendered once. Drawn with a dark keyline for the sea and coast.
const SHAPES = {
    "select": "M4 3L6 25L12 19L17 29L21 27L16 17L25 16Z",
    "ship": "M4 11V4H11 M21 4H28V11 M28 21V28H21 M11 28H4V21 M16 7L22 18L20 24H12L10 18Z M16 12V19",
    "route": "M2 25H8Q12 25 12 21V13Q12 8 17 8H28 M22 2L28 8L22 14 M12 25H28 M20 21V29",
    "blocked": "M4 16A12 12 0 1 1 28 16A12 12 0 1 1 4 16 M8 8L24 24",
    "orbit": "M5 19C-2 10 16 6 26 12L28 14M27 8L28 14L21 15 M27 19Q20 26 5 20L4 18M4 24L4 18L11 17 M16 14V18",
    "pan": "M16 3V29M3 16H29M11 8L16 3L21 8M11 24L16 29L21 24M8 11L3 16L8 21M24 11L29 16L24 21",
    "inspect": "M5 14A9 9 0 1 1 23 14A9 9 0 1 1 5 14M21 21L29 29M11 14H17M14 11V17",
    "box": "M3 11V3H11 M21 3H29V11 M29 21V29H21 M11 29H3V21 M3 16H8 M24 16H29 M16 3V8 M16 24V29",
    "waypoint": "M16 3L29 16L16 29L3 16Z M13 12L16 9V23 M12 23H20",
    "escort": "M16 3L27 7V16Q27 24 16 29Q5 24 5 16V7Z M10 15L14 19L22 11",
    "rescue": "M12 3H20V12H29V20H20V29H12V20H3V12H12Z",
    "target": "M16 2V10M16 22V30M2 16H10M22 16H30 M7 16A9 9 0 1 1 25 16A9 9 0 1 1 7 16"
}
var textures := {}
var current := ""
func _init() -> void:
    for k in SHAPES:
        var tint: String = {"blocked":"#ffba6b","inspect":"#c7e9f4","rescue":"#ebf5f0","escort":"#97ffdc","waypoint":"#97ffdc","box":"#97ffdc","select":"#efffff","pan":"#88ddff","orbit":"#88ddff"}.get(k,"#97ffdc")
        var svg := '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><g fill="%s" stroke-linecap="round" stroke-linejoin="round"><path d="%s" stroke="#061420" stroke-width="4.5"/><path d="%s" stroke="%s" stroke-width="2"/></g></svg>'%["#15323d" if k=="select" else "none",SHAPES[k],SHAPES[k],tint]
        var img:=Image.new()
        if img.load_svg_from_string(svg)==OK: textures[k]=ImageTexture.create_from_image(img)
func use(k: String) -> void:
    if k==current:return
    current=k
    if DisplayServer.get_name()=="headless":return
    var hotspot:=Vector2(4,3) if k=="select" else (Vector2(28,8) if k=="route" else Vector2(16,16))
    Input.set_custom_mouse_cursor(textures.get(k),Input.CURSOR_ARROW,hotspot if k!="" else Vector2.ZERO)
