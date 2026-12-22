// A maré abre dois braços em torno do canal. Reúnem-se na gruta.
(function(root){
  const paths=[[32.5,10.5,5,6],[42.5,10.5,5,6],[37.5,18,15,9]];
  const foes=[
    {x:32.5,z:11,name:"Vigia das Ruínas",hp:185,r:2,damage:17,wind:.85},
    {x:42.5,z:11,name:"Ceifador do Canal",hp:210,r:2.45,damage:21,wind:1},
    {x:37.5,z:19,name:"Carrasco da Gruta",hp:690,r:3.2,damage:32,wind:1.25}
  ];
  function valid(x,z){
    return z>4.9 && z<22 && x>30.4 && x<44.6 &&
      (z>13.85 || Math.abs(x-32.5)<2.1 || Math.abs(x-42.5)<2.1);
  }
  function reward(mask){return ((mask&3)===3?150:0)+(mask&4?150:0);}
  function xp(mask){return ((mask&3)===3?100:0)+(mask&4?180:0);}
  const api={paths,foes,valid,reward,xp};
  if(typeof module!=="undefined")module.exports=api;else root.Varzea=api;
})(globalThis);
