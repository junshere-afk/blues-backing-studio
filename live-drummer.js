/* Playback-only overrides; never mutates a song's drum events. */
(()=>{
'use strict';
const auto=$('liveAuto'),fill=$('liveFill'),outro=$('liveOutro'),choice=$('outroSelect'),display=$('liveStatus');
let pendingFill=false,pendingOutro=false,activeOutro=null,outroOffset=0,tail=null;
try{auto.checked=localStorage.getItem('blues-live-auto-fill')!=='false'}catch{}
auto.onchange=()=>{try{localStorage.setItem('blues-live-auto-fill',String(auto.checked))}catch{}};
function render(){fill.classList.toggle('queued',pendingFill);fill.setAttribute('aria-pressed',String(pendingFill));outro.classList.toggle('queued',pendingOutro);outro.setAttribute('aria-pressed',String(pendingOutro));window.liveRenderVisual?.();display.textContent=activeOutro?'Outro 재생 · '+(outroOffset+1)+' / '+activeOutro.bars.length:pendingOutro?'Outro 예약 · '+(window.getOutroById?.(choice.value)?.startBar||11)+'마디':pendingFill?'Fill 예약':''}
window.liveRenderVisual=()=>{const timeline=$('timeline'),item=activeOutro||(pendingOutro?window.getOutroById?.(choice.value):null);if(!timeline?.querySelectorAll)return;for(const node of [...timeline.querySelectorAll('.outro-extra')])node.remove();for(const node of timeline.children)node.classList.remove('outro-range');if(!item)return;const from=item.startBar-1,to=from+item.bars.length;for(let i=from;i<to;i++){let box=timeline.children[i];if(!box){box=document.createElement('div');box.className='bar outro-extra';box.innerHTML='<div class="bassblock"><small></small><div class="chord">Outro</div><div class="beats"><i></i><i></i><i></i><i></i></div></div><div class="drumblock">Outro</div>';box.querySelector('small').textContent=i+1;timeline.append(box)}box.classList.add('outro-range')}};choice.addEventListener?.('change',()=>render());
function requestFill(){if(!playing||previewing||activeOutro)return;pendingFill=!pendingFill;render()}
function requestOutro(){if(!playing||previewing||activeOutro)return;if(bars.length!==12){display.textContent='Outro는 12마디 반주에서 사용할 수 있습니다.';return}pendingOutro=!pendingOutro;render()}
fill.onclick=requestFill;outro.onclick=requestOutro;
document.addEventListener('keydown',e=>{if(e.repeat||e.isComposing||e.keyCode===229||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||$('rollDialog').open||$('drumDialog')?.open||e.target?.matches?.('input,textarea,select,[contenteditable]')||e.target?.closest?.('[contenteditable]:not([contenteditable=false])'))return;if(e.code==='KeyF'){e.preventDefault();requestFill()}else if(e.code==='KeyV'){e.preventDefault();requestOutro()}},true);
const original=drumEvents;let playingFill=false;
drumEvents=function(bar){if(previewing)return original(bar);if(activeOutro)return activeOutro.bars[outroOffset].events.map(e=>e.slice());if(playingFill){const pattern=drums[kind()+' Fill 1'];return pattern.events.filter(e=>e[0]<4).map(e=>e.slice())}if(!auto.checked)return original({...bar,d:kind()+' Groove',offset:0});return original(bar)};
window.liveDrummerBoundary=function(at,beatMs){
 if(previewing||introing)return false;
 playingFill=false;
 if(activeOutro&&outroOffset>=activeOutro.bars.length){playing=false;clearInterval(timer);timer=null;$('play').textContent='▶ Play';$('play').classList.remove('running');display.textContent='Outro · 잔향';tail=setTimeout(()=>{tail=null;if(window.isStudioRecording?.())window.finishLiveEnding?.();else stop()},Math.max(0,at-performance.now())+2500);return true}
 if(pendingOutro){const item=window.getOutroById?.(choice.value);if(item&&index===item.startBar-1){activeOutro=item;outroOffset=0;pendingOutro=false;pendingFill=false}}
 if(!activeOutro&&pendingFill){playingFill=true;pendingFill=false}
 render();return false;
};
window.liveAdvanceBar=function(){if(!activeOutro)return false;outroOffset++;index=activeOutro.startBar-1+outroOffset;return true};
window.liveDrummerBass=(bar,normal)=>{if(!activeOutro)return normal;const data=activeOutro.bars[outroOffset]?.bass;if(Array.isArray(data))return data.map(([p,n,d,v])=>v===undefined?[p,n+root(0)-root(bar.c),d]:[p,n+root(0)-root(bar.c),d,v]);return index>=bars.length?[]:normal};
window.liveDrummerBassDuration=(p,length)=>Math.min(length,4-p);
window.liveDrummerStopped=()=>{if(tail)clearTimeout(tail);tail=null;pendingFill=false;pendingOutro=false;playingFill=false;activeOutro=null;outroOffset=0;render()};
window.liveDrummerTailActive=()=>!!tail;
window.liveOutroInProgress=()=>!!activeOutro;
window.liveSwingGroove=bar=>!activeOutro&&!playingFill&&($('metronome').checked||!auto.checked||bar.d==='Straight Groove');
render();
})();
