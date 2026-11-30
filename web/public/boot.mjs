import {RELEASE} from './release.mjs';
import {reportClientError} from './diagnostics.mjs';
document.documentElement.dataset.release=RELEASE.version;
window.addEventListener('error',event=>reportClientError(event.error||event.message,'page'));
window.addEventListener('unhandledrejection',event=>reportClientError(event.reason,'page'));
import('./viewer.mjs?v='+RELEASE.version).catch(error=>{
 reportClientError(error,'startup');
 const panel=document.createElement('section');panel.setAttribute('role','alert');panel.id='viewer-startup-error';panel.style.cssText='position:fixed;inset:0;z-index:10000;background:#101010;color:#ddd;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;padding:24px;text-align:center';
 const message=document.createElement('p');message.textContent='The viewer could not start. Reload to try again.';
 const reload=document.createElement('button');reload.type='button';reload.textContent='Reload viewer';reload.onclick=()=>location.reload();panel.append(message,reload);document.body.append(panel);
});
