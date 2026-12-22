shader_type spatial;
render_mode cull_back;
uniform vec4 base_tint : source_color=vec4(.35,.39,.41,1.);
uniform sampler2D finish_tex : source_color, repeat_enable, filter_linear_mipmap;
uniform sampler2D rough_tex : repeat_enable, filter_linear_mipmap;
uniform sampler2D normal_tex : repeat_enable, filter_linear_mipmap;
uniform float metalness=.12;
uniform float surface_roughness=.66;
uniform int surface_kind=0;
uniform float damage_stage=0.;
uniform float damage_amount : hint_range(0.,1.)=0.;
uniform float burn_amount : hint_range(0.,1.)=0.;
uniform float propulsion_damage=0.;
uniform float sensor_damage=0.;
uniform float flood_damage=0.;
uniform float high_detail=1.;
varying vec3 model_p;
varying vec3 model_n;
void vertex(){model_p=VERTEX;model_n=NORMAL;}
float seam(float x){
    float f=abs(fract(x+.5)-.5);
    float aa=max(fwidth(x),.008);
    return 1.-smoothstep(.012,.029+aa,f);
}
void fragment(){
    vec3 n=abs(normalize(model_n));
    vec3 p=model_p;
    vec2 uv=vec2(p.z*3.1,p.y*8.3);
    if(n.y>.72) uv=vec2(p.z*3.1,p.x*8.3);
    if(n.z>.72) uv=vec2(p.x*8.3,p.y*8.3);
    float grain=texture(finish_tex,uv).r;
    float low=texture(finish_tex,uv*.39+vec2(.31,.77)).r;
    float lines=0.;
    if(surface_kind==0||surface_kind==1){
        float longitudinal=p.z*12.4+.13;
        float rows=p.y*48.;
        lines=max(seam(longitudinal+floor(rows)*.5)*.62,seam(rows)*.42);
        lines*=1.-smoothstep(.10,.30,max(fwidth(longitudinal),fwidth(rows)));
    }
    float drip=smoothstep(.57,.74,low+sin(p.z*92.+low*6.)*.048);
    float rust=drip*(.09+.18*lines);
    // Generic cosmetic zones keyed to own public subsystem condition, not hit location.
    float aft=smoothstep(.04,.40,p.z);
    float upper=smoothstep(.060,.15,p.y);
    float waterline=1.-smoothstep(.015,.052,abs(p.y-.01));
    float amidship=1.-smoothstep(.03,.29,abs(p.z+.035));
    float stain=clamp(damage_amount*.29+propulsion_damage*aft*.57+
        sensor_damage*upper*.40+flood_damage*waterline*.55+
        burn_amount*amidship*.77,0.,.94);
    // Progressive generic paint abrasion and soot. No inferred penetration
    // geometry or hit location; condition derives solely from reported hull.
    float abrasion=smoothstep(.64,.88,grain*.62+low*.38+damage_amount*.23);
    float scar=damage_amount*smoothstep(.1,2.4,damage_stage)*abrasion;
    stain=clamp(stain*(.34+.66*drip)+scar*.52,0.,.96);
    vec3 steel=base_tint.rgb*(.85+.22*grain-low*.055-lines*.13);
    steel=mix(steel,steel*vec3(.39,.41,.42),stain);
    if(surface_kind==0||surface_kind==1||surface_kind==2){
        steel=mix(steel,vec3(.11,.12,.13),scar*.60);
    }
    if(surface_kind==0||surface_kind==1||surface_kind==3)
        steel=mix(steel,steel*vec3(.85,.53,.30),rust);
    // Separate physically based roughness and normal response. Geometry-independent bump
    // uses screen-space derivatives, since the original assets need no baked tangent atlas.
    float rough=texture(rough_tex,uv).r;
    if(high_detail>.5 && surface_kind!=4){
        vec3 micro=texture(normal_tex,uv*1.6).rgb*2.-1.;
        float bump=(grain-.5)*.00050+micro.x*.00022-lines*.00075;
        vec3 dx=dFdx(VERTEX),dy=dFdy(VERTEX);
        vec3 r1=cross(dy,NORMAL),r2=cross(NORMAL,dx);
        float det=dot(dx,r1);
        if(abs(det)>0.000000001)
            NORMAL=normalize(abs(det)*NORMAL-sign(det)*(dFdx(bump)*r1+dFdy(bump)*r2));
    }
    ALBEDO=steel;
    ROUGHNESS=clamp(surface_roughness*(.75+.42*rough)+lines*.14+stain*.25,.15,.98);
    METALLIC=metalness*(1.-stain*.42);
    SPECULAR=surface_kind==4?.68:.38;
    if(surface_kind==4){
        ALBEDO=base_tint.rgb*(.82+.18*low);
        ROUGHNESS=.18+.22*stain;
        METALLIC=.28;
    }
}
