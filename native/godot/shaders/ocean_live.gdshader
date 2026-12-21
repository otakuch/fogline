shader_type spatial;
render_mode cull_disabled;
uniform vec4 deep_water : source_color = vec4(0.018,0.062,0.085,1.0);
uniform vec4 grazing_water : source_color = vec4(0.24,0.37,0.43,1.0);
uniform float ocean_time = 0.0;
uniform float detail_level : hint_range(0.0,1.0) = 0.7;
uniform float weather : hint_range(0.0,1.0) = 0.0;
varying vec2 world_xz;
varying vec3 world_pos;
void vertex() {
    world_pos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
    world_xz = world_pos.xz;
}
float filtered_wave(float phase) {
    return 1.0-smoothstep(0.35,2.2,max(abs(dFdx(phase)),abs(dFdy(phase))));
}
vec2 slope(vec2 p, vec2 d, float k, float amplitude, float speed) {
    float phase = dot(p,d)*k + ocean_time*speed;
    return amplitude*k*d*cos(phase)*filtered_wave(phase);
}
void fragment() {
    // All waves are normal/color detail. The navigable map datum stays planar.
    vec2 p=world_xz;
    float t=ocean_time;
    vec2 warp=vec2(sin(p.y*1.7+p.x*.39+t*.19),sin(p.x*1.33-p.y*.52-t*.17))*.32;
    vec2 q=p+warp;
    vec2 g=vec2(0.0);
    if (detail_level > .06) {
    g=slope(q,normalize(vec2(.84,.41)),3.9,.047,.80);
    g+=slope(q,normalize(vec2(-.42,.91)),5.9,.024,-.99);
    g+=slope(q,normalize(vec2(.16,.98)),9.9,.013,1.36);
    if (detail_level>.40) {
    g+=slope(q,normalize(vec2(.96,-.24)),14.7,.008,-1.77)*detail_level;
    g+=slope(p+warp*.45,normalize(vec2(.59,.86)),24.3,.004,2.8)*detail_level;
    g+=slope(p+warp*.25,normalize(vec2(-.73,.67)),43.1,.002,-3.6)*detail_level;
    }
    }
    g*=mix(.03,.72,detail_level)*mix(1.0,1.48,weather);
    vec3 n=normalize(vec3(-g.x,1.0,-g.y));
    NORMAL=normalize((VIEW_MATRIX*vec4(n,0.0)).xyz);
    vec3 view_dir=normalize(CAMERA_POSITION_WORLD-world_pos);
    float fresnel=pow(1.0-clamp(dot(n,view_dir),0.0,1.0),4.3);
    float swell=sin(dot(q,vec2(2.4,-1.7))+t*.38)*sin(dot(q,vec2(.8,2.6))-t*.33);
    float broad=sin(p.x*.095+p.y*.153+t*.014)*sin(p.y*.117-p.x*.083);
    float foam=0.0;
    if (detail_level>.4) {
    float crest=sin(dot(q,vec2(3.3,1.7))+t*.95)+.43*sin(dot(q,vec2(-2.2,5.4))-t*.7);
    float breakup=sin(dot(q,vec2(16.2,-11.4))+t*.57)*sin(dot(p,vec2(11.9,17.1))-t*.51);
    foam=smoothstep(.72,1.34,crest)*smoothstep(.2,.52,length(g))*smoothstep(.19,.82,breakup);
    foam*=detail_level*filtered_wave(dot(q,vec2(16.2,-11.4)))*mix(.15,.55,weather);
    }
    // Faint scattered reflected light; coarse views preserve contrast for contacts.
    vec3 sky=mix(vec3(.066,.16,.22),grazing_water.rgb,fresnel);
    vec3 base=deep_water.rgb*(.96+.06*broad+.13*swell*detail_level);
    base=mix(base,sky,fresnel*.63);
    vec3 sun=normalize(vec3(-.54,.70,.46));
    float glint=pow(max(dot(n,normalize(sun+view_dir)),0.0),95.0)*detail_level;
    float distance_fade=1.0-smoothstep(65.0,360.0,distance(CAMERA_POSITION_WORLD,world_pos));
    ALBEDO=mix(base,vec3(.46,.60,.63),foam*.52);
    EMISSION=vec3(.35,.47,.49)*glint*.52*distance_fade;
    ROUGHNESS=mix(.48,.27,detail_level)+weather*.08;
    METALLIC=.0;
    SPECULAR=.43;
}
