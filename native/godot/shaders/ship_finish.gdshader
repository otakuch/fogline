shader_type spatial;
render_mode cull_back;
uniform vec4 base_tint : source_color=vec4(.35,.39,.41,1.);
uniform sampler2D finish_tex : source_color, repeat_enable, filter_linear_mipmap;
uniform float metalness=.12;
uniform float surface_roughness=.66;
uniform int surface_kind=0;
uniform float damage_amount : hint_range(0.,1.)=0.;
uniform float burn_amount : hint_range(0.,1.)=0.;
varying vec3 model_p;
varying vec3 model_n;
void vertex(){
    model_p=VERTEX;
    model_n=NORMAL;
}
float seam(float x){
    float f=abs(fract(x+.5)-.5);
    float aa=max(fwidth(x),.008);
    return 1.-smoothstep(.013,.029+aa,f);
}
void fragment(){
    vec3 n=abs(normalize(model_n));
    vec3 p=model_p;
    vec2 uv=vec2(p.z*2.7,p.y*6.8);
    if(n.y>.72) uv=vec2(p.z*2.7,p.x*7.0);
    float grain=texture(finish_tex,uv).r;
    float low=texture(finish_tex,uv*.39+vec2(.31,.77)).r;
    float lines=0.;
    if(surface_kind==0||surface_kind==1){
        float longitudinal=p.z*10.4 + .13;
        float rows=p.y*48.;
        lines=max(seam(longitudinal+floor(rows)*.5)*.62,seam(rows)*.42);
        lines*=1.-smoothstep(.10,.30,max(fwidth(longitudinal),fwidth(rows)));
    }
    float drip=smoothstep(.57,.74,low+sin(p.z*92.+low*6.)*.048);
    float worn=clamp(damage_amount*.55+burn_amount*.46,0.,.86);
    // Global condition indication; no local damage/impact inference.
    float staining=worn*(.27+.73*drip);
    vec3 steel=base_tint.rgb*(.82+.24*grain-low*.055-lines*.052);
    steel=mix(steel,steel*vec3(.39,.43,.45),staining*.75);
    if(surface_kind==0) steel=mix(steel,steel*vec3(.83,.71,.60),drip*.12);
    ALBEDO=steel;
    ROUGHNESS=clamp(surface_roughness+lines*.10+staining*.22,.28,.96);
    METALLIC=metalness*(1.-staining*.38);
    SPECULAR=.29;
}
