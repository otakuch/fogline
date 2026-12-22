shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, shadows_disabled;
#include "res://shaders/sea_wave.gdshaderinc"
uniform float sea_geometry=0.;
uniform vec2 sea_center=vec2(0.);
uniform float ocean_time=0.;
uniform float weather=0.;
uniform float motion=0.;
uniform float ship_length=3.;
uniform sampler2D sea_noise : repeat_enable, filter_linear_mipmap;
varying vec2 world_xz;
void vertex(){
    world_xz=(MODEL_MATRIX*vec4(VERTEX,1.)).xz;
    VERTEX.y+=wave_height(world_xz,ocean_time,weather)*sea_geometry*patch_weight(world_xz,sea_center);
}
void fragment(){
    vec2 p=UV*2.-1.;
    float bow=1.-smoothstep(.0,.32,abs(p.y+.79));
    float taper=mix(.82,.22,smoothstep(.26,.94,-p.y));
    float edge=1.-smoothstep(.035,.18,abs(abs(p.x)-taper));
    float rough=texture(sea_noise,world_xz*.78+vec2(.02,-.05)*ocean_time).b;
    float crest=smoothstep(.32,.85,rough);
    float foam=(edge*.34+bow*(1.-smoothstep(.15,.80,abs(p.x)))*.42)
        *max(motion*.85,weather*.34)*crest;
    float wash=(1.-smoothstep(.18,.90,abs(p.y)))*.16;
    float shade=(1.-smoothstep(.18,.80,length(vec2(p.x,p.y*.82))))*.35;
    ALBEDO=mix(vec3(.015,.030,.037),vec3(.62,.75,.77),clamp(foam*2.7+wash*motion,0.,1.));
    ALPHA=clamp(shade+foam+wash*motion,0.,.51);
}
