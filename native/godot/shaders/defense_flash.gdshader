shader_type spatial;
render_mode unshaded, blend_add, depth_draw_never, cull_back, shadows_disabled;
void fragment(){
    float rim=clamp(dot(normalize(NORMAL),normalize(VIEW)),0.,1.);
    float core=smoothstep(.22,.91,rim);
    ALBEDO=mix(vec3(1.,.30,.035),vec3(1.,.94,.64),core);
    ALPHA=pow(rim,2.4)*.88;
}
