extends SceneTree
const NavalVisual = preload("res://NavalVisual.gd")
var checks := 0
var failures := 0
func _initialize() -> void: call_deferred("run")
func check(ok: bool, msg: String) -> void:
    checks+=1
    print(("PASS " if ok else "FAIL ")+msg)
    if not ok: failures+=1
func run() -> void:
    for profile in NavalVisual.PROFILES:
        var v := NavalVisual.new()
        root.add_child(v)
        v.setup(profile,Vector3(10,0,20))
        check(v.initialized and v.levels.size()==3,profile+" imports 3 LOD")
        check(v.textured_surfaces>0,profile+" painted material overrides applied")
        for i in range(3):
            v.set_lod(i)
            check(v.levels[i].visible and v.levels.filter(func(n): return n.visible).size()==1,profile+" exclusive LOD "+str(i))
        v.set_sample(Vector3(10.2,0,20),true,false)
        check(v.position.is_equal_approx(Vector3(10.2,0,20)) and v.display.global_position.is_equal_approx(Vector3(10,0,20)),profile+" root authority and interpolation start")
        check(v.wake.visible,profile+" wake only on measured motion")
        v.advance_visual(.25,false)
        check(v.display.global_position.x>10 and v.display.global_position.x<10.2,profile+" interpolated within segment")
        v.advance_visual(.5,false)
        check(v.display.position.is_zero_approx(),profile+" no extrapolation")
        v.freeze()
        check(not v.wake.visible,profile+" pause/connection loss clears wake")
        v.set_sample(Vector3(10.3,0,20),true,true)
        check(not v.wake.visible and v.display.position.is_zero_approx(),profile+" reduced motion")
        v.queue_free()
    check(NavalVisual.profile_for({"id":"DDG-1","knownType":"fregate"},true)=="ddg","US DDG lookup")
    check(NavalVisual.profile_for({"id":"FREMM-DA-1","knownType":"fregate"},true)=="fremm","FR FREMM lookup")
    check(NavalVisual.profile_for({"id":"FREMM-DA-1","knownType":"fregate","kind":"s"},false)=="","unknown/non-owned not modeled")
    check(NavalVisual.profile_for({"id":"HV-1","knownType":"navire_humanitaire","kind":"h"},false)=="humanitarian","public convoy modeled")
    check(NavalVisual.profile_for({"id":"LCS-1","knownType":null},true)=="","no inferred visual on unknown classification")
    for profile in NavalVisual.AIR_PROFILES:
        var v:=NavalVisual.new();root.add_child(v);v.setup(profile,Vector3(10,0,20))
        check(v.initialized and v.is_air and v.levels.size()==3,profile+" three air LOD")
        check(v.textured_surfaces>0,profile+" painted air material overrides applied")
        v.set_lod(2);v.set_sample(Vector3(10.2,0,20),true,false)
        check(not v.wake.visible,profile+" no maritime wake")
        check(v.position.is_equal_approx(Vector3(10.2,0,20)),profile+" public planimetric position retained")
        v.queue_free()
    check(NavalVisual.profile_for({"id":"ATL2-1","knownType":"avion"},true)=="atl2","FR air profile")
    check(NavalVisual.profile_for({"id":"P8-1","knownType":"avion"},true)=="p8","US air profile")
    check(NavalVisual.profile_for({"id":"BAT-1","knownType":"defense_sam"},true)=="","ground battery never modeled as air")
    for name in ["paint_albedo","paint_roughness","paint_normal"]:
        var tex:Texture2D=load("res://assets/materials/"+name+".png")
        check(tex.get_width()==2048 and tex.get_height()==2048,name+" 2K map loaded")
    print("RESULT %d/%d"%[checks-failures,checks])
    quit(1 if failures else 0)
