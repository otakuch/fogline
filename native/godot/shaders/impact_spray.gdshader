shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, shadows_disabled;
#include "res://shaders/sea_wave.gdshaderinc"
uniform float age=0.0;
uniform float ocean_time=0.;
uniform float weather=0.;
uniform vec2 sea_center=vec2(0.);
uniform float sea_geometry=0.;
void vertex(){
    vec2 p=(MODEL_MATRIX*vec4(VERTEX,1.)).xz;
    VERTEX.y+=wave_height(p,ocean_time,weather)*patch_weight(p,sea_center)*sea_geometry;
}
uniform float size=1.0;
uniform vec4 tint:source_color=vec4(.59,.82,.87,.82);
void fragment(){
    vec2 p=UV*2.0-1.0;
    float r=length(p);
    float a=atan(p.y,p.x);
    float ring=mix(.11,.84,smoothstep(0.0,1.9,age));
    float crest=1.0-smoothstep(.018,.075,abs(r-ring));
    float secondary=1.0-smoothstep(.008,.04,abs(r-ring*.64));
    float break_up=.56+.44*sin(a*19.0+sin(a*7.0)*2.0-age*4.0);
    float center=exp(-r*r*22.0)*max(0.0,1.0-age*1.6);
    ALBEDO=tint.rgb;
    ALPHA=clamp((crest*.58+secondary*.19+center*.52)*break_up*(1.0-smoothstep(.75,2.1,age))*tint.a,0.0,.8);
}
