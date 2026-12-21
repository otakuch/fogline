shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, shadows_disabled;
#include "res://shaders/sea_wave.gdshaderinc"
uniform float sea_geometry=0.;
uniform vec2 sea_center=vec2(0.);
uniform float ocean_time=0.;
uniform float weather=0.;
uniform float motion=0.;
uniform sampler2D sea_noise : repeat_enable, filter_linear_mipmap;
void vertex(){
    vec2 p=(MODEL_MATRIX*vec4(VERTEX,1.)).xz;
    VERTEX.y+=wave_height(p,ocean_time,weather)*sea_geometry*patch_weight(p,sea_center);
}
void fragment(){
    vec2 p=UV*2.-1.;
    float r=length(vec2(p.x*1.08,p.y));
    float inner=(1.-smoothstep(.20,.87,r))*.38;
    float edge=(1.-smoothstep(.035,.18,abs(r-.73)))*smoothstep(.50,.90,texture(sea_noise,UV*vec2(1.7,3.8)+vec2(0.,ocean_time*.022)).b);
    float foam=edge*motion*.24;
    ALBEDO=mix(vec3(.015,.030,.037),vec3(.58,.71,.72),foam*3.4);
    ALPHA=clamp(inner*(1.-foam)+foam,0.,.48);
}
