shader_type canvas_item;
render_mode unshaded;
uniform float strength=0.;
uniform float visual_time=0.;
float hash(vec2 p){return fract(sin(dot(p,vec2(67.31,133.7)))*43758.54);}
void fragment(){
    vec2 p=UV*vec2(86.,40.);
    p.x+=p.y*.53;
    p.y-=visual_time*14.;
    vec2 i=floor(p);
    vec2 f=fract(p);
    float h=hash(i);
    float line=(1.-smoothstep(.007,.052,abs(f.x-h)))*smoothstep(.2,.8,f.y)*(1.-smoothstep(.82,1.,f.y));
    COLOR=vec4(.73,.84,.91,line*strength*.28*step(.61,h));
}
