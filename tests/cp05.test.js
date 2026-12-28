const test=require("node:test");
const assert=require("node:assert/strict");
const P=require("../src/party");
const id="21-32-43-54", proof="90-21-34-78", now=1000;
const peer={slot:2,nonce:"11-2-3-4",expires:now+P.reservation,resume:true,proof};
const session={id,mode:"lock",size:4};
const answer={...session,...peer,type:"answer",sdp:"v=0\r\nm=application 9 UDP/DTLS/SCTP webrtc-datachannel\r\n"};

test("Vida da Eclusa acompanha o tamanho fechado do grupo",()=>{
  assert.deepEqual([2,3,4].map(n=>P.life(n)),[9900,13800,17700]);
  for(const n of [1,2.5,"4",5])assert.throws(()=>P.life(n));
});

test("O código exige vaga válida, tipo, validade e somente canal de dados",()=>{
  assert(P.codeValid(answer,false,now));
  assert(!P.codeValid(answer,true,now));
  assert(!P.codeValid(answer,false,peer.expires));
  for(const delta of [{slot:0},{slot:4},{size:1},{nonce:12},{id:""},{mode:"other"},
    {expires:now+330000},{sdp:answer.sdp+"m=audio 9 RTP"}]){
    assert(!P.codeValid({...answer,...delta},false,now));
  }
  const {proof,...offer}={...answer,type:"offer"};
  assert(P.codeValid(offer,true,now));
  assert(!P.codeValid({...offer,proof},true,now));
});

test("O retorno precisa da vaga original e da resposta ao convite novo",()=>{
  assert(P.matchAnswer(answer,session,peer));
  for(const delta of [{slot:3},{mode:"bridge"},{id:peer.nonce},{size:3},{proof:id},
    {nonce:id},{expires:now},{resume:false}])assert(!P.matchAnswer({...answer,...delta},session,peer));
  assert.equal(P.reservation,90000);
  assert.equal(P.contact,30000);
});

test("A ponte paga somente novas baixas, mesmo com salto de quadro e reconexão",()=>{
  let save={duoKills:9,receipts:Array.from({length:64},(_,i)=>String(i))};
  const key=P.ticket(id,"bridge",2);
  save=P.award(save,key,1);
  assert.equal(save.duoKills,10);
  assert.equal(save.receipts.length,64);
  save=P.award(save,key,3);
  assert.equal(save.duoKills,12);
  assert.equal(P.paid(save.receipts,key),3);
  for(const n of [1,2,3,4,3.4])assert.equal(P.award(save,key,n),null);
  assert.equal(P.paid(save.receipts,P.ticket(id,"bridge",1)),0);
  assert.notEqual(P.ticket(id,"lock",2),key);
});

test("A direção, o ataque e a cura aceitam somente comandos limitados",()=>{
  assert(P.input([.6,.8,1,0]));
  for(const bad of [null,[],[1,1,1,0],[1,0,-1,0],[0,NaN,1,0],[0,0,1,.4],[1,0,1,1,1]])
    assert(!P.input(bad));
});
