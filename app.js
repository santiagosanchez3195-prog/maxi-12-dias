const canvas=document.getElementById("scene");
const ctx=canvas.getContext("2d");
const statusEl=document.getElementById("status");
const playBtn=document.getElementById("play");
const recordBtn=document.getElementById("record");
const stopBtn=document.getElementById("stop");
let startedAt=0, raf=0, recorder=null, chunks=[], audioCtx=null, musicOsc=null, recording=false;
const W=720,H=1280;
const scenes=[
 {at:0,duration:6,caption:"Una noche cualquiera...",line:"Maxi estaba en su habitación, jugando como si el mundo exterior no existiera."},
 {at:6,duration:7,caption:"Su setup: impecable. Su cuarto: otra historia.",line:"La computadora y la Play estaban perfectas. El resto de la habitación... necesitaba ayuda urgente."},
 {at:13,duration:7,caption:"Nuevo mensaje: Cena navideña 🎄",line:"De pronto, su teléfono vibró. Había un mensaje en el grupo de amigos."},
 {at:20,duration:8,caption:"ROMINA TAMBIÉN VA A ESTAR",line:"Dentro de doce días tendremos nuestra cena navideña. Y sí, también estará Romina."},
 {at:28,duration:7,caption:"¿¡ROMINA!? ¡La de tercer grado!",line:"Maxi se quedó congelado. ¿Romina? ¡La chica que le gustaba desde tercer grado!"},
 {at:35,duration:7,caption:"12 días. Un cambio a la vez.",line:"No necesitaba convertirse en otra persona. Solo empezar a cuidarse y organizar su vida."}
];
const total=42;
function rr(x,y,w,h,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
function text(t,x,y,size,color="#fff",align="center"){ctx.fillStyle=color;ctx.font="800 "+size+"px system-ui,Arial";ctx.textAlign=align;ctx.fillText(t,x,y)}
function drawMaxi(t){
 const bob=Math.sin(t*4)*5;
 // body
 ctx.save();ctx.translate(0,bob);
 rr(245,690,230,280,75,"#6d5bd0");
 // neck and face
 rr(325,600,70,90,24,"#d99b72");
 ctx.fillStyle="#e9b28b";ctx.beginPath();ctx.ellipse(360,510,142,165,0,0,Math.PI*2);ctx.fill();
 // hair
 ctx.fillStyle="#35251f";ctx.beginPath();ctx.arc(360,450,145,Math.PI,Math.PI*2);ctx.lineTo(490,500);ctx.quadraticCurveTo(450,440,420,435);ctx.quadraticCurveTo(370,390,310,445);ctx.quadraticCurveTo(270,460,230,510);ctx.closePath();ctx.fill();
 // ears
 ctx.fillStyle="#d99b72";ctx.beginPath();ctx.ellipse(218,520,22,36,0,0,7);ctx.ellipse(502,520,22,36,0,0,7);ctx.fill();
 // face details
 ctx.fillStyle="#30211e";ctx.beginPath();ctx.ellipse(310,515,12,17,0,0,7);ctx.ellipse(410,515,12,17,0,0,7);ctx.fill();
 ctx.strokeStyle="#754333";ctx.lineWidth=7;ctx.beginPath();ctx.arc(360,570,34,.15,Math.PI-.15);ctx.stroke();
 // freckles/acne subtle
 ctx.fillStyle="#b96e60";[[280,555],[300,575],[435,555],[420,585],[335,600]].forEach(([x,y])=>{ctx.beginPath();ctx.arc(x,y,5,0,7);ctx.fill()});
 // arms
 rr(190,730,75,210,34,"#e9b28b");rr(455,730,75,210,34,"#e9b28b");
 // legs
 rr(270,920,75,190,25,"#303b55");rr(375,920,75,190,25,"#303b55");
 rr(250,1080,110,55,20,"#252b38");rr(365,1080,110,55,20,"#252b38");
 ctx.restore();
}
function drawRoom(t){
 const grad=ctx.createLinearGradient(0,0,0,H);grad.addColorStop(0,"#253b5b");grad.addColorStop(1,"#111827");ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
 // wall/floor
 ctx.fillStyle="#34435b";ctx.fillRect(0,0,W,870);ctx.fillStyle="#1b2434";ctx.fillRect(0,870,W,410);
 // window
 rr(35,150,180,210,12,"#17243a");rr(48,164,154,180,7,"#93c5fd");
 // desk and pristine gaming setup
 rr(70,600,580,45,12,"#704b37");rr(115,390,250,195,15,"#111827");rr(128,403,224,165,8,"#60a5fa");
 // monitor game image
 ctx.fillStyle="#162d4d";ctx.fillRect(135,410,210,150);text("GAME ON",240,485,25,"#a5f3fc");
 rr(405,430,95,145,12,"#111827");rr(420,445,65,115,8,"#7c3aed");text("PLAY",452,505,18);
 // keyboard mouse
 rr(175,605,185,18,7,"#9ca3af");ctx.fillStyle="#c4b5fd";ctx.beginPath();ctx.ellipse(410,610,24,14,0,0,7);ctx.fill();
 // mess on floor
 for(let i=0;i<9;i++){ctx.save();ctx.translate(70+i*70,950+(i%3)*65);ctx.rotate(i*.4);rr(-24,-18,48,36,6,["#64748b","#a16207","#475569"][i%3]);ctx.restore()}
 rr(500,850,150,95,15,"#6b7280");text("ROPA",575,905,19);
 // bed
 rr(35,740,245,130,18,"#475569");rr(35,720,245,65,18,"#94a3b8");
 drawMaxi(t);
 // phone notification
 if(t>13&&t<35){rr(455,170,230,245,25,"#f8fafc");text("MENSAJE",570,210,19,"#64748b");text("Cena navideña 🎄",570,258,19,"#111827");text("En 12 días...",570,295,18,"#111827");text("También va",570,335,18,"#111827");text("ROMINA ❤️",570,372,24,"#db2777")}
}
function draw(t){
 drawRoom(t);
 // subtle cinematic overlay
 ctx.fillStyle="#05081655";ctx.fillRect(0,0,W,H);
 const scene=scenes.slice().reverse().find(s=>t>=s.at)||scenes[0];
 rr(35,1130,650,105,20,"#070b16dd");
 text(scene.caption,360,1195,27,"#fff");
 if(t>19&&t<35){ctx.strokeStyle="#fbbf24";ctx.lineWidth=8;ctx.beginPath();ctx.arc(360,510,175,0,Math.PI*2);ctx.stroke()}
}
function tick(now){
 if(!startedAt)startedAt=now;
 const t=Math.min((now-startedAt)/1000,total);
 draw(t);
 if(t<total){raf=requestAnimationFrame(tick)}else{finishPlayback()}
}
function speakEpisode(){
 if(!("speechSynthesis" in window))return;
 speechSynthesis.cancel();
 scenes.forEach(s=>{const u=new SpeechSynthesisUtterance(s.line);u.lang="es-AR";u.rate=1.02;u.pitch=1.02;u.volume=1;u.onstart=()=>{statusEl.textContent="Narrando: "+s.caption};setTimeout(()=>speechSynthesis.speak(u),s.at*1000)});
}
function startMusic(){
 try{audioCtx=audioCtx||new(window.AudioContext||window.webkitAudioContext)();audioCtx.resume();musicOsc=audioCtx.createOscillator();const gain=audioCtx.createGain();musicOsc.type="sine";musicOsc.frequency.value=110;gain.gain.value=.025;musicOsc.connect(gain);gain.connect(audioCtx.destination);musicOsc.start()}catch(e){}
}
function stopMusic(){try{musicOsc?.stop();musicOsc=null}catch(e){}}
function startPlayback(){cancelAnimationFrame(raf);startedAt=0;statusEl.textContent="Reproduciendo episodio...";startMusic();speakEpisode();raf=requestAnimationFrame(tick)}
function finishPlayback(){stopMusic();if(!recording)statusEl.textContent="Episodio terminado. ¿A o B?";playBtn.disabled=false}
playBtn.addEventListener("click",()=>{playBtn.disabled=true;startPlayback()});
function beginRecording(){
 const stream=canvas.captureStream(30);
 const audioDestination=audioCtx.createMediaStreamDestination();
 const osc=audioCtx.createOscillator(), gain=audioCtx.createGain();osc.frequency.value=110;gain.gain.value=.025;osc.connect(gain);gain.connect(audioDestination);gain.connect(audioCtx.destination);osc.start();
 audioDestination.stream.getAudioTracks().forEach(track=>stream.addTrack(track));
 chunks=[];recorder=new MediaRecorder(stream,{mimeType:MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")?"video/webm;codecs=vp9,opus":"video/webm"});
 recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
 recorder.onstop=()=>{osc.stop();const blob=new Blob(chunks,{type:"video/webm"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="maxi-dia-1-cartoon.webm";a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);statusEl.textContent="Video guardado. Ya puedes editarlo o publicarlo.";};
 recorder.start();recording=true;recordBtn.disabled=true;stopBtn.disabled=false;playBtn.disabled=true;startPlayback();
}
recordBtn.addEventListener("click",()=>{if(!window.MediaRecorder||!canvas.captureStream){statusEl.textContent="Tu navegador no admite grabación de canvas.";return}startMusic();beginRecording()});
stopBtn.addEventListener("click",()=>{if(recorder&&recorder.state!=="inactive")recorder.stop();recording=false;cancelAnimationFrame(raf);speechSynthesis?.cancel();stopMusic();recordBtn.disabled=false;stopBtn.disabled=true;playBtn.disabled=false});
draw(0);