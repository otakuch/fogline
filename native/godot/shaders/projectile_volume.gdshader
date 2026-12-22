shader_type spatial;
render_mode unshaded, cull_back, depth_draw_never, shadows_disabled;
uniform vec4 tint : source_color=vec4(.58,.65,.68,1.);
uniform sampler2D noise_tex : repeat_enable, filter_linear_mipmap;
uniform float density=1.6;
uniform float phase=0.;
uniform float glow=0.;
uniform int quality=1;
varying vec3 local_p;
varying vec3 ray_dir;
varying vec3 camera_local;
varying float perspective;
void vertex(){
    local_p=VERTEX;
    ray_dir=normalize(mat3(inverse(MODEL_MATRIX))*(-INV_VIEW_MATRIX[2].xyz));
    camera_local=(inverse(MODEL_MATRIX)*vec4(CAMERA_POSITION_WORLD,1.)).xyz;
    perspective=1.-PROJECTION_MATRIX[3].w;
}
void fragment(){
    vec3 d=normalize(mix(ray_dir,local_p-camera_local,perspective));
    float chord=max(0.,-2.*dot(local_p,d));
    // Cold smoke uses a chord-integrated density approximation at Eco and
    // Balanced. True multi-sample volume is reserved for hot cores or Ultra.
    if(quality<2 && glow<.20){
        vec3 p=local_p+d*chord*.5;
        vec2 uv=vec2(p.x*.27+p.z*.11,p.y*.31+p.z*.15)+vec2(phase*.057,-phase*.039);
        float n=texture(noise_tex,uv).b;
        if(quality>0){
            n=n*.73+texture(noise_tex,vec2(p.z*.53-p.y*.16,p.x*.42+p.y*.23)+vec2(.31-phase*.022,.43)).b*.27;
        }
        float edge=smoothstep(.03,.52,1.-length(p)+(n-.5)*.24);
        float opacity=1.-exp(-density*edge*smoothstep(.24,.76,n)*chord*1.80);
        float shade=.56+.57*clamp(p.y+.65,0.,1.);
        ALBEDO=tint.rgb*shade;
        ALPHA=clamp(opacity*tint.a,0.,.78);
    }else{
    int count=quality==0?2:(quality==1?4:7);
    float step_len=chord/float(count);
    float opacity=0.;vec3 accum=vec3(0.);
    // Five texture-filtered samples, vs eight procedural 3D noise evaluations.
    for(int i=0;i<7;i++){
        if(i>=count || opacity>.96){break;}
        vec3 p=local_p+d*(float(i)+.5)*step_len;
        vec2 uv=vec2(p.x*.27+p.z*.11,p.y*.31+p.z*.15)+vec2(phase*.057,-phase*.039);
        float a_noise=texture(noise_tex,uv).b;
        float b_noise=a_noise;
        if(quality>0){b_noise=texture(noise_tex,vec2(p.z*.53-p.y*.16,p.x*.42+p.y*.23)+vec2(.31-phase*.022,.43)).b;}
        float n=a_noise*.68+b_noise*.32;
        float edge=smoothstep(.03,.52,1.-length(p)+(n-.5)*.24);
        float a=1.-exp(-density*edge*smoothstep(.24,.76,n)*step_len*1.95);
        vec3 shade=tint.rgb*(.45+.73*clamp(dot(p,normalize(vec3(-.5,.9,.4)))+.48,0.,1.));
        shade=mix(shade,mix(vec3(.92,.20,.02),vec3(1.,.98,.70),n),glow);
        accum+=(1.-opacity)*a*shade;
        opacity+=(1.-opacity)*a;
    }
    ALBEDO=accum/max(opacity,.0001);
    ALPHA=clamp(opacity*tint.a,0.,.78);
    }
}
