'use strict';
const PinballBGM=(()=>{
 const tracks={A:['REACTOR DRIVE','A-reactor-drive.mp3'],B:['NEON CIRCUIT','B-neon-circuit.mp3'],C:['COOLING SYSTEM','C-cooling-system.mp3'],off:['BGM OFF',null]};
 const read=(k,d)=>{try{return localStorage.getItem(k)??d}catch(e){return d}};
 const save=(k,v)=>{try{localStorage.setItem(k,String(v))}catch(e){}};
 let track=read('cyber-pinball-bgm-track','A');if(!Object.hasOwn(tracks,track))track='A';
 let vol=Number(read('cyber-pinball-bgm-volume','50'));if(!Number.isFinite(vol))vol=50;vol=Math.min(100,Math.max(0,vol));
 let ac=null,gain=null,source=null,sourceTrack=null,offset=0,started=0,wanted=false,serial=0,pending=null,error=false;
 const loaded=new Map();
 function notify(){if(api.onchange)api.onchange()}
 function level(){return .45*vol/100}
 function ensure(){ac=PinballSound.context();if(!ac)return false;if(!gain){gain=ac.createGain();gain.gain.value=level();gain.connect(ac.destination)}return true}
 function stop(keep=false){serial++;pending=null;if(source){if(keep&&sourceTrack===track)offset=(offset+Math.max(0,ac.currentTime-started))%source.buffer.duration;try{source.stop();source.disconnect()}catch(e){}source=null;sourceTrack=null}if(!keep)offset=0}
 function load(k){if(!loaded.has(k)){const promise=fetch(tracks[k][1]).then(r=>{if(!r.ok)throw Error('BGM '+r.status);return r.arrayBuffer()}).then(bytes=>ac.decodeAudioData(bytes));loaded.set(k,promise);promise.catch(()=>{if(loaded.get(k)===promise)loaded.delete(k)})}return loaded.get(k)}
 function start(){wanted=true;if(document.hidden||track==='off'||vol===0)return;if(!ensure())return;if(source||pending===track)return;const k=track,n=++serial;pending=k;error=false;notify();load(k).then(buf=>{if(n!==serial||!wanted||document.hidden||track!==k||vol===0)return;pending=null;source=ac.createBufferSource();sourceTrack=k;source.buffer=buf;source.loop=true;source.connect(gain);offset%=buf.duration;started=ac.currentTime;source.start(0,offset);notify()}).catch(()=>{if(n===serial){pending=null;error=true;notify()}})}
 function pause(){wanted=false;stop(false)}
 function select(k){if(!Object.hasOwn(tracks,k))return;if(k!==track){stop();track=k;error=false;save('cyber-pinball-bgm-track',track)}start();notify()}
 function volume(v){vol=Math.max(0,Math.min(100,Number(v)||0));save('cyber-pinball-bgm-volume',vol);if(gain)gain.gain.setTargetAtTime(level(),ac.currentTime,.025);if(vol===0)stop(true);else if(wanted)start();notify()}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop(true);else if(wanted&&ac?.state==='running')start()});
 window.addEventListener('pagehide',()=>stop(true));
 window.addEventListener('pageshow',()=>{if(wanted&&ac?.state==='running')start()});
 const api={start,pause,select,volume,title:()=>tracks[track][0],onchange:null,debug:()=>({track,volume:vol,playing:!!source,pending,error,context:ac?.state,offset,loop:source?.loop,outputGain:gain?.gain.value})};return api;
})();
