(()=>{
'use strict';
const KEY='blues-outros-v1',CHOICE='blues-outro-selected-v1',select=document.getElementById('outroSelect');
let custom=[];try{const saved=JSON.parse(localStorage.getItem(KEY)||'[]');if(Array.isArray(saved))custom=saved.filter(valid)}catch{}
function valid(item){return !!item&&typeof item.id==='string'&&item.id.length>0&&typeof item.name==='string'&&item.name.trim().length>0&&Number.isInteger(item.startBar)&&item.startBar>=1&&item.startBar<=12&&Array.isArray(item.bars)&&item.bars.length>0&&item.bars.length<=128&&item.bars.every(bar=>Array.isArray(bar.events)&&bar.events.every(e=>Array.isArray(e)&&e.length===3&&Number.isFinite(e[0])&&e[0]>=0&&e[0]<4&&Number.isInteger(e[1])&&e[1]>=0&&e[1]<=127&&Number.isInteger(e[2])&&e[2]>=1&&e[2]<=127)&&(bar.bass===undefined||Array.isArray(bar.bass)&&bar.bass.every(n=>Array.isArray(n)&&n.length>=2&&n.length<=4&&Number.isFinite(n[0])&&n[0]>=0&&n[0]<4&&Number.isFinite(n[1])&&n[1]>=-48&&n[1]<=48&&(n.length<3||Number.isFinite(n[2])&&n[2]>.0&&n[2]<=4)&&(n.length<4||Number.isInteger(n[3])&&n[3]>=1&&n[3]<=127))))}
function refresh(){const previous=select.value||localStorage.getItem(CHOICE)||'';select.replaceChildren(...[...window.BUILTIN_OUTROS,...custom].map(item=>new Option(item.name,item.id)));select.value=[...window.BUILTIN_OUTROS,...custom].some(item=>item.id===previous)?previous:window.BUILTIN_OUTROS[0].id}
window.getOutroById=id=>[...window.BUILTIN_OUTROS,...custom].find(item=>item.id===id)||null;
window.saveCustomOutro=item=>{if(!valid(item)||window.BUILTIN_OUTROS.some(x=>x.id===item.id))throw Error('올바르지 않은 아우트로입니다.');const next=[...custom.filter(x=>x.id!==item.id),JSON.parse(JSON.stringify(item))];localStorage.setItem(KEY,JSON.stringify(next));custom=next;select.value=item.id;localStorage.setItem(CHOICE,item.id);refresh()};
window.deleteCustomOutro=id=>{const next=custom.filter(x=>x.id!==id);localStorage.setItem(KEY,JSON.stringify(next));custom=next;select.value='';localStorage.removeItem(CHOICE);refresh()};
select.onchange=()=>{try{localStorage.setItem(CHOICE,select.value)}catch{}};
refresh();
})();
