(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('score');
  const bestEl = document.getElementById('bestScore');
  const levelEl = document.getElementById('level');
  const statusEl = document.getElementById('status');
  const overlay = document.getElementById('overlay');
  const overlayTitle = document.getElementById('overlayTitle');
  const overlayText = document.getElementById('overlayText');
  const startBtn = document.getElementById('startBtn');
  const pauseBtn = document.getElementById('pauseBtn');
  const restartBtn = document.getElementById('restartBtn');

  const cells = 25, cell = canvas.width / cells;
  let snake, food, direction, nextDirection, score, best = Number(localStorage.getItem('neonSnakeBest') || 0);
  let running = false, paused = false, timer = null, speed = 125;

  bestEl.textContent = best;

  function reset() {
    snake = [{x:12,y:12},{x:11,y:12},{x:10,y:12}];
    direction = {x:1,y:0}; nextDirection = {x:1,y:0};
    score = 0; speed = 125;
    scoreEl.textContent = '0'; levelEl.textContent = '1';
    placeFood(); draw();
  }
  function placeFood() {
    do { food = {x:Math.floor(Math.random()*cells),y:Math.floor(Math.random()*cells)}; }
    while (snake.some(p => p.x===food.x && p.y===food.y));
  }
  function draw() {
    ctx.fillStyle = '#0b1421'; ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.strokeStyle = 'rgba(120,160,190,.075)'; ctx.lineWidth = 1;
    for(let i=0;i<=cells;i++){ctx.beginPath();ctx.moveTo(i*cell,0);ctx.lineTo(i*cell,canvas.height);ctx.stroke();ctx.beginPath();ctx.moveTo(0,i*cell);ctx.lineTo(canvas.width,i*cell);ctx.stroke();}
    // Food glow
    const fx=(food.x+.5)*cell, fy=(food.y+.5)*cell;
    ctx.shadowColor='#ff6b8a';ctx.shadowBlur=22;ctx.fillStyle='#ff6b8a';
    ctx.beginPath();ctx.arc(fx,fy,cell*.29,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
    snake.forEach((p,i)=>{
      const pad=2.2;ctx.fillStyle=i===0?'#c6ff91':'#83d957';
      ctx.shadowColor=i===0?'#a3f36b':'transparent';ctx.shadowBlur=i===0?14:0;
      roundRect(ctx,p.x*cell+pad,p.y*cell+pad,cell-pad*2,cell-pad*2,5);ctx.fill();
    });ctx.shadowBlur=0;
    const head=snake[0], cx=(head.x+.5)*cell, cy=(head.y+.5)*cell;
    ctx.fillStyle='#172b1b';
    const ex=cx+direction.x*4-direction.y*4, ey=cy+direction.y*4+direction.x*4;
    ctx.beginPath();ctx.arc(ex,ey,2,0,Math.PI*2);ctx.fill();
    ctx.beginPath();ctx.arc(cx+direction.x*4+direction.y*4,cy+direction.y*4-direction.x*4,2,0,Math.PI*2);ctx.fill();
  }
  function roundRect(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r);}
  function tick(){
    direction=nextDirection;
    const head={x:snake[0].x+direction.x,y:snake[0].y+direction.y};
    if(head.x<0||head.y<0||head.x>=cells||head.y>=cells||snake.some(p=>p.x===head.x&&p.y===head.y)){gameOver();return;}
    snake.unshift(head);
    if(head.x===food.x&&head.y===food.y){
      score+=10;scoreEl.textContent=score;
      if(score>best){best=score;bestEl.textContent=best;localStorage.setItem('neonSnakeBest',best);}
      const level=Math.floor(score/50)+1;levelEl.textContent=level;
      if(level>1&&speed>65){speed=125-(level-1)*10;clearInterval(timer);timer=setInterval(tick,speed);}
      placeFood();
    } else snake.pop();
    draw();
  }
  function showOverlay(title, message, buttonText){overlayTitle.textContent=title;overlayText.textContent=message;startBtn.textContent=buttonText;overlay.classList.remove('hidden');}
  function start(){
    if(running&&!paused)return;
    if(paused){paused=false;running=true;statusEl.textContent='PLAYING';pauseBtn.textContent='Pause';overlay.classList.add('hidden');timer=setInterval(tick,speed);return;}
    reset();running=true;paused=false;statusEl.textContent='PLAYING';pauseBtn.textContent='Pause';overlay.classList.add('hidden');timer=setInterval(tick,speed);
  }
  function gameOver(){clearInterval(timer);running=false;paused=false;statusEl.textContent='GAME OVER';showOverlay('Game over!',`You scored ${score} points. Give it another try.`, 'Play again');}
  function pause(){if(!running)return;if(paused){start();return;}paused=true;running=false;clearInterval(timer);statusEl.textContent='PAUSED';pauseBtn.textContent='Resume';showOverlay('Game paused','Take a breath. Your high score is waiting.','Resume game');}
  function setDirection(name){
    const dirs={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}};
    const d=dirs[name];if(!d)return;
    if(d.x===-direction.x&&d.y===-direction.y)return;
    nextDirection=d;
  }
  document.addEventListener('keydown',e=>{
    const keys={ArrowUp:'up',w:'up',W:'up',ArrowDown:'down',s:'down',S:'down',ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right'};
    if(keys[e.key]){e.preventDefault();setDirection(keys[e.key]);}
    if(e.key===' '){e.preventDefault();if(running)pause();else if(paused)start();}
  });
  document.querySelectorAll('.dpad button').forEach(btn=>btn.addEventListener('click',()=>setDirection(btn.dataset.dir)));
  startBtn.addEventListener('click',start);pauseBtn.addEventListener('click',pause);
  restartBtn.addEventListener('click',()=>{clearInterval(timer);running=false;paused=false;statusEl.textContent='READY';showOverlay('Ready to play?',"Eat the glowing food. Don't hit the walls or yourself.",'Start game');reset();});
  reset();
})();