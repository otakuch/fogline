shader_type spatial;
render_mode cull_disabled;
uniform vec4 sea : source_color = vec4(0.025,0.115,0.15,1.0);
uniform vec4 crest : source_color = vec4(0.13,0.33,0.35,1.0);
varying vec3 p;
void vertex() {
    p = VERTEX;
    VERTEX.y += sin(VERTEX.x * 0.13 + TIME * 0.6) * 0.11 + cos(VERTEX.z * 0.17 - TIME * 0.4) * 0.12;
}
void fragment() {
    float a = sin(p.x*0.19 + p.z*0.11 + TIME*0.65);
    float b = cos(p.z*0.43 - p.x*0.12 - TIME*0.43);
    float c = sin(p.x*0.83+p.z*0.59+TIME*0.7);
    float wave = smoothstep(0.35,1.0,a*b*0.7+c*0.3);
    ALBEDO = mix(sea.rgb,crest.rgb,wave*0.48);
    ROUGHNESS = 0.29 + wave*0.21;
    METALLIC = 0.12;
    NORMAL_MAP = normalize(vec3(a*0.12,b*0.12,1.0))*0.5+0.5;
}
