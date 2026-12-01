#pragma once
#include <string>
#include <array>
namespace tap {
struct InputDeclaration {const char*id;const char*label;const char*primaries;const char*transfer;bool working;bool bt709;};
// Never reorder the first six entries: saved Resolve projects store these indices.
inline const std::array<InputDeclaration,16>& inputDeclarations(){static const std::array<InputDeclaration,16> all={{
 {"undeclared","Undeclared — no transmission","unknown","unknown",false,true},
 {"legacy-bt709","BT.709 primaries / transfer unspecified","bt709","unknown",false,true},
 {"legacy-bt2020","BT.2020 primaries / transfer unspecified","bt2020","unknown",false,false},
 {"legacy-working","Source / working-space RGB — space unspecified","unknown","unknown",true,true},
 {"rec2100-pq","BT.2100 PQ / BT.2020","bt2020","pq",false,false},
 {"rec2100-hlg","BT.2100 HLG / BT.2020","bt2020","hlg",false,false},
 {"rec709-gamma24","Rec.709 / Gamma 2.4","bt709","gamma24",false,true},
 {"rec709-gamma22","Rec.709 / Gamma 2.2","bt709","gamma22",false,true},
 {"rec709-linear","Rec.709 / Linear","bt709","linear",true,true},
 {"srgb","sRGB / sRGB transfer","bt709","srgb",false,true},
 {"rec2020-gamma24","Rec.2020 / Gamma 2.4","bt2020","gamma24",false,false},
 {"rec2020-gamma22","Rec.2020 / Gamma 2.2","bt2020","gamma22",false,false},
 {"rec2020-linear","Rec.2020 / Linear","bt2020","linear",true,true},
 {"dwgi","DaVinci Wide Gamut / Intermediate","dwg","dwgi",true,true},
 {"dwg-linear","DaVinci Wide Gamut / Linear","dwg","linear",true,true},
 {"rec709-oetf","Rec.709 / BT.709 camera transfer","bt709","bt709",false,true}
 }};return all;}
inline const InputDeclaration& inputDeclaration(int choice){const auto&all=inputDeclarations();return all[choice>=0&&size_t(choice)<all.size()?choice:0];}
inline bool uses709Basis(int choice){return inputDeclaration(choice).bt709;}
inline const std::string& signalMetadata(int choice){
 // Prebuild these small declarations once, not once per pixel or analysis request.
 static const std::array<std::string,16> metadata=[](){std::array<std::string,16> out;for(size_t i=0;i<out.size();i++){const auto&p=inputDeclarations()[i];const bool working=p.working,bt709=p.bt709;const std::string legacyTransfer=i==4?"pq":i==5?"hlg":i==15?"bt709":"unknown";
 out[i]=std::string("{\"model\":\"RGB\",\"range\":\"full\",\"matrix\":\"")+(bt709?"bt709":"bt2020-ncl")+"\",\"primaries\":\""+(working?"unknown":bt709?"bt709":"bt2020")+"\",\"transfer\":\""+legacyTransfer+"\",\"domain\":\""+(working?"working":"encoded")+"\",\"codeBits\":10,\"measurementStage\":\"Resolve GTap node INPUT; "+(working?"raw working-space RGB, no colour transform; BT.709 analysis basis only":"user-declared encoded RGB, downstream transforms excluded")+"\",\"colorimetry\":{\"schema\":1,\"id\":\""+p.id+"\",\"primaries\":\""+p.primaries+"\",\"transfer\":\""+p.transfer+"\",\"domain\":\""+(working?"working":"encoded")+"\",\"whitePoint\":\""+(i==0||i==3?"unknown":"D65")+"\",\"complete\":"+(i>=4?"true":"false")+"}}";
 }return out;}();return metadata[choice>=0&&size_t(choice)<metadata.size()?choice:0];
}
}
