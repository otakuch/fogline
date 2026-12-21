shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, shadows_disabled;
#include "res://shaders/sea_wave.gdshaderinc"
uniform float sea_geometry=0.;
uniform vec2 sea_center=vec2(0.);
uniform float ocean_time=0.;
uniform float weather=0.;
void vertex(){
    vec2 p=(MODEL_MATRIX*vec4(VERTEX,1.)).xz;
    VERTEX.y+=wave_height(p,ocean_time,weather)*sea_geometry*patch_weight(p,sea_center);
}
uniform float strength : hint_range(0.0,1.0) = 0.0;
uniform float visual_time = 0.0;
float hash(vec2 p) { return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p) {
    vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
}
void fragment() {
    float t=UV.y;
    float x=abs(UV.x-.5);
    float n=noise(vec2(UV.x*31.0,t*44.0-visual_time*.9));
    float fine=noise(vec2(UV.x*97.0,t*118.0-visual_time*2.7));
    float arm=.036+t*.355+(.5-n)*.032*t;
    float width=mix(.009,.028,t);
    float band=1.0-smoothstep(width*.45,width*1.9,abs(x-arm));
    float inner=1.0-smoothstep(.007,.028,abs(x-arm*.66));
    float churn=(1.0-smoothstep(.022,.058+t*.093,x))*exp(-t*2.65);
    float bubbles=smoothstep(.18,.75,n*.67+fine*.33);
    float feather=.62+.38*noise(vec2(UV.x*41.0+t*.3,t*72.0-visual_time*1.7));
    float fade=smoothstep(0.0,.019,t)*(1.0-smoothstep(.38,1.0,t));
    float bow=exp(-pow((t-.045)*21.,2.))*(1.-smoothstep(.06,.16,x));
    float foam=(band*.48+inner*.20+churn*.83+bow*.38)*fade*bubbles*feather;
    ALBEDO=mix(vec3(.35,.56,.58),vec3(.79,.88,.86),clamp(churn+.35*fine,0.,1.));
    ALPHA=clamp(foam*strength,0.,.78);
}
