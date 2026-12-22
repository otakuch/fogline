shader_type spatial;
render_mode unshaded, cull_disabled, depth_draw_never, shadows_disabled, blend_add;
uniform sampler2D noise_tex : repeat_enable, filter_linear_mipmap;
uniform float phase=0.;
uniform float severity=0.;
void fragment(){
    vec2 p=UV*2.-1.;
    float n=texture(noise_tex,UV*vec2(1.38,.86)+vec2(.17,-phase*.22)).b;
    float wave=sin(p.y*8.+phase*7.)*.11+(n-.5)*.24;
    float core=1.-smoothstep(.08,.57,abs(p.x-wave)/(1.1-.52*UV.y));
    float a=core*smoothstep(-1.,-.7,p.y)*(1.-smoothstep(.38,1.,p.y+(n-.5)*.27))*severity*mix(.58,1.,n);
    ALBEDO=mix(vec3(1.,.30,.025),vec3(1.,.92,.47),core*(1.-UV.y));
    ALPHA=a*.79;
}
