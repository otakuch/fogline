shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, shadows_disabled;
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
    float feather=.55+.45*sin(t*53.0-visual_time*3.1+x*37.0);
    float fade=smoothstep(0.0,.019,t)*(1.0-smoothstep(.38,1.0,t));
    float foam=(band*.42+inner*.20+churn*.86)*fade*bubbles*feather;
    ALBEDO=mix(vec3(.35,.56,.58),vec3(.79,.88,.86),clamp(churn+.35*fine,0.,1.));
    ALPHA=clamp(foam*strength,0.,.78);
}
