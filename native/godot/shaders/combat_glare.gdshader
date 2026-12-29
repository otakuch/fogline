shader_type spatial;
render_mode unshaded, blend_add, cull_disabled, depth_draw_never, shadows_disabled;
#include "res://shaders/sea_wave.gdshaderinc"
uniform float energy=0.;
uniform float ocean_time=0.;
uniform float weather=0.;
uniform vec2 sea_center=vec2(0.);
varying vec2 world_xz;
void vertex(){
    world_xz=(MODEL_MATRIX*vec4(VERTEX,1.)).xz;
    VERTEX.y+=wave_height(world_xz,ocean_time,weather)*patch_weight(world_xz,sea_center);
}
void fragment(){
    vec2 p=UV*2.-1.;
    float envelope=pow(max(0.,1.-length(p)),2.3);
    vec2 slope=wave_slope(world_xz,ocean_time,weather);
    float facets=smoothstep(.02,.13,length(slope))*.72+.28;
    float ripple=.45+.55*pow(.5+.5*sin(world_xz.x*28.+world_xz.y*13.+ocean_time*3.),3.);
    float core=pow(max(0.,1.-length(p)),6.);
    ALBEDO=mix(vec3(1.,.43,.13),vec3(1.,.83,.48),core);
    ALPHA=clamp(energy*envelope*facets*ripple*(.84+.16*core),0.,.9);
}
