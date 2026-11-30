// Resolve against layout cells, not DOM layers, canvases or resize handles.
export function dropTarget(point,cells,{sourceId,previousId=null,margin=12,bounds}={}){
 const inside=(r,pad=0)=>point.x>=r.left-pad&&point.x<r.right+pad&&point.y>=r.top-pad&&point.y<r.bottom+pad;
 if(bounds&&!inside(bounds))return null;
 const previous=cells.find(c=>c.id===previousId&&c.id!==sourceId);
 if(previous&&inside(previous,margin))return previous.id;
 return cells.find(c=>c.id!==sourceId&&inside(c))?.id??null;
}
