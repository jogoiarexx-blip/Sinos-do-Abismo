// CP05. Regras compartilhadas pelo anfitrião e pelos convidados.
(function(root) {
  "use strict";
  const protocol="SDA5", reservation=90000, contact=30000, invitation=300000;
  const colors=["#ffca64","#67f9d5","#bfa0ff","#75c6ff"];
  const size=n=>Number.isInteger(n)&&n>=2&&n<=4;
  const slot=(i,n)=>size(n)&&Number.isInteger(i)&&i>0&&i<n;
  const token=s=>typeof s==="string" && /^\d{1,10}(-\d{1,10}){3}$/.test(s);
  function life(n,solo=6000) {
    if(!size(n)) throw Error("Grupo inválido");
    return Math.round(solo*(100+65*(n-1))/100);
  }
  function codeValid(d,offer,now=Date.now()) {
    return !!d && d.type===(offer?"offer":"answer") &&
      token(d.id) && token(d.nonce) && slot(d.slot,d.size) &&
      typeof d.resume==="boolean" && (offer?d.proof===undefined:token(d.proof)) &&
      ["bridge","lock"].includes(d.mode) &&
      Number.isSafeInteger(d.expires) && d.expires>now && d.expires<=now+invitation+20000 &&
      typeof d.sdp==="string" && d.sdp.includes("m=application") && !/^m=(?!application)/m.test(d.sdp);
  }
  function matchAnswer(d,session,peer) {
    return d.id===session.id && d.mode===session.mode && d.size===session.size &&
      d.slot===peer.slot && d.nonce===peer.nonce && d.expires===peer.expires &&
      d.resume===peer.resume && (!d.resume || d.proof===peer.proof);
  }
  function ticket(id,mode,index) {
    return id+"/"+mode+"/"+(index+1);
  }
  // A contagem da ponte cresce de 0 a 3. Um quadro pode saltar duas baixas.
  function paid(receipts,id) {
    for(let n=3;n>0;n--) if(receipts.includes(id+"/"+n))return n;
    return 0;
  }
  function award(save,id,n) {
    const previous=paid(save.receipts,id);
    if(!Number.isInteger(n)||n<=previous||n>3)return null;
    return {duoKills:save.duoKills+n-previous,receipts:[...save.receipts.slice(-63),id+"/"+n]};
  }
  function input(v) {
    return Array.isArray(v) && v.length===4 &&
      v.every(n=>Number.isFinite(n)&&Math.abs(n)<=1) &&
      v[0]*v[0]+v[1]*v[1]<=1.00001 &&
      (v[2]===0||v[2]===1) && (v[3]===0||v[3]===1);
  }
  const api={protocol,reservation,contact,invitation,colors,size,slot,token,life,
    codeValid,matchAnswer,ticket,paid,award,input};
  if(typeof module!=="undefined")module.exports=api;
  else root.SinosParty=api;
})(globalThis);
