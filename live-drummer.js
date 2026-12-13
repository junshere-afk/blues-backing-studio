/* Scheduled at existing bar boundaries; original song patterns remain untouched. */
(()=>{
'use strict';
const buttons={fill1:$('liveFill1'),fill2:$('liveFill2'),hit:$('liveStopHit'),short:$('liveShort'),blues:$('liveBlues')},display=$('liveStatus'),auto=$('liveAuto');
let queued=null,sequence=[],phase=null,tail=null,committed=null,endingKind=null;
// C-based reading of the supplied TAB. Drum notehead legend and several
// subdivisions are not visible; these are provisional rather than a transcription.
const bluesScore=[
 {bass:[[0,-19,1]],drums:[[0,36,100],[2,38,95],[2.5,42,70],[2.75,42,70],[3.25,45,90],[3.75,45,90]]},
 {bass:[[0,-12,.5],[.5,-20,.5],[1.5,-19,.5],[2,-19,.5],[2.5,-18,.5],[3,-18,.5]],drums:[[0,42,80],[.5,36,100],[1.5,42,80],[2,36,100],[2.5,38,95],[3,42,75],[3.5,44,70]]},
 {bass:[[0,-17,.75],[1,-10,.5],[2,-12,7.5]],drums:[[0,36,100],[1,42,80],[2,36,100]]},
 {bass:[],drums:[[2,42,75],[2.25,42,75],[2.5,42,75],[3,49,105],[3,38,95]]},
 {bass:[[1.5,-12,.5]],drums:[[1.5,49,110],[1.75,42,70]]},
 {bass:[],drums:[]}
];
try{auto.checked=localStorage.getItem('blues-live-auto-fill')!=='false'}catch{}
auto.onchange=()=>{try{localStorage.setItem('blues-live-auto-fill',String(auto.checked))}catch{}};
const names={fill1:'Fill 1',fill2:'Fill 2',hit:'Stop Hit',short:'Short Ending',blues:'Blues Ending'};
function targetBar(){const lo=$('loop').checked?range[0]:0,hi=$('loop').checked?range[1]:bars.length-1;return step===0?index:(index<lo||index>=hi?lo:index+1)}
function render(){for(const [key,button] of Object.entries(buttons)){button.classList.toggle('queued',queued===key);button.setAttribute('aria-pressed',String(queued===key))}display.textContent=committed&&performance.now()<committed.at?names[committed.key]+' · '+committed.bar+'마디 확정':phase==='tail'?'Ending · 잔향':phase==='ending'?'Ending · 남은 '+sequence.length+'마디':queued?(queued.startsWith('fill')?'예약: ':'Ending 예약: ')+names[queued]+' · '+(targetBar()+1)+'마디':''}
function request(key){if(!playing||previewing||starting){display.textContent='반주 재생 중에 예약하세요.';return}if(committed&&performance.now()<committed.at){display.textContent=names[committed.key]+' · '+committed.bar+'마디 확정 (취소 불가)';return}if(phase==='ending'||phase==='tail'){display.textContent='엔딩 진행 중';return}queued=queued===key?null:key;render()}
for(const [key,button] of Object.entries(buttons))button.onclick=()=>request(key);
document.addEventListener('keydown',e=>{if(e.repeat||e.isComposing||e.keyCode===229||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||$('rollDialog').open||e.target?.matches?.('input,textarea,select,[contenteditable]')||e.target?.closest?.('[contenteditable]:not([contenteditable=false])'))return;const key={KeyF:'fill1',KeyG:'fill2',KeyX:'hit',KeyC:'short',KeyV:'blues'}[e.code];if(key&&playing&&!previewing){e.preventDefault();e.stopPropagation();request(key)}},true);
const original=drumEvents;
function manual(name){return drums[kind()+' '+name].events.filter(e=>e[0]<4).map(([time,pitch,velocity])=>pitch===49?[time,42,100]:[time,pitch,velocity])}
drumEvents=function(bar){if(previewing)return original(bar);if(phase==='ending'&&sequence.length){const current=sequence[0];return typeof current==='number'?bluesScore[current].drums.map(e=>e.slice()):manual(current)}if(phase==='fill')return manual(phaseFill);if(!auto.checked)return original({...bar,d:kind()+' Groove',offset:0});return original(bar)};
window.liveDrummerBass=function(bar,normal){if(phase!=='ending'||!sequence.length)return normal;const current=sequence[0];if(typeof current==='number')return bluesScore[current].bass.map(([p,n,d])=>[p,n+root(0)-root(bar.c),d]);return [[0,root(0)-root(bar.c),.8]]};
window.liveDrummerBassDuration=(p,length)=>phase==='ending'&&typeof sequence[0]==='number'?length:Math.min(length,4-p);
let phaseFill='';
window.liveDrummerBoundary=function(at,beatMs){
 if(previewing||introing)return false;
 if(phase==='fill')phase=null;
 else if(phase==='ending'&&sequence.length)sequence.shift();
 if(!phase&&queued){const chosen=queued;queued=null;committed={at,bar:index+1,key:chosen};setTimeout(()=>{if(committed?.at===at){committed=null;render()}},Math.max(0,at-performance.now()));if(chosen==='fill1'||chosen==='fill2'){phase='fill';phaseFill=chosen==='fill1'?'Fill 1':'Fill 2'}else{phase='ending';endingKind=chosen;sequence=chosen==='hit'?[]:chosen==='short'?['Fill 2']:[0,1,2,3,4,5]}}
 if(phase==='ending'&&!sequence.length){phase='tail';if(endingKind!=='blues'){note(9,36,110,at,90);note(9,49,115,at,90);if(!$('bm').checked&&!$('metronome').checked)note(0,root(0),92,at,Math.min(beatMs*1.5,1000));flush()}playing=false;clearInterval(timer);timer=null;$('play').textContent='▶ Play';$('play').classList.remove('running');render();const wait=Math.max(0,at-performance.now())+2500;tail=setTimeout(()=>{tail=null;if(window.isStudioRecording?.())window.finishLiveEnding?.();else stop()},wait);return true}
 render();return false;
};
window.liveDrummerStopped=()=>{if(tail)clearTimeout(tail);tail=null;queued=null;phase=null;sequence=[];committed=null;endingKind=null;render()};
window.liveDrummerTailActive=()=>phase==='tail';
render();
})();
