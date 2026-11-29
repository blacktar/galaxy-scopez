// Middle-gray code values: Cullen Kelly, Mid-Gray Cheatsheet.
// https://cullenkellycolor.com/toolkit/mid-gray-cheatsheet
// Rounded normalized code values verified against the user-supplied PDF.
// These set the reference code value, not an input transform or camera profile.
export const EZ_PRESETS=[{"id":"dwgi","name":"DWG/I \u00b7 DaVinci Intermediate","pivot":0.336},{"id":"acescc","name":"ACEScc","pivot":0.414},{"id":"acescct","name":"ACEScct","pivot":0.414},{"id":"logc","name":"Arri LogC","pivot":0.391},{"id":"bmdfilm5","name":"Blackmagic Film Gen 5","pivot":0.466},{"id":"canonlog3","name":"Canon Log 3","pivot":0.343},{"id":"cineon-nuke","name":"Cineon (Nuke)","pivot":0.457},{"id":"cineon-ploglin","name":"Cineon (PLogLin)","pivot":0.435},{"id":"dlog","name":"DJI D-Log","pivot":0.399},{"id":"tlog","name":"Filmlight T-Log","pivot":0.397},{"id":"flog","name":"Fuji F-Log","pivot":0.459},{"id":"log3g10","name":"Log3G10","pivot":0.333},{"id":"vlog","name":"Panasonic V-Log","pivot":0.423},{"id":"slog3","name":"S-Log3","pivot":0.411}];
export function ezPreset(id='dwgi'){const p=EZ_PRESETS.find(p=>p.id===id);if(!p)throw Error('Choose a supported FC² working color space.');return p;}
export function resolveEZReference(binding,preset='dwgi'){
 if(binding?.bound){if(!Number.isFinite(binding.pivot)||binding.pivot<=0||binding.pivot>=1)throw Error('Bind Contrast/Ratio again to capture its Pivot for FC².');return {pivot:binding.pivot,source:'binding'};}
 return {pivot:ezPreset(preset).pivot,source:'preset'};
}
