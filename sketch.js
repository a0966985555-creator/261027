
// 知識森林大冒險：國小三～四年級跨領域知識問答
let scene="start", level=1, score=0, lives=3, frame=0;
let player, questioners=[], hintChar, current=null, qIndex=0, feedback="", feedbackT=0, questions=[];
let imgs={}, keys={}, touchDir=null;
const FRAMES={player_idle:10,player_walk:6,hint_idle:6,hint_jump:8,
 questioner1_idle:4,questioner1_death:8,questioner1_jump:8,
 questioner2_idle:4,questioner2_death:8,questioner2_jump:8,
 questioner3_idle:6,questioner3_death:8,questioner3_jump:8};
function preload(){
  for(let k in FRAMES) imgs[k]=loadImage("assets/"+k+"_strip.png");
  loadTable("data/questions.csv","csv","header",t=>{
    questions=t.rows.map(r=>({q:r.getString("questioner"),text:r.getString("question"),
      opts:[r.getString("optionA"),r.getString("optionB"),r.getString("optionC"),r.getString("optionD")],
      ans:"ABCD".indexOf(r.getString("answer")),hint:r.getString("hint"),exp:r.getString("explanation")}));
  });
}
function setup(){
  let c=createCanvas(960,540); c.parent("game"); textFont("sans-serif"); resetGame();
}
function resetGame(){
  score=0;lives=3;level=1;current=null;feedback="";
  player={x:120,y:420,speed:3.4,moving:false,face:1};
  questioners=[1,2,3].map(i=>({id:i,x:620,y:400,state:"idle",asked:0,pool:shuffle(questions.filter(q=>q.q==i)).slice(0,2)}));
  hintChar={x:120,y:300,show:false,t:0};
}
function draw(){
  frame++;
  if(scene==="start") return drawStart();
  if(scene==="end") return drawEnd();
  drawWorld(); updatePlayer(); drawActors(); drawHUD();
  if(current) drawQuestion();
  if(feedbackT>0){feedbackT--; drawFeedback();}
  drawTouch();
}
function drawStart(){
  background(24,68,44); fill(255); textAlign(CENTER);
  textSize(52); text("知識森林大冒險",480,130);
  textSize(22); text("國小三～四年級｜數學・自然・國語・常識",480,180);
  textSize(20); text("森林的知識水晶被封印了！\n走近三位提問者，回答每人 2 道題目，\n答對得 10 分，答錯扣 1 顆愛心。\n不知道答案時，按 H 或點提示按鈕，史萊姆小提示會跳出來幫你！",480,240);
  drawSprite("player_idle",480,390,110);
  button(480,475,240,54,"開始冒險",()=>{resetGame();scene="game";beep(660,.12);});
}
function drawEnd(){
  let win=score>=40&&lives>0;
  background(win?28:70,win?90:35,50); fill(255); textAlign(CENTER);
  textSize(48); text(win?"🎉 冒險成功！":"💀 冒險失敗",480,150);
  textSize(24); text(win?"知識水晶恢復光芒，森林得救了！":"愛心用完了，再挑戰一次吧！",480,210);
  text("最終分數："+score+" 分　剩餘愛心："+"❤".repeat(max(0,lives)),480,270);
  drawSprite(win?"hint_jump":"questioner1_death",480,380,120);
  button(480,475,240,54,"再玩一次",()=>{resetGame();scene="game";});
}
function drawWorld(){
  background(level===1?135:level===2?255:70,level===1?206:level===2?183:90,level===1?235:level===2?120:160); fill(90,170,90); rect(0,360,960,180);
  fill(60,130,70); for(let i=0;i<10;i++){let x=i*105+30; triangle(x,360,x+35,250,x+70,360); rect(x+28,360,14,45);}
  fill(255,240,180); circle(870,75,70);
}
function updatePlayer(){
  if(current) return;
  let dx=0,dy=0;
  if(keyIsDown(LEFT_ARROW)||keyIsDown(65))dx--; if(keyIsDown(RIGHT_ARROW)||keyIsDown(68))dx++;
  if(keyIsDown(UP_ARROW)||keyIsDown(87))dy--; if(keyIsDown(DOWN_ARROW)||keyIsDown(83))dy++;
  if(touchDir){dx=touchDir.x;dy=touchDir.y;}
  player.moving=dx||dy; if(dx)player.face=dx>0?1:-1;
  player.x=constrain(player.x+dx*player.speed,40,920);
  player.y=constrain(player.y+dy*player.speed,330,510);
  for(let q of questioners.filter(q=>q.id===level)){
    if(q.state==="idle"&&dist(player.x,player.y,q.x,q.y)<75&&q.asked<2){
      current={q:q,question:q.pool[q.asked]}; hintChar.show=false;
    }
  }
}
function drawActors(){
  for(let q of questioners.filter(q=>q.id===level)){
    let anim=q.state==="done"?"questioner"+q.id+"_jump":q.state==="dead"?"questioner"+q.id+"_death":"questioner"+q.id+"_idle";
    drawSprite(anim,q.x,q.y,84);
    fill(0,150); textAlign(CENTER); textSize(16);
    text("場景 "+level+"｜提問者 "+q.id+(q.state==="done"?" ✓":"（剩 "+(2-q.asked)+" 題）"),q.x,q.y+58);
  }
  drawSprite(player.moving?"player_walk":"player_idle",player.x,player.y,92,player.face);
  if(hintChar.show){
    hintChar.t++; drawSprite("hint_jump",hintChar.x,hintChar.y-abs(sin(frame*.12))*28,78);
    fill(255); stroke(0); rectMode(CENTER); rect(hintChar.x+120,hintChar.y-95,300,64,12); noStroke(); fill(0);
    textSize(17); text("💡 "+(current?current.question.hint:"加油！"),hintChar.x+120,hintChar.y-88,280,60); rectMode(CORNER);
  }
}
function drawSprite(name,x,y,size,face=1){
  let img=imgs[name],n=FRAMES[name],fw=img.width/n;
  let idx=floor(frame/8)%n;
  push(); translate(x,y); scale(face,1); imageMode(CENTER);
  image(img,0,0,size,size*img.height/fw,idx*fw,0,fw,img.height); pop();
}
function drawHUD(){
  fill(0,140); rect(12,12,330,46,10); fill(255); textAlign(LEFT); textSize(20);
  text("分數 "+score+"　"+"❤".repeat(max(0,lives)),26,42);
  textAlign(RIGHT); text("方向鍵/WASD 移動｜H 提示",948,42);
}
function drawQuestion(){
  fill(0,170); rect(0,0,960,540);
  fill(255); rect(180,70,600,400,18); fill(20); textAlign(CENTER);
  textSize(22); text("提問者 "+current.q.id+" 的問題",480,115);
  textSize(28); textAlign(CENTER,CENTER); text(current.question.text,480,165);
  current.question.opts.forEach((o,i)=>{
    button(480,235+i*52,420,42,"ABCD"[i]+". "+o,()=>answer(i));
  });
  button(790,105,130,42,"💡 提示",showHint);
  if(hintChar.show){ drawSprite("hint_jump",250,430-abs(sin(frame*.12))*24,96);
    fill(255,240,200); rect(300,360,360,70,12); fill(20); textAlign(CENTER,CENTER); textSize(18);
    text("💡 史萊姆提示："+current.question.hint,480,395); }
}
function showHint(){hintChar.show=true;hintChar.x=player.x+60;hintChar.y=player.y-40;beep(880,.1);}
function answer(i){
  let qq=current.question;
  if(i===qq.ans){score+=10;feedback="✅ 答對了！+10 分\n"+qq.exp;beep(784,.15);setTimeout(()=>beep(1047,.18),120);}
  else{lives--;feedback="❌ 答錯了，正確答案是 "+"ABCD"[qq.ans]+"\n"+qq.exp;beep(196,.3);}
  feedbackT=150; current.q.asked++;
  if(current.q.asked>=2) current.q.state=(i===qq.ans||score>0)?"done":"dead";
  current=null; hintChar.show=false;
  if(lives<=0) setTimeout(()=>scene="end",1600);
  else if(current===null && questioners[level-1].asked>=2){
    if(level<3){ level++; player.x=120; player.y=420; feedback="🚪 進入場景 "+level+"，去找提問者 "+level+"！"; feedbackT=150; }
    else setTimeout(()=>scene="end",1600);
  }
}
function drawFeedback(){
  fill(255,245); rectMode(CENTER); rect(480,110,620,86,14); rectMode(CORNER);
  fill(20); textAlign(CENTER); textSize(22); text(feedback,480,105);
}
function button(x,y,w,h,label,fn){
  let hov=mouseX>x-w/2&&mouseX<x+w/2&&mouseY>y-h/2&&mouseY<y+h/2;
  fill(hov?255:240,hov?190:170,60); rectMode(CENTER); rect(x,y,w,h,12); rectMode(CORNER);
  fill(30); textAlign(CENTER,CENTER); textSize(20); text(label,x,y);
  if(hov&&mouseIsPressed&&!button.lock){button.lock=true;fn();setTimeout(()=>button.lock=false,350);}
}
function drawTouch(){
  if(current)return;
  fill(255,120); textAlign(CENTER); textSize(26);
  [["◀",60,470,-1,0],["▶",150,470,1,0],["▲",105,420,0,-1],["▼",105,505,0,1]].forEach(b=>{
    circle(b[1],b[2],52); fill(0); text(b[0],b[1],b[2]+8); fill(255,120);
    if(mouseIsPressed&&dist(mouseX,mouseY,b[1],b[2])<30) touchDir={x:b[3],y:b[4]};
  });
  if(!mouseIsPressed)touchDir=null;
  button(880,485,120,46,"💡 提示",showHint);
}
function keyPressed(){ if(key==="h"||key==="H") showHint(); }
function beep(freq,dur){
  try{let ctx=beep.ctx||(beep.ctx=new(window.AudioContext||window.webkitAudioContext)());
  let o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=freq;o.connect(g);g.connect(ctx.destination);
  g.gain.setValueAtTime(.15,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+dur);
  o.start();o.stop(ctx.currentTime+dur);}catch(e){}
}
