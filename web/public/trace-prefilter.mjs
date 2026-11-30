import {TRACE_STYLE_SHADER} from './trace-style.mjs';
// Preserve the exact density integration and 7x7 kernel, but integrate Q4 bins
// only once per pixel. Float32 density is retained before gain/log/brightness.
export const PREFILTER_TRACE_STYLE_SHADER=`
uniform sampler2D traceDensityTex;
uniform bool tracePrefiltered;
uniform int traceStage;
${TRACE_STYLE_SHADER.replace('float traceIntensity(', 'float classicTraceIntensity(')}
float preparedTraceAt(ivec2 pixel){
 if(any(lessThan(pixel,ivec2(0)))||any(greaterThanEqual(pixel,viewportSize)))return 0.;
 return texelFetch(traceDensityTex,pixel,0).r;
}
float traceIntensity(usampler2D tex){
 if(!tracePrefiltered)return classicTraceIntensity(tex);
 ivec2 pixel=ivec2(gl_FragCoord.xy);float d=preparedTraceAt(pixel);
 if(smoothTraces){
  const float weights[7]=float[7](1.,6.,15.,20.,15.,6.,1.);float filtered=0.;
  for(int y=-3;y<=3;y++)for(int x=-3;x<=3;x++)filtered+=weights[x+3]*weights[y+3]/4096.*preparedTraceAt(pixel+ivec2(x,y));
  d=.25*d+.75*filtered;
 }
 return clamp(log(1.+d*traceGain)*.25*traceBrightness,0.,1.);
}`;
