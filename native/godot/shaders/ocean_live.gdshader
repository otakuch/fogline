shader_type spatial;
render_mode cull_disabled;
uniform vec4 deep_water : source_color = vec4(0.018,0.071,0.092,1.0);
uniform vec4 grazing_water : source_color = vec4(0.20,0.32,0.36,1.0);
uniform float ocean_time = 0.0;
uniform float detail_level : hint_range(0.0,1.0) = 0.7;
uniform float weather : hint_range(0.0,1.0) = 0.0;
varying vec2 world_xz;
void vertex() {
    world_xz = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xz;
}
vec2 slope(vec2 p, vec2 d, float k, float amplitude, float speed) {
    float phase = dot(p,d)*k + ocean_time*speed;
    float filter = 1.0-smoothstep(0.22,1.45,max(abs(dFdx(phase)),abs(dFdy(phase))));
    return amplitude*k*d*cos(phase)*filter;
}
void fragment() {
    // Surface stays planar: no displacement of the authoritative map datum.
    vec2 g = slope(world_xz,normalize(vec2(1.0,0.32)),0.85,0.055,0.17);
    g += slope(world_xz,normalize(vec2(-0.2,1.0)),2.3,0.021,-0.25);
    g += slope(world_xz,normalize(vec2(0.83,-0.57)),8.7,0.006,0.41)*detail_level;
    g += slope(world_xz,normalize(vec2(0.3,1.0)),19.0,0.002,0.70)*detail_level;
    g += slope(world_xz,normalize(vec2(-0.68,0.23)),33.0,0.0007,-1.15)*detail_level;
    g *= mix(1.0,1.7,weather) * mix(0.10,0.48,detail_level);
    NORMAL_MAP = normalize(vec3(-g.x,-g.y,1.0))*0.5+0.5;
    float horizon = pow(1.0-clamp(abs(dot(normalize(NORMAL),normalize(VIEW))),0.0,1.0),5.0);
    float broad = sin(world_xz.x*0.16+world_xz.y*0.11+ocean_time*0.07);
    float crests = sin(dot(world_xz,vec2(1.12,-0.48))+ocean_time*0.25);
    float breakup = sin(dot(world_xz,vec2(6.7,7.8))+ocean_time*0.6)
                  *sin(dot(world_xz,vec2(-9.0,4.0))-ocean_time*0.43);
    float foam = smoothstep(0.12,0.25,length(g))*smoothstep(0.58,0.92,crests)*smoothstep(0.10,0.74,breakup);
    foam *= detail_level*mix(0.18,0.65,weather);
    vec3 base = mix(deep_water.rgb*(0.98+0.02*broad),grazing_water.rgb,horizon*0.38);
    ALBEDO = mix(base,vec3(0.54,0.67,0.68),foam);
    ROUGHNESS = mix(0.48,0.73,clamp(length(g)*4.0+weather*0.2,0.0,1.0));
    METALLIC = 0.0;
    SPECULAR = 0.26;
}
