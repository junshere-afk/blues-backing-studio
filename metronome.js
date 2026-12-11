/* A playback-only view of the existing rhythm; source patterns stay intact. */
(()=>{
  const control=document.getElementById('metronome');
  try{control.checked=localStorage.getItem('blues-metronome-v1')==='1'}catch{}
  control.addEventListener('change',()=>{try{localStorage.setItem('blues-metronome-v1',control.checked?'1':'0')}catch{}});
  const originalDrumEvents=drumEvents,originalNote=note,originalTick=tick;
  drumEvents=function(bar){
    if(!control.checked||previewing)return originalDrumEvents(bar);
    const groove=builtin[kind()+' Groove'];
    return groove.events.map(([time,pitch,velocity])=>pitch===49?[time,42,100]:[time,pitch,velocity]);
  };
  note=function(channel,...args){if(control.checked&&!previewing&&channel===0)return;return originalNote(channel,...args)};
  tick=function(){if(control.checked&&!previewing)introing=false;return originalTick()};
  const capture=window.BackingStudio.capture,restore=window.BackingStudio.restore;
  window.BackingStudio.capture=function(){const state=capture();state.checks.metronome=control.checked;return state};
  window.BackingStudio.restore=function(state){control.checked=state.checks?.metronome===true;return restore(state)};
})();
