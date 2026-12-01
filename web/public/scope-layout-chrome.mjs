import {bindHoldReset} from './hold-reset.mjs';
export function installLayoutChrome(card,{type,enabled=()=>true,canMove=()=>true,begin,close,frame=null}){
 if(card.__layoutChrome)return card.__layoutChrome;
 const doc=card.ownerDocument,head=card.querySelector('.scopehead'),select=head?.querySelector('.scope-type');if(!head||!select)return;
 if(!doc.querySelector('link[data-scope-layout]')){const link=doc.createElement('link');link.rel='stylesheet';link.href=new URL('./scope-layout.css',import.meta.url).href;link.dataset.scopeLayout='';doc.head.append(link);}
 head.classList.add('layout-scopehead');const title=head.querySelector('span');title?.classList.add('layout-scope-title');
 const grip=doc.createElement('button');grip.className='layout-grip quiet';grip.type='button';grip.textContent='⠿';grip.title='Hold, then drag to move scope';grip.setAttribute('aria-label','Hold to move scope');
 const actions=doc.createElement('div');actions.className='layout-scope-actions';const closeButton=doc.createElement('button');closeButton.className='layout-close quiet';closeButton.type='button';closeButton.textContent='×';closeButton.title='Hold for one second to close scope';closeButton.setAttribute('aria-label','Hold to close scope');
 head.append(grip,actions);actions.append(closeButton);
 const hold=bindHoldReset(closeButton,{canStart:()=>enabled()&&closeButton.isConnected,activate:close,timerFallback:true,releaseToActivate:true});
 grip.addEventListener('pointerdown',e=>{if(enabled()&&canMove()){e.stopPropagation();begin(e,{frame,grip});}});
 const sync=()=>{select.querySelector('option[value="-1"]')?.remove();const hidden=!enabled();for(const el of [select,closeButton])if(el.hidden!==hidden)el.hidden=hidden;const gripHidden=hidden||!canMove();if(grip.hidden!==gripHidden)grip.hidden=gripHidden;for(const node of [...head.children])if(node!==title&&node!==select&&node!==grip&&node!==actions){actions.insertBefore(node,closeButton);}if(select.parentElement===head&&select.nextElementSibling!==grip)head.insertBefore(select,grip);};
 let request,disposed=false;const win=doc.defaultView;const fit=()=>{if(disposed||!doc.defaultView||!head.isConnected)return;win.cancelAnimationFrame(request);request=win.requestAnimationFrame(()=>{if(!head.isConnected)return;for(let size=12;size>=6;size-=.5){actions.style.setProperty('--layout-font',size+'px');actions.style.setProperty('--layout-pad',Math.max(1,size-7)+'px');actions.style.setProperty('--layout-gap',Math.max(1,size/4-1)+'px');if(actions.scrollWidth<=actions.clientWidth+1)break;}});};
 const observer=new MutationObserver(()=>{observer.disconnect();sync();observer.observe(head,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});fit();});observer.observe(head,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});const resize=new ResizeObserver(fit);resize.observe(head);sync();fit();
 card.__layoutChrome={sync(){sync();fit();},dispose(){disposed=true;hold.cancel();resize.disconnect();observer.disconnect();win.cancelAnimationFrame(request);}};return card.__layoutChrome;
}
