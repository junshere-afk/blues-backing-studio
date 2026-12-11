(()=>{
 const KEY='blues-bass-articulation-v1',defaults={tone:5,short:96,long:96,release:16},limits={tone:[0,100],short:[10,100],long:[10,100],release:[0,300]};let settings={...defaults};
 function apply(next,save=false){for(const k of Object.keys(defaults)){const n=Number(next?.[k]);settings[k]=Number.isFinite(n)&&n>=limits[k][0]&&n<=limits[k][1]?n:defaults[k];const el=document.getElementById('bass-'+k);el.value=settings[k];document.getElementById('bass-'+k+'-value').textContent=settings[k]+(k==='release'?'ms':'%')}window.internalAudio.setArticulation(settings);if(save)try{localStorage.setItem(KEY,JSON.stringify(settings))}catch{}}
 try{const saved=JSON.parse(localStorage.getItem(KEY)||'{}');apply({...defaults,...saved})}catch{apply(defaults)}
 for(const k of Object.keys(defaults))document.getElementById('bass-'+k).addEventListener('input',e=>apply({...settings,[k]:Number(e.target.value)},true));
 const original=note;note=function(ch,n,v,t,d){if(ch===0){const beat=60000/Math.max(40,Math.min(220,+$('bpm').value||80));d*=((d+0.001>=beat)?settings.long:settings.short)/100}return original(ch,n,v,t,d)};
 const capture=window.BackingStudio.capture,restore=window.BackingStudio.restore;
 window.BackingStudio.capture=function(){const s=capture();s.articulation={...settings};return s};window.BackingStudio.restore=function(s){const result=restore(s);if(s.articulation)apply(s.articulation,true);return result};
 window.BassArticulation={get:()=>({...settings}),apply};
})();
