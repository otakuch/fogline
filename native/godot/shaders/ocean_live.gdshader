shader_type spatial;
render_mode cull_disabled, shadows_disabled;
#include "res://shaders/sea_wave.gdshaderinc"
uniform vec4 deep_water : source_color = vec4(.019,.059,.078,1.);
uniform vec4 grazing_water : source_color = vec4(.29,.39,.45,1.);
uniform sampler2D sea_noise : repeat_enable, filter_linear_mipmap;
uniform float ocean_time=0.;
uniform float detail_level : hint_range(0.,1.)=.7;
uniform float weather : hint_range(0.,1.)=0.;
uniform float geometry_detail=0.;
uniform float quality=1.;
uniform float night=0.;
uniform vec2 sea_center=vec2(0.);
varying vec3 world_pos;
varying vec2 geometric_slope;
void vertex(){
    vec3 p=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;
    float w=geometry_detail*patch_weight(p.xz,sea_center);
    VERTEX.y+=wave_height(p.xz,ocean_time,weather)*w;
    geometric_slope=wave_slope(p.xz,ocean_time,weather)*w;
    world_pos=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;
}
void fragment(){
    vec2 p=world_pos.xz;
    float t=ocean_time;
    vec3 view_dir=normalize(CAMERA_POSITION_WORLD-world_pos);
    float d=distance(CAMERA_POSITION_WORLD,world_pos);
    vec2 g=vec2(0.);
    float detail=detail_level*(1.-smoothstep(38.,210.,d));
    float foam=0.;
    float broad=.5;
    if(detail_level>.05){
        vec2 uv=p*.076+vec2(.007,-.009)*t;
        vec3 a=texture(sea_noise,uv).rgb;
        vec2 uv2=vec2(p.x*.231+p.y*.097,-p.x*.097+p.y*.231)+vec2(-.021,.013)*t;
        vec3 b=texture(sea_noise,uv2).rgb;
        broad=a.b;
        g=(a.rg-.5)*.90+(b.rg-.5)*.37;
        if(detail_level>.48 && quality>.5){
            vec3 c=texture(sea_noise,p*.56+vec2(.028,-.043)*t+(a.rg-.5)*.18).rgb;
            g+=(c.rg-.5)*.22;
            float crests=smoothstep(.72,.91,a.b*.61+b.b*.39);
            foam=crests*smoothstep(.14,.37,length(g))*mix(.18,.70,weather)*detail;
        }
        g*=detail*mix(.52,1.14,weather);
        // The displaced grid already samples the same field. Interpolate normals
        // from its vertices instead of evaluating three cosines per QHD pixel.
        g+=geometric_slope;
    }
    vec3 n=normalize(vec3(-g.x,1.,-g.y));
    NORMAL=normalize((VIEW_MATRIX*vec4(n,0.)).xyz);
    float edge=1.-clamp(dot(n,view_dir),0.,1.);
    float edge2=edge*edge;
    float fresnel=edge2*edge2*mix(.68,1.,edge);
    vec3 sky=mix(vec3(.09,.19,.24),grazing_water.rgb,mix(.32,.68,weather));
    vec3 base=deep_water.rgb*(.94+.14*broad);
    base=mix(base,sky,fresnel*.67);
    vec3 sun=normalize(vec3(-.54,.70,.46));
    float h=max(dot(n,normalize(sun+view_dir)),0.);
    float h2=h*h;float h4=h2*h2;float h8=h4*h4;float h16=h8*h8;float h32=h16*h16;
    float glint=h32*h32*h2*detail*(1.-weather*.80);
    ALBEDO=mix(base,vec3(.57,.68,.70),foam*.52)*mix(1.,.51,night);
    EMISSION=mix(vec3(.45,.50,.53),vec3(.19,.28,.44),night)*glint*.13;
    ROUGHNESS=mix(.53,.32,detail)+weather*.16;
    METALLIC=0.;
    SPECULAR=mix(.26,.39,detail)*(1.-weather*.20);
}
