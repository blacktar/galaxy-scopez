#pragma once
#include <utility>
#include <limits>
namespace tap {
// Single bounded hash histogram shared by every cube resolution.
static AnalysisResult sparseMetalCube(const SharedRGB&rgb,int width,int height,const std::string&request,NSDictionary*d,bool profile){
 auto begin=std::chrono::steady_clock::now();
 struct State {id<MTLDevice>device;id<MTLCommandQueue>queue;id<MTLComputePipelineState>kernel;id<MTLBuffer>table,stats;size_t capacity=0;};static State w;
 uint32_t n=[d[@"cubeResolution"] unsignedIntValue],x0=[d[@"x0"] unsignedIntValue],y0=[d[@"y0"] unsignedIntValue],x1=d[@"x1"]&&d[@"x1"]!=[NSNull null]?[d[@"x1"] unsignedIntValue]:width,y1=d[@"y1"]&&d[@"y1"]!=[NSNull null]?[d[@"y1"] unsignedIntValue]:height;
 if(!rgb.metalBuffer||!rgb.data||rgb.size!=size_t(width)*height*3||width<1||height<1||size_t(width)*height>16777216||x0>=x1||y0>=y1||x1>uint32_t(width)||y1>uint32_t(height)||(n!=16&&n!=32&&n!=64&&n!=128&&n!=256&&n!=512&&n!=1024))throw std::runtime_error("Invalid sparse cube request");
 uint32_t pixels=(x1-x0)*(y1-y0),capacity=2;while(capacity<pixels*2)capacity<<=1;
 id<MTLDevice>device=[(__bridge id<MTLBuffer>)rgb.metalBuffer device];
 if(w.device!=device){w=State{};w.device=device;w.queue=[device newCommandQueue];NSString*source=@R"METAL(
#include <metal_stdlib>
using namespace metal;
struct C{uint width,x0,x1,y0,y1,n,mask,pixels;};
// Exact round-to-nearest positive float32 times (n-1), including half-bin ties.
uint bin(float v,uint n){uint b=as_type<uint>(v)&0x7fffffffu,ex=b>>23;if(ex==0)return 0;uint shift=150-ex;ulong p=ulong((b&0x7fffffu)|0x800000u)*ulong(n-1);return shift>63?0:uint((p+(1ul<<(shift-1)))>>shift);}
kernel void cubeHash(device const float*rgb[[buffer(0)]],device atomic_uint*table[[buffer(1)]],device atomic_uint*stats[[buffer(2)]],constant C&c[[buffer(3)]],uint tid[[thread_position_in_grid]]){
 if(tid>=c.pixels)return;uint at=((c.y0+tid/(c.x1-c.x0))*c.width+c.x0+tid%(c.x1-c.x0))*3;float r=rgb[at],g=rgb[at+1],b=rgb[at+2];
 if(!isfinite(r)||!isfinite(g)||!isfinite(b)){atomic_fetch_add_explicit(stats+2,1,memory_order_relaxed);return;}if(r<0||r>1||g<0||g>1||b<0||b>1){atomic_fetch_add_explicit(stats+1,1,memory_order_relaxed);return;}
 uint key=1+bin(r,c.n)+c.n*(bin(g,c.n)+c.n*bin(b,c.n)),slot=(key*2654435761u)&c.mask;
 for(uint tries=0;tries<=c.mask;tries++){uint expected=0;if(atomic_compare_exchange_weak_explicit(table+slot*2,&expected,key,memory_order_relaxed,memory_order_relaxed)||expected==key){atomic_fetch_add_explicit(table+slot*2+1,1,memory_order_relaxed);atomic_fetch_add_explicit(stats,1,memory_order_relaxed);return;}if(expected!=0)slot=(slot+1)&c.mask;}
 atomic_fetch_add_explicit(stats+3,1,memory_order_relaxed);
}
)METAL";NSError*error=nil;MTLCompileOptions*options=[MTLCompileOptions new];options.fastMathEnabled=NO;id<MTLLibrary>library=[device newLibraryWithSource:source options:options error:&error];if(!library)throw std::runtime_error(error.localizedDescription.UTF8String);w.kernel=[device newComputePipelineStateWithFunction:[library newFunctionWithName:@"cubeHash"] error:&error];if(!w.kernel)throw std::runtime_error(error.localizedDescription.UTF8String);w.stats=[device newBufferWithLength:16 options:MTLResourceStorageModeShared];}
 if(w.capacity!=capacity){w.table=[device newBufferWithLength:size_t(capacity)*8 options:MTLResourceStorageModeShared];w.capacity=capacity;}if(!w.table||!w.stats)throw std::runtime_error("Sparse cube workspace allocation failed");
 struct C{uint32_t width,x0,x1,y0,y1,n,mask,pixels;}c{uint32_t(width),x0,x1,y0,y1,n,capacity-1,pixels};
 id<MTLCommandBuffer>command=[w.queue commandBuffer];id<MTLBlitCommandEncoder>clear=[command blitCommandEncoder];[clear fillBuffer:w.table range:NSMakeRange(0,w.table.length) value:0];[clear fillBuffer:w.stats range:NSMakeRange(0,16) value:0];[clear endEncoding];id<MTLComputeCommandEncoder>enc=[command computeCommandEncoder];[enc setComputePipelineState:w.kernel];[enc setBuffer:(__bridge id<MTLBuffer>)rgb.metalBuffer offset:0 atIndex:0];[enc setBuffer:w.table offset:0 atIndex:1];[enc setBuffer:w.stats offset:0 atIndex:2];[enc setBytes:&c length:sizeof(c) atIndex:3];[enc dispatchThreads:MTLSizeMake(pixels,1,1) threadsPerThreadgroup:MTLSizeMake(std::min(NSUInteger(256),w.kernel.maxTotalThreadsPerThreadgroup),1,1)];[enc endEncoding];[command commit];[command waitUntilCompleted];if(command.status!=MTLCommandBufferStatusCompleted)throw std::runtime_error("Sparse cube Metal execution failed");
 auto*st=static_cast<uint32_t*>(w.stats.contents);if(st[3]||st[0]+st[1]+st[2]!=pixels)throw std::runtime_error("Sparse cube sample accounting failed");auto*table=static_cast<uint32_t*>(w.table.contents);std::vector<std::pair<uint32_t,uint32_t>>pairs;pairs.reserve(std::min(pixels,n<=256?n*n*n:pixels));uint64_t total=0;for(uint32_t i=0;i<capacity;i++)if(table[i*2]){pairs.emplace_back(table[i*2]-1,table[i*2+1]);total+=table[i*2+1];}if(total!=st[0])throw std::runtime_error("Sparse cube histogram total mismatch");std::sort(pairs.begin(),pairs.end());AnalysisResult result;append32(result.body,uint32_t(pairs.size()));for(auto p:pairs){append32(result.body,p.first);append32(result.body,p.second);}while(result.body.size()<88)append32(result.body,0);double gpuMs=(command.GPUEndTime-command.GPUStartTime)*1000,totalMs=std::chrono::duration<double,std::milli>(std::chrono::steady_clock::now()-begin).count();result.config=request;result.summary=json(@{@"cubeEncoding":@"index-count-v1",@"cubeStats":@{@"plotted":@(st[0]),@"outside":@(st[1]),@"invalid":@(st[2]),@"occupied":@(pairs.size())},@"cubeTiming":@{@"gpuMs":@(gpuMs),@"totalMs":@(totalMs),@"workspaceBytes":@(w.table.length+16)}});result.scratchBytes=w.table.length+16;if(profile){result.gpuMs=gpuMs;result.totalMs=totalMs;}return result;
}
}
