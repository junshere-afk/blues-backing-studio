const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('app.js','utf8'),from=src.indexOf("window.addEventListener('keydown',e=>{if(window.handleStudioShortcut?.(e))return;if($('rollDialog').open"),end=src.indexOf("},true);",from)+8;
assert(from>=0&&end>from);let handler,events=[],recording=false,editing=false;
const controls={rollDialog:{open:false}},ctx={window:{addEventListener:(_,fn)=>handler=fn,handleRecordingShortcut:()=>false,isStudioRecording:()=>recording,releaseRecordingControl:()=>events.push('release')},$:id=>controls[id]||{},editing,playing:false,starting:false,stop:()=>events.push('stop'),start:()=>events.push('start'),highlight(){},persist(){},history(){}};
vm.runInNewContext(src.slice(from,end),ctx);
const event=(target,code='Backspace')=>({code,key:code,repeat:false,target:{matches:()=>target},preventDefault(){events.push('prevent')}});
handler(event(false));assert.deepEqual(events,['prevent','release','stop','start']);events=[];handler(event(true));assert.deepEqual(events,[]);recording=true;handler(event(false));assert.deepEqual(events,[]);recording=false;controls.rollDialog.open=true;handler(event(false));assert.deepEqual(events,[]);
console.log('Backspace restart, input, recording and piano-roll guards passed');
