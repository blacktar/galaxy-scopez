#include "TapSignal.hpp"
#include <cassert>
#include <iostream>
int main(){
 assert(tap::uses709Basis(1));assert(!tap::uses709Basis(2));assert(tap::uses709Basis(3));
 assert(!tap::uses709Basis(4));assert(!tap::uses709Basis(5));assert(tap::signalMetadata(4).find("\"pq\"")!=std::string::npos);assert(tap::signalMetadata(5).find("\"hlg\"")!=std::string::npos);
 assert(tap::inputDeclaration(6).transfer==std::string("gamma24"));assert(tap::inputDeclaration(7).transfer==std::string("gamma22"));
 for(int choice=1;choice<int(tap::inputDeclarations().size());choice++)std::cout<<tap::signalMetadata(choice)<<"\n";
}
