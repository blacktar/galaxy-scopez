// Keep the browser-owned WebGL drawing buffer fixed. Explicit color-only FBOs
// avoid default depth/stencil allocation and canvas-surface replacement on resize.
export function createGpuRenderTarget(gl,{makeImage=(pixels,w,h)=>new ImageData(pixels,w,h),onProbe=()=>{},probeEnabled=()=>false,reserveEdge=0,internalFormat=gl.RGBA8}={}){
 let framebuffer=null,texture=null,width=0,height=0,pixels=null,image=null,row=null;
 let allocations=0,releases=0,reads=0,probed=0,probedWidth=0,probedHeight=0;
 function release(){if(framebuffer){gl.deleteFramebuffer(framebuffer);framebuffer=null;}if(texture){gl.deleteTexture(texture);texture=null;releases++;}width=height=0;}
 function resize(w,h){
  if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1)throw Error('Invalid GPU render target size');
  const edge=Math.max(0,Math.min(Number.isInteger(reserveEdge)?reserveEdge:0,gl.getParameter(gl.MAX_TEXTURE_SIZE)));w=Math.max(w,edge);h=Math.max(h,edge);
  if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w>gl.getParameter(gl.MAX_TEXTURE_SIZE)||h>gl.getParameter(gl.MAX_TEXTURE_SIZE))throw Error('Invalid GPU render target size');
  if(framebuffer&&w===width&&h===height){gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);return;}
  // Complete work referring to the old attachment before releasing it. Resize is
  // exceptional; no finish or new GPU allocations occur for same-sized frames.
  if(framebuffer){gl.finish();gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,null,0);if(texture){gl.deleteTexture(texture);texture=null;releases++;}width=height=0;}
  else{framebuffer=gl.createFramebuffer();if(!framebuffer)throw Error('GPU framebuffer allocation failed');}
  const active=gl.getParameter(gl.ACTIVE_TEXTURE);gl.activeTexture(gl.TEXTURE5);
  try{
   texture=gl.createTexture();if(!texture)throw Error('GPU render target allocation failed');
   gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
   gl.texStorage2D(gl.TEXTURE_2D,1,internalFormat,w,h);gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0);gl.drawBuffers?.([gl.COLOR_ATTACHMENT0]);gl.readBuffer?.(gl.COLOR_ATTACHMENT0);
   if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('GPU render target is incomplete');
   // Initialize the new attachment explicitly before its first shader draw.
   gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
   width=w;height=h;allocations++;
  }catch(error){gl.bindFramebuffer(gl.FRAMEBUFFER,null);release();throw error;}finally{gl.activeTexture(active);}
 }
 function present(context,w,h,{opaque=false}={}){
  if(!framebuffer||w<1||h<1||w>width||h>height)throw Error('GPU output exceeds render target');
  const bytes=w*h*4;
  if(!pixels||pixels.length!==bytes){pixels=new Uint8Array(bytes);image=makeImage(new Uint8ClampedArray(pixels.buffer),w,h);row=new Uint8Array(w*4);}
  else if(image.width!==w||image.height!==h){image=makeImage(new Uint8ClampedArray(pixels.buffer),w,h);row=new Uint8Array(w*4);}
  const changed=probed!==allocations||probedWidth!==w||probedHeight!==h,capture=changed&&probeEnabled();
  const state=capture?{boundBeforeRead:gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING)===framebuffer,viewport:gl.getParameter(gl.VIEWPORT),scissor:gl.isEnabled?.(gl.SCISSOR_TEST),drawBuffer:gl.getParameter(gl.DRAW_BUFFER0),readBuffer:gl.getParameter(gl.READ_BUFFER)}:{};
  if(changed)gl.finish();
  const drawError=capture?(gl.getError?.()??0):0;
  gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);gl.readBuffer?.(gl.COLOR_ATTACHMENT0);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels);reads++;
  const readError=capture?(gl.getError?.()??0):0;
  if(changed){probed=allocations;probedWidth=w;probedHeight=h;}
  if(capture){let peak=0,alpha=0;const stride=Math.max(4,Math.floor(pixels.length/2048/4)*4);for(let i=0;i<pixels.length;i+=stride){peak=Math.max(peak,pixels[i],pixels[i+1],pixels[i+2]);alpha=Math.max(alpha,pixels[i+3]);}onProbe({width:w,height:h,targetWidth:width,targetHeight:height,allocations,releases,drawError,readError,peak,alpha,...state,imageSharesBuffer:image.data.buffer===pixels.buffer});}
  // WebGL rows start at the bottom; ImageData rows start at the top. Reuse one
  // row of scratch storage instead of retaining a second full-sized image.
  const stride=w*4;for(let y=0;y<Math.floor(h/2);y++){const top=y*stride,bottom=(h-y-1)*stride;row.set(pixels.subarray(top,top+stride));pixels.copyWithin(top,bottom,bottom+stride);pixels.set(row,bottom);}
  if(opaque){let alpha=false;for(let i=3;i<pixels.length;i+=4)if(pixels[i]){alpha=true;break;}if(!alpha)throw Error('GPU output was empty after resizing');}
  if(image.data.buffer!==pixels.buffer)image.data.set(pixels);context.putImageData(image,0,0);
 }
 return {resize,present,bind(){gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);gl.drawBuffers?.([gl.COLOR_ATTACHMENT0]);gl.readBuffer?.(gl.COLOR_ATTACHMENT0);},get texture(){return texture;},dispose(){release();pixels=image=row=null;},stats:()=>({width,height,allocations,releases,reads,liveTargets:framebuffer?1:0,readbackBytes:pixels?.byteLength??0})};
}
