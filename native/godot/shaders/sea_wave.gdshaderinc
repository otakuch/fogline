// Art units, not geographic or sensor data. Both geometry and wake use this same field.
float wave_height(vec2 p,float t,float weather) {
    return (.018*sin(dot(p,vec2(2.4,.85))+t*.94)
        +.013*sin(dot(p,vec2(-1.1,3.8))-t*1.12)
        +.006*sin(dot(p,vec2(4.3,-1.7))+t*1.46))*mix(1.,1.58,weather);
}
vec2 wave_slope(vec2 p,float t,float weather) {
    return (.018*vec2(2.4,.85)*cos(dot(p,vec2(2.4,.85))+t*.94)
        +.013*vec2(-1.1,3.8)*cos(dot(p,vec2(-1.1,3.8))-t*1.12)
        +.006*vec2(4.3,-1.7)*cos(dot(p,vec2(4.3,-1.7))+t*1.46))*mix(1.,1.58,weather);
}
float patch_weight(vec2 p,vec2 center) {
    vec2 d=abs(p-center);
    return 1.-smoothstep(10.,15.,max(d.x,d.y));
}
