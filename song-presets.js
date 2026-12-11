/* Song presets are independent of device settings and recorded audio. */
(()=>{
const VERSION=1,KEY='blues-song-presets-v1',LIMIT=4*1024*1024,$id=id=>document.getElementById(id),clone=x=>JSON.parse(JSON.stringify(x));
const id=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
let library=[],selected='';
const message=s=>$id('presetStatus').textContent=s;
const num=(n,min,max)=>typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max;
const text=(s,max=120)=>typeof s==='string'&&s.length<=max;
function validate(p){
 if(!p||typeof p!=='object'||!text(p.id)||!p.id||!text(p.name)||!p.name.trim()||!text(p.artist||'')||!p.state||typeof p.state!=='object')throw Error('프리셋 정보가 올바르지 않습니다.');
 const s=p.state,v=s.values,c=s.checks;if(!v||!c||!['slow','shuffle','straight'].includes(v.style)||!Number.isInteger(v.key)||!num(v.key,0,11)||!num(v.bpm,40,220)||!['8','12','16','custom'].includes(v.length))throw Error('Key, BPM 또는 리듬이 올바르지 않습니다.');
 if(!Array.isArray(s.bars)||s.bars.length<1||s.bars.length>128||(v.length!=='custom'&&Number(v.length)!==s.bars.length))throw Error('마디 수가 올바르지 않습니다.');
 if(!s.basses||typeof s.basses!=='object'||Array.isArray(s.basses)||!s.drums||typeof s.drums!=='object'||Array.isArray(s.drums))throw Error('패턴 데이터가 없습니다.');
 for(const [name,notes] of Object.entries(s.basses)){if(!text(name)||!name||['__proto__','constructor','prototype'].includes(name)||!Array.isArray(notes)||notes.length>512||notes.some(n=>!Array.isArray(n)||(n.length!==2&&n.length!==3)||!num(n[0],0,3.999999)||!num(n[1],-48,48)||(n.length===3&&!num(n[2],.001,4))))throw Error('베이스 음표 데이터가 올바르지 않습니다.');}
 for(const [name,d] of Object.entries(s.drums)){if(!text(name)||!name||['__proto__','constructor','prototype'].includes(name)||!d||!Number.isInteger(d.length)||!num(d.length,1,128)||!Array.isArray(d.events)||d.events.length>10000||d.events.some(n=>!Array.isArray(n)||n.length!==3||!num(n[0],0,d.length*4-0.000001)||!Number.isInteger(n[1])||!num(n[1],0,127)||!Number.isInteger(n[2])||!num(n[2],1,127)))throw Error('드럼 패턴 데이터가 올바르지 않습니다.');}
 for(const b of s.bars)if(!b||!Number.isInteger(b.c)||!num(b.c,0,11)||!text(b.b)||!Object.hasOwn(s.basses,b.b)||!text(b.d)||!Object.hasOwn(s.drums,b.d)||typeof b.crash!=='boolean'||!Number.isInteger(b.offset)||!num(b.offset,0,127))throw Error('마디 또는 연결된 패턴이 올바르지 않습니다.');
 if(!Array.isArray(s.range)||s.range.length!==2||!s.range.every(n=>Number.isInteger(n)&&num(n,0,s.bars.length-1))||s.range[0]>s.range[1])throw Error('반복 구간이 올바르지 않습니다.');
 for(const k of ['quick','intro','loop','ending','metronome'])if(typeof c[k]!=='boolean')throw Error('반복 또는 Intro 설정이 올바르지 않습니다.');
 for(const k of ['bm','dm'])if(c[k]!==undefined&&typeof c[k]!=='boolean')throw Error('음소거 설정이 올바르지 않습니다.');
 for(const [k,max] of [['bass',100],['drum',100],['internalDrumVolume',300]])if(v[k]!==undefined&&!num(v[k],0,max))throw Error('반주 음량이 올바르지 않습니다.');
 if(v.internalKit!==undefined&&![0,8,16,32,40].includes(v.internalKit))throw Error('드럼 키트가 올바르지 않습니다.');
 if(s.articulation!==undefined){const a=s.articulation;if(!a||!num(a.tone,0,100)||!num(a.short,10,100)||!num(a.long,10,100)||!num(a.release,0,300))throw Error('베이스 설정이 올바르지 않습니다.')}
 return clone(p);
}
function decode(data){if(!data||data.schema!=='blues-backing-studio' ||data.version!==VERSION||!['preset','library'].includes(data.type))throw Error('지원하지 않는 JSON 형식 또는 버전입니다.');const items=data.type==='preset'?[data.preset]:data.presets;if(!Array.isArray(items)||items.length>1000)throw Error('프리셋 목록이 올바르지 않습니다.');const out=items.map(validate);if(new Set(out.map(p=>p.id)).size!==out.length)throw Error('프리셋 ID가 중복됩니다.');return{type:data.type,items:out}}
function store(next){localStorage.setItem(KEY,JSON.stringify(next));library=next;render()}
function render(){const select=$id('presetSelect');select.replaceChildren(new Option('프리셋 선택',''),...library.map(p=>new Option(p.name+(p.artist?' · '+p.artist:''),p.id)));select.value=library.some(p=>p.id===selected)?selected:'';for(const k of ['presetLoad','presetRename','presetClone','presetOverwrite','presetDelete','presetExport'])$id(k).disabled=!select.value;const style=$id('style'),value=style.value,base=document.createElement('optgroup'),user=document.createElement('optgroup');base.label='기본 반주';user.label='사용자 프리셋';for(const [name,val] of [['Slow Blues','slow'],['Medium Shuffle','shuffle'],['Straight 8 Beat','straight']])base.append(new Option(name,val));for(const p of library)user.append(new Option(p.name+(p.artist?' · '+p.artist:''),'preset:'+p.id));style.replaceChildren(base,user);style.value=['slow','shuffle','straight'].includes(value)?value:'shuffle'}
function current(){const raw=window.BackingStudio.capture(),v=raw.values,c=raw.checks;return {bars:raw.bars,basses:raw.basses,drums:raw.drums,range:raw.range,articulation:raw.articulation,values:{style:v.style,length:v.length,key:Number(v.key),bpm:Number(v.bpm),bass:Number(v.bass),drum:Number(v.drum),internalDrumVolume:Number(v.internalDrumVolume),internalKit:Number(v.internalKit)},checks:{quick:!!c.quick,intro:!!c.intro,loop:!!c.loop,ending:!!c.ending,metronome:!!c.metronome,bm:!!c.bm,dm:!!c.dm}}}
function choose(){return library.find(p=>p.id===selected)}
function namePrompt(defaultName){const n=prompt('프리셋 이름',defaultName||'');if(n===null)return null;if(!n.trim()||!text(n.trim()))throw Error('이름을 1~120자로 입력하세요.');return n.trim()}
function artistPrompt(value){const a=prompt('아티스트 (선택)',value||'');if(a===null)return null;if(!text(a.trim()))throw Error('아티스트는 120자 이하여야 합니다.');return a.trim()}
function wrap(fn){return async()=>{try{await fn()}catch(e){message(e.message||'프리셋 처리 실패')}}}
function download(name,data){const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
try{const saved=JSON.parse(localStorage.getItem(KEY)||'[]');if(!Array.isArray(saved))throw Error();library=saved.map(validate)}catch{library=[];message('저장된 프리셋을 읽지 못했습니다. 기존 데이터는 보존됩니다.');$id('presetSave').disabled=true;$id('presetImport').disabled=true}
$id('presetSelect').onchange=e=>{selected=e.target.value;render();if(selected)$id('presetLoad').click()};
$id('presetSave').onclick=wrap(()=>{const name=namePrompt();if(name===null)return;const artist=artistPrompt();if(artist===null)return;const p=validate({id:id(),name,artist,state:current()});store([...library,p]);selected=p.id;render();message('프리셋 저장 완료')});
$id('presetLoad').onclick=wrap(()=>{if(window.isStudioRecording?.())throw Error('녹음 중에는 불러올 수 없습니다.');const p=validate(choose());const state=clone(p.state);state.values.key=String(state.values.key);state.values.bpm=String(state.values.bpm);state.basses={...copy(defaults),...state.basses};state.drums={...copy(builtin),...state.drums};window.BackingStudio.restore(state);sel=0;anchor=state.range[0];range=clone(state.range);undoStack=[];redoStack=[];lastState=snapshot();persist();message('프리셋을 불러왔습니다.')});
$id('presetRename').onclick=wrap(()=>{const p=choose(),name=namePrompt(p.name);if(name===null)return;const artist=artistPrompt(p.artist);if(artist===null)return;store(library.map(x=>x.id===p.id?{...x,name,artist}:x));message('이름 변경 완료')});
$id('presetClone').onclick=wrap(()=>{const p=validate({...clone(choose()),id:id(),name:choose().name+' 복사'});store([...library,p]);selected=p.id;render();message('복제 완료')});
$id('presetOverwrite').onclick=wrap(()=>{const old=choose();if(!confirm(old.name+' 프리셋을 현재 반주로 덮어쓸까요?'))return;const p=validate({...old,state:current()});store(library.map(x=>x.id===p.id?p:x));message('덮어쓰기 완료')});
$id('presetDelete').onclick=wrap(()=>{const p=choose();if(!confirm(p.name+' 프리셋을 삭제할까요?'))return;store(library.filter(x=>x.id!==p.id));selected='';render();message('삭제 완료')});
$id('presetExport').onclick=wrap(()=>download('blues-preset.json',{schema:'blues-backing-studio',version:VERSION,type:'preset',preset:validate(choose())}));
$id('presetBackup').onclick=wrap(()=>download('blues-presets-backup.json',{schema:'blues-backing-studio',version:VERSION,type:'library',presets:library.map(validate)}));
$id('presetImport').onclick=()=>$id('presetFile').click();
$id('presetFile').onchange=wrap(async()=>{const f=$id('presetFile').files[0];if(!f)return;try{if(f.size>LIMIT)throw Error('파일 크기는 4MB 이하여야 합니다.');const result=decode(JSON.parse(await f.text()));if(result.type==='library'){if(!confirm('검증된 백업으로 프리셋 라이브러리를 교체할까요?'))return;store(result.items);selected='';render();message('백업 복원 완료')}else{if(window.isStudioRecording?.())throw Error('녹음 중에는 불러올 수 없습니다.');const p={...result.items[0],id:id()};store([...library,p]);selected=p.id;render();await $id('presetLoad').onclick()}}finally{$id('presetFile').value=''}});
const oldStyleChange=$id('style').onchange;$id('style').onchange=function(e){if(this.value.startsWith('preset:')){selected=this.value.slice(7);render();$id('presetLoad').click();return}oldStyleChange.call(this,e);undoStack=[];redoStack=[];lastState=snapshot()};
window.BluesPresetSchema={validate,decode};render();
})();
