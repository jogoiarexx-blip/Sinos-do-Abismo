// CP05 • Uma conexão por vaga. O anfitrião simula e distribui o mesmo quadro.
// Nenhum convite, resposta ou endereço ICE é gravado no save da campanha.
const Room=(()=>{
  "use strict";
  const P=SinosParty;
  const token=()=>Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");
  const resumeKey="sinos-abismo.vaga";
  const peers=()=>link?link.peers.filter(p=>p&&!p.gone):[];
  const current=p=>!!link && link.peers[p.slot]===p && !p.gone;
  const connected=p=>p.open && p.dc?.readyState==="open";
  const usable=()=>typeof window.RTCPeerConnection==="function";
  function loadSeat(){
    try{return JSON.parse(sessionStorage.getItem(resumeKey));}catch{return null;}
  }
  function rememberSeat(s) {
    // O segredo da vaga só viaja na resposta. A nova oferta nunca o inclui.
    const seat={id:s.id,index:s.index,proof:s.proof,mode:s.mode,kit:s.kits[s.index],
      loot:lootCount(),kills:save.duoKills};
    s.seat=seat;
    try{sessionStorage.setItem(resumeKey,JSON.stringify(seat));}catch{}
  }
  function resumeSeat(s,d) {
    const seat=s.seat||loadSeat();
    if(!seat || seat.id!==d.id || seat.index!==d.slot || seat.mode!==d.mode ||
       !P.token(seat.proof) || !validKit(seat.kit)) return null;
    const id=P.ticket(d.id,d.mode,d.slot);
    if(d.mode==="bridge")return save.duoKills===seat.kills+P.paid(save.receipts,id)?seat:null;
    const paid=save.receipts.includes(id);
    if(lootCount()!==seat.loot+Number(paid) || (save.pending&&!paid))return null;
    if(!duo.active && paid && !save.pending && save.extractedAt!==lootCount())return null;
    return seat;
  }
  function release(p) {
    p.open=false;
    clearTimeout(p.expiry);
    if(p.pc) p.pc.onconnectionstatechange=p.pc.ondatachannel=null;
    if(p.dc) p.dc.onclose=p.dc.onerror=p.dc.onopen=p.dc.onmessage=null;
    if(p.motion)p.motion.onmessage=null;
    p.motion?.close();
    p.dc?.close();
    p.pc?.close();
    p.pc=p.dc=p.motion=null;
  }
  function dispose() {
    if(!link)return;
    const s=link;
    link=null;
    clearInterval(s.watch);
    for(const p of s.peers)if(p)release(p);
    $("netStatus").hidden=true;
    $("room").close();
  }
  function panels() {
    for(const id of ["outbox","inbox","joinNotice","reconnectTools","waitingRoom"])$(id).hidden=true;
    $("out").value=$("incoming").value="";
    $("seatTime").textContent="";
    $("applyCode").disabled=false;
    $("copyCode").textContent="Copiar código";
    $("cancelRoom").textContent=duo.active?"Sair":"Fechar";
    $("room").scrollTop=0;
  }
  function show(){
    if(!$("room").open)$("room").showModal();
  }
  function reset(message="Escolha uma expedição para hospedar ou entre com um convite.") {
    dispose();
    panels();
    $("choices").hidden=false;
    selectTrip(activity);
    statusText(message);
    show();
  }
  function session(host) {
    if(!usable()) {
      statusText("WebRTC indisponível neste navegador. A campanha solo continua acessível.");
      return;
    }
    const s=link={id:token(),mode:activity,host,index:0,size:Number($("partySize").value),
      kits:[loadout()],peers:[],pending:null,started:false,paused:false,ice:$("stun").checked};
    $("choices").hidden=true;
    s.watch=setInterval(()=>{if(s===link)watch(s);},1000);
    return s;
  }
  function write(p,data,fast=false) {
    const dc=fast && p.motion?.readyState==="open"?p.motion:p.dc;
    if(dc?.readyState!=="open" || dc.bufferedAmount>=32768)return;
    try{dc.send(data);sample.bytes+=data.length;}catch{}
  }
  function send(packet,fast=false) {
    const encoded=JSON.stringify(packet);
    for(const p of peers())if(p.open)write(p,encoded,fast);
  }
  function tell(p,packet){write(p,JSON.stringify(packet));}
  function waiting(s) {
    if(!s.host || s.started)return;
    const n=1+peers().filter(connected).length;
    for(const p of peers())if(p.open)tell(p,["wait",n,s.size]);
    $("waitingRoom").hidden=false;
    $("waitingRoom").textContent=n+" de "+s.size+" presentes · A partida começa com o grupo completo.";
  }
  function updatePause(s) {
    if(!s.host || !s.started)return;
    const all=peers();
    const missing=all.find(p=>!connected(p)||!p.arrived);
    const slot=missing?.slot||0;
    duo.connected=!slot;
    duo.paused=!!slot;
    if(s.paused!==slot){
      s.paused=slot;
      if(slot)clear();
      send(["hold",slot]);
    }
    if(!slot)$("netStatus").hidden=true;
  }
  function openPacket(s,p){
    tell(p,["open",s.id,p.slot,s.kits,s.peers.map(a=>!!a?.gone)]);
  }
  function opened(s,p){
    if(!current(p))return;
    clearTimeout(p.expiry);
    p.open=true;
    p.last=performance.now();
    p.deadline=0;
    if(!s.host)return;
    s.pending=null;
    if(s.started){
      openPacket(s,p);
      updatePause(s);
      offerMissing(s);
      return;
    }
    const slot=peers().length+1;
    if(slot<s.size)return offer(s,slot);
    s.started=true;
    beginDuo(s);
    updatePause(s);
    for(const other of peers())openPacket(s,other);
  }
  function receiveStart(s,p,data) {
    const [,id,index,kits,gone]=data;
    if(s.host || p.arrived || s.id!==id || index!==s.index ||
       !Array.isArray(kits)||kits.length!==s.size||!kits.every(validKit) ||
       JSON.stringify(kits[index])!==JSON.stringify(s.kits[index]) ||
       !Array.isArray(gone)||gone.length!==s.size||gone.some(n=>n!==null&&typeof n!=="boolean") ||
       gone[0]||gone[index])return false;
    s.kits=kits;
    s.started=true;
    p.arrived=true;
    s.pending=null;
    s.until=0;
    if(!duo.active)beginDuo(s);
    else $("room").close();
    for(let i=1;i<gone.length;i++)if(gone[i])markGone(i);
    duo.connected=true;
    duo.paused=true;
    tell(p,["arrived"]);
    return true;
  }
  function markGone(i) {
    const a=duo.players[i];
    if(lockRun() && inPlay(a))a.zone="lost";
    a.gone=true;
    a.root.visible=false;
    a.hp=a.aid=a.fallen=a.turn=0;
  }
  function drop(s,p) {
    if(!current(p)||!s.host)return;
    release(p);
    p.gone=true;
    if(s.pending===p)s.pending=null;
    markGone(p.slot);
    send(["gone",p.slot]);
    if(!peers().length || (lockRun() && duo.finished && peers().every(q=>q.bye)))return leaveDuo("O grupo saiu. Os ganhos confirmados foram preservados.");
    updatePause(s);
    offerMissing(s);
  }
  function offerMissing(s) {
    if(s.pending)return;
    const next=peers().find(p=>p.deadline);
    if(next)return offer(s,next.slot,next);
    if($("room").open)$("room").close();
  }
  function lost(s,p,message) {
    if(!current(p))return;
    if(s.host && s.started && lockRun() && duo.finished && p.receipt===2)return drop(s,p);
    const active=s.started,previouslyOpen=p.open;
    release(p);
    if(!active){
      if(s.host && s.pending===p && peers().some(q=>q.open)){
        statusText(message+" Gere outro convite para esta vaga.");
        $("inbox").hidden=$("outbox").hidden=true;
        $("reconnectTools").hidden=$("retrySeat").hidden=false;
        $("skipSeat").hidden=true;
        return;
      }
      return reset(message);
    }
    if(s.host){
      p.deadline ||= Date.now()+P.reservation;
      p.arrived=false;
      p.input=null;
      p.saving=false;
      updatePause(s);
      if(s.pending===p && !previouslyOpen) {
        $("inbox").hidden=$("outbox").hidden=true;
        statusText(message+" Gere outro convite antes do fim da reserva.");
      }else offerMissing(s);
    }else{
      s.until ||= Date.now()+P.contact;
      duo.paused=true;
      clear();
      join(s);
    }
  }
  function watch(s){
    const now=Date.now();
    if(!s.host && s.until && now>=s.until) {
      leaveDuo("Anfitrião sem resposta. Entre de novo pelo menu Grupo se a vaga estiver reservada.");
      return;
    }
    for(const p of peers()){
      if(s!==link)return;
      if(p.deadline && now>=p.deadline) {drop(s,p);continue;}
      if(!p.open)continue;
      const elapsed=performance.now()-p.last;
      // Uma queda sem evento de fechamento ainda precisa deixar tempo para responder.
      if(elapsed>(s.host && s.started?10000:P.contact)){
        if(s.started&&!s.host)return leaveDuo("Anfitrião sem resposta. Seus ganhos confirmados estão salvos.");
        return lost(s,p,"O participante ficou sem resposta.");
      }
      p.ping=performance.now();
      tell(p,["ping",p.ping]);
    }
    if(s!==link)return;
    if(s.pending?.deadline||s.until){
      const end=s.host?s.pending.deadline:s.until;
      $("seatTime").textContent=s.host?
        "J"+(s.pending.slot+1)+" · vaga reservada por "+Math.ceil((end-now)/1000)+" s":
        "Sem resposta · retorno ao solo em "+Math.ceil((end-now)/1000)+" s";
    }
  }
  function read(s,p,e,fast){
    if(!current(p)||typeof e.data!=="string"||e.data.length>2048)return;
    const time=performance.now();
    if(!p.rateAt || time-p.rateAt>1000){p.rateAt=time;p.count=0;}
    if(++p.count>90)return;
    sample.bytes+=e.data.length;
    let d;
    try{d=JSON.parse(e.data);}catch{return;}
    if(!Array.isArray(d) || !d.length)return;
    const [kind,n,v]=d;
    if(fast && kind!==(s.host?"input":s.mode==="lock"?"state":"bridge"))return;
    if(kind==="ping" && Number.isFinite(n))tell(p,["pong",n]);
    else if(kind==="pong" && p.ping===n)p.rtt=Math.round(time-n);
    else if(kind==="wait"&&!s.host&&!s.started&&P.size(v)&&Number.isInteger(n)&&n<=v){
      $("outbox").hidden=$("inbox").hidden=true;
      statusText("Conectado · "+n+" de "+v+" presentes. Aguarde os demais jogadores.");
    }else if(kind==="open" && !s.host) {
      if(!receiveStart(s,p,d))return;
    }else if(!s.started||!duo.active)return;
    else if(kind==="arrived" && s.host && !p.arrived){
      p.arrived=true;
      updatePause(s);
      tell(p,["hold",s.paused]);
      if(lockRun())tell(p,lockPacket());
      else tell(p,bridgePacket());
    }else if(kind==="hold"&&!s.host&&(n===0||P.slot(n,s.size))){
      duo.paused=!!n;
      if(n)clear();
      $("netStatus").hidden=!n;
      $("netStatus").textContent="Grupo em pausa · aguardando J"+(n+1);
    }else if(kind==="gone"&&!s.host&&P.slot(n,s.size)&&n!==s.index)markGone(n);
    else if(kind==="quit"){
      if(s.host)drop(s,p);
      else leaveDuo("O anfitrião encerrou a sala.");
    }else if(!p.arrived || !receiveGroup(p,d))return;
    p.last=time;
  }
  function bind(s,p,dc,fast) {
    dc.onmessage=e=>read(s,p,e,fast);
    if(fast){p.motion=dc;return;}
    p.dc=dc;
    dc.onopen=()=>opened(s,p);
    dc.onclose=dc.onerror=()=>lost(s,p,"Conexão encerrada.");
  }
  function create(s,slot,old) {
    let pc;
    try{pc=new RTCPeerConnection({iceServers:s.ice?[{urls:"stun:stun.l.google.com:19302"}]:[]});}
    catch{if(!s.started)reset("Não foi possível iniciar WebRTC.");return;}
    const p={pc,slot,nonce:token(),expires:Date.now()+P.invitation,resume:!!old,
      proof:old?.proof,deadline:old?.deadline||0,receipt:old?.receipt||0,open:false,
      lastInput:0,lastOrder:0,saving:false,arrived:false};
    s.peers[slot]=s.pending=p;
    p.expiry=setTimeout(()=>lost(s,p,"Convite expirado."),P.invitation);
    pc.onconnectionstatechange=()=>{if(pc.connectionState==="failed")lost(s,p,"Falha na conexão direta.");};
    return p;
  }
  async function makeCode(s,p){
    const pc=p.pc;
    await pc.setLocalDescription(s.host?await pc.createOffer():await pc.createAnswer());
    if(pc.iceGatheringState!=="complete")await new Promise(resolve=>{
      function finish(){
        clearTimeout(timeout);
        pc.removeEventListener("icegatheringstatechange",change);
        resolve();
      }
      const change=()=>{if(pc.iceGatheringState==="complete")finish();};
      const timeout=setTimeout(finish,8500);
      pc.addEventListener("icegatheringstatechange",change);
    });
    if(!current(p)||s.pending!==p||pc!==p.pc||p.open)return;
    if(p.expires<=Date.now())return lost(s,p,"Convite expirado.");
    const {type,sdp}=pc.localDescription;
    if(!sdp.includes("a=candidate:"))return lost(s,p,"Sem rota de rede. Confira a rede e o STUN.");
    const data={type,sdp,id:s.id,mode:s.mode,slot:s.host?p.slot:s.index,size:s.size,kit:s.kits[s.index],
      nonce:p.nonce,expires:p.expires,resume:p.resume,proof:s.host?undefined:s.proof};
    $("out").value=P.protocol+"."+btoa(JSON.stringify(data));
    $("outbox").hidden=false;
    $("inbox").hidden=!s.host;
    $("incoming").placeholder="Cole a resposta de J"+(p.slot+1);
    $("applyCode").textContent="Confirmar resposta";
    statusText(s.host?"Envie o convite privado de J"+(p.slot+1)+" e cole a resposta abaixo.":
      "Devolva esta resposta ao anfitrião. Mantenha a aba aberta.");
  }
  async function offer(s,slot,old){
    panels();
    const p=create(s,slot,old);
    if(!p)return;
    if(old){
      p.expires=p.deadline;
      $("skipSeat").hidden=false;
      $("reconnectTools").hidden=$("retrySeat").hidden=false;
      $("seatTime").textContent="Vaga de J"+(slot+1)+" reservada";
      $("roomName").textContent="Reconectar J"+(slot+1);
      show();
    }else{
      $("roomName").textContent=tripName(s.mode)+" · J"+(slot+1);
      waiting(s);
    }
    statusText("Preparando convite…");
    try{
      bind(s,p,p.pc.createDataChannel(P.protocol),false);
      bind(s,p,p.pc.createDataChannel(P.protocol+"-pos",{ordered:false,maxRetransmits:0}),true);
      await makeCode(s,p);
    }catch{if(p.pc)lost(s,p,"Não foi possível criar o convite.");}
  }
  function join(s){
    panels();
    const p=create(s,0);
    if(!p)return;
    p.pc.ondatachannel=e=>{
      if(!current(p)||!p.pc)return;
      if(!p.motion&&e.channel.label===P.protocol+"-pos")bind(s,p,e.channel,true);
      else if(!p.dc&&e.channel.label===P.protocol)bind(s,p,e.channel,false);
      else e.channel.close();
    };
    $("roomName").textContent=s.started?"Retomar expedição":"Entrar por convite";
    $("joinNotice").hidden=false;
    $("joinNotice").textContent=s.started?"Peça um novo convite para sua vaga. Seus ganhos confirmados estão salvos.":
      "Para voltar após uma queda, use a mesma aba e peça um novo convite ao anfitrião.";
    $("reconnectTools").hidden=!s.started;
    $("retrySeat").hidden=$("skipSeat").hidden=true;
    $("inbox").hidden=false;
    $("incoming").placeholder="Cole o convite do anfitrião";
    $("applyCode").textContent="Gerar resposta";
    statusText("Cole o convite recebido e devolva a resposta.");
    show();
  }
  async function apply(){
    const s=link,p=s?.pending;
    if(!p?.pc||p.open||$("applyCode").disabled)return;
    let d;
    try{
      const raw=$("incoming").value.replace(/\s/g,"");
      if(raw.length>16000||!raw.startsWith(P.protocol+"."))throw Error();
      d=JSON.parse(atob(raw.slice(P.protocol.length+1)));
      if(!P.codeValid(d,!s.host)||!validKit(d.kit)||
         (s.host&&!P.matchAnswer(d,s,p))||(!s.host&&d.mode==="lock"&&!d.kit[6]))throw Error();
    }catch{return statusText("Código inválido, expirado, de outra vaga ou de outra versão.");}
    if(s.host) {
      if(!p.resume){s.kits[p.slot]=d.kit;p.proof=d.proof;}
    }else{
      const seat=d.resume?resumeSeat(s,d):null;
      if((d.resume&&!seat)||(s.started&&!seat))return statusText("Use a mesma aba, partida e vaga do convite original.");
      if(!seat && d.mode==="lock"){
        if(bossWait())return statusText(bossWait());
        if(save.pending)return statusText("Conclua a extração pendente antes de entrar na Eclusa.");
        if(!confirm("Eclusa · "+d.size+" jogadores · "+P.life(d.size).toLocaleString("pt-BR")+" PV. Você usará suas poções. "+joinTerms()+" Entrar?"))return;
      }
      Object.assign(s,{id:d.id,index:d.slot,size:d.size,mode:d.mode,proof:seat?.proof||token()});
      s.kits[0]=d.kit;
      s.kits[s.index]=seat?.kit||loadout();
      if(seat)s.seat=seat;
      else rememberSeat(s);
      Object.assign(p,{nonce:d.nonce,expires:d.expires,resume:d.resume});
      $("roomName").textContent=tripName(s.mode)+" · J"+(s.index+1)+" de "+s.size;
    }
    $("applyCode").disabled=true;
    statusText("Conectando…");
    try{
      await p.pc.setRemoteDescription({type:d.type,sdp:d.sdp});
      if(!current(p)||!p.pc)return;
      if(!s.host && !p.open){
        clearTimeout(p.expiry);
        p.expiry=setTimeout(()=>lost(s,p,"Convite expirado."),Math.max(0,p.expires-Date.now()));
        await makeCode(s,p);
      }
      else if(!p.open){
        clearTimeout(p.expiry);
        p.expiry=setTimeout(()=>lost(s,p,"Sem resposta em 30 s. Tente inverter o anfitrião."),P.contact);
      }
    }catch{if(p.pc)lost(s,p,"A conexão falhou. Gere outro convite.");}
  }
  function cancel(){
    if(!duo.active){dispose();$("room").close();return;}
    if(!confirm("Sair da expedição"+(duo.host?" e encerrar a sala":"")+"? Os ganhos confirmados serão mantidos."))return;
    send(["quit"]);
    leaveDuo("Você voltou ao solo.");
  }
  function init(){
    $("partySize").onchange=()=>selectTrip(activity);
    $("party").onclick=$("group").onclick=()=>{
      if(saveReadError)return openAtlas();
      clear();
      activity=available()?"lock":"bridge";
      reset();
    };
    $("cancelRoom").onclick=cancel;
    $("room").oncancel=e=>{e.preventDefault();cancel();};
    $("host").onclick=()=>{
      if(activity==="lock"&&!available())return;
      const s=session(true);
      if(s)offer(s,1);
    };
    $("join").onclick=()=>{const s=session(false);if(s)join(s);};
    $("applyCode").onclick=apply;
    $("skipSeat").onclick=()=>{
      if(!link?.host||!link.pending?.deadline)return;
      if(confirm("Liberar esta vaga agora? Este jogador não poderá retornar nesta tentativa."))drop(link,link.pending);
    };
    $("retrySeat").onclick=()=>{
      const p=link?.pending;
      if(!link?.host||!p)return;
      release(p);
      offer(link,p.slot,p.deadline?p:null);
    };
  }
  return {init,send,dispose,peers};
})();
