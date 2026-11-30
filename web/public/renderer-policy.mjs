// Select an explicitly managed color-only GPU target for touch Apple WebKit.
// iPad Safari can identify itself as a Mac; do not classify desktop Macs by UA alone.
export function touchAppleWebKit(nav=globalThis.navigator){
 const ua=nav?.userAgent??'',touch=Number(nav?.maxTouchPoints)||0;
 return /AppleWebKit/i.test(ua)&&(/iPad|iPhone|iPod/i.test(ua)||(/Mac/i.test(nav?.platform??'')&&touch>1));
}
