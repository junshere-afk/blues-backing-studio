/* Bar editing operates on the existing bar, bass and drum model. */
(()=>{
  const count=$('customCount'),tools=$('customBarTools');let clipboard=[];
  const normalLengthChange=$('length').onchange,normalStyleChange=$('style').onchange,originalDraw=draw,originalReset=$('reset').onclick;
  function update(){const custom=$('length').value==='custom';count.hidden=!custom;tools.hidden=!custom||!editing;count.value=String(bars.length);$('customPaste').disabled=!clipboard.length}
  draw=function(){originalDraw();update()};
  function unpack(){return bars.map(b=>({bar:copy(b),local:isLocal(b.b)&&basses[b.b]?copy(basses[b.b]):null}))}
  function apply(items,selection){for(const n of Object.keys(basses))if(isLocal(n))delete basses[n];bars=items.map((item,i)=>{const b=copy(item.bar);if(item.local){b.b=localName(i);basses[b.b]=copy(item.local)}return b});sel=Math.min(bars.length-1,Math.max(0,selection));anchor=sel;range=[sel,sel];drumSel=null;$('barEdit').style.display='none';$('length').value='custom';changed()}
  function locked(){if(window.isStudioRecording?.()){alert('녹음 중에는 마디를 변경할 수 없습니다.');return true}return false}
  function begin(){if(locked())return false;stop();return true}
  function selected(){return $('loop').checked?[Math.max(0,range[0]),Math.min(bars.length-1,range[1])]:[Math.min(sel,bars.length-1),Math.min(sel,bars.length-1)]}
  function blank(){return {bar:{c:0,b:basePattern(),d:kind()+' Groove',crash:false,offset:0},local:null}}
  function resize(n){if(!Number.isInteger(n)||n<1||n>128){count.value=String(bars.length);return}if(!begin())return;const items=unpack();while(items.length<n)items.push(blank());items.length=n;apply(items,Math.min(sel,n-1))}
  $('length').onchange=function(e){if($('length').value==='custom'){update();persist();return}if(locked()){$('length').value='custom';update();return}normalLengthChange.call(this,e);update()};
  $('style').onchange=function(e){if($('length').value!=='custom')return normalStyleChange.call(this,e);if(locked())return;stop();syncIntro();library();changed()};
  $('reset').onclick=function(e){if($('length').value!=='custom')return originalReset.call(this,e);resize(bars.length)};
  count.onchange=()=>resize(Number(count.value));
  $('customAdd').onclick=()=>{if(bars.length>=128||!begin())return;const items=unpack();items.push(blank());apply(items,items.length-1)};
  $('customInsert').onclick=()=>{if(bars.length>=128||!begin())return;const items=unpack(),[i]=selected();items.splice(i,0,blank());apply(items,i)};
  $('customDelete').onclick=()=>{if(bars.length<=1||!begin())return;const items=unpack(),i=Math.min(sel,items.length-1);items.splice(i,1);apply(items,Math.min(i,items.length-1))};
  $('customDuplicate').onclick=()=>{if(bars.length>=128||!begin())return;const items=unpack(),i=Math.min(sel,items.length-1);items.splice(i+1,0,copy(items[i]));apply(items,i+1)};
  $('customCopy').onclick=()=>{const items=unpack(),[a,b]=selected();clipboard=copy(items.slice(a,b+1));update()};
  $('customPaste').onclick=()=>{if(!clipboard.length||!begin())return;const items=unpack(),[,b]=selected();if(items.length+clipboard.length>128){alert('최대 128마디까지 추가할 수 있습니다.');return}items.splice(b+1,0,...copy(clipboard));apply(items,b+1)};
  $('editToggle').addEventListener('click',update);update();
})();
