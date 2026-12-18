shader_type spatial;
render_mode unshaded, cull_back, depth_draw_never, shadows_disabled;
uniform vec4 tint : source_color = vec4(.58,.65,.68,1.0);
uniform float density = 1.6;
uniform float phase = 0.0;
uniform float glow = 0.0;
varying vec3 local_p;
varying vec3 ray_dir;
void vertex(){
    local_p=VERTEX;
    ray_dir=normalize(mat3(inverse(MODEL_MATRIX)) * (-INV_VIEW_MATRIX[2].xyz));
}
float hash3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float noise3(vec3 p){
    vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
    mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z);
}
void fragment(){
    vec3 d=normalize(ray_dir);
    float chord=max(0.,-2.*dot(local_p,d));
    float step_len=chord/10.;
    float opacity=0.;vec3 accum=vec3(0.);
    for(int i=0;i<10;i++){
        vec3 p=local_p+d*(float(i)+.5)*step_len;
        float n=noise3(p*3.1+vec3(phase,.17*phase,0.))*.65+noise3(p*7.0-vec3(0.,phase*.2,0.))*.35;
        float falloff=smoothstep(0.,.55,1.-length(p));
        float a=1.-exp(-density*falloff*smoothstep(.22,.72,n)*step_len*3.);
        vec3 shade=tint.rgb*(.64+.42*clamp(p.y+.5,0.,1.));
        shade=mix(shade,mix(vec3(.95,.23,.036),vec3(1.,.92,.58),n),glow);
        accum+=(1.-opacity)*a*shade;
        opacity+=(1.-opacity)*a;
    }
    ALBEDO=accum/max(opacity,.0001);
    ALPHA=clamp(opacity*tint.a,0.,.98);
}
