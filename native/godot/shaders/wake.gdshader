shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, shadows_disabled;
uniform float strength : hint_range(0.0,1.0) = 0.0;
uniform float visual_time = 0.0;
void fragment() {
    float t = UV.y;
    float x = abs(UV.x-0.5);
    float arm = 0.025 + t*0.40;
    float band = abs(x-arm);
    float edges = 1.0-smoothstep(0.009,0.044,band);
    float inner = 1.0-smoothstep(0.012,0.033,abs(x-arm*0.61));
    float core = (1.0-smoothstep(0.019,0.14,x))*exp(-t*3.0);
    float rip = 0.65+0.35*sin(t*92.0+x*47.0-visual_time*4.0);
    float breakup = 0.60+0.40*sin(t*137.0-x*61.0+visual_time*2.7)*sin(t*71.0+x*19.0);
    float fade = smoothstep(0.0,0.035,t)*(1.0-smoothstep(0.54,1.0,t));
    ALBEDO = mix(vec3(0.47,0.64,0.65),vec3(0.78,0.84,0.80),core);
    ALPHA = clamp((edges*.34+inner*.12+core*.52)*rip*breakup*fade*strength,0.0,0.62);
}
