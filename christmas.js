'use strict';
const $ = selector => document.querySelector(selector);
const quiet = matchMedia('(prefers-reduced-motion: reduce)');
const envelopes = [
  '今年的愿望有点贪心，\n想和你过冬，也想和你过一生。',
  '想把手伸进你的大衣口袋，\n和你的手偷偷碰个面。',
  '我的分享欲很偏心。\n一看到好看的云，就想发给你。',
  '如果下雪了，我们就去散步吧。\n走慢一点，我想多牵一会儿。',
  '偷偷念一遍「诗雅」，\n嘴角就会跟着往上扬一点。',
  '想和你一起等红灯。\n绿灯亮了，也舍不得松开手。',
  '你一笑，我就忘了\n刚刚许愿时还想要什么。',
  '树顶那颗星星亮起来的时候，\n我正好在想你。',
  '我想和你把日子过得很长，\n长到有说不完的「还记得吗」。',
  '我能想到最浪漫的圣诞夜，\n是你抬头看雪，我转头看你。',
  '好想见你。\n这四个字，今天偷偷想了好多遍。',
  '灯串会收起来，雪也会融化。\n等到春天，我还会这么喜欢你。'
];
// Crayon drawing, horizontal center, baseline, width (in thousandths), tilt, lid seam (%).
const layout = [
  [1,128,929,129,-7,37.2], [2,270,924,171,3,42.2], [4,412,944,149,-4,42.2],
  [8,591,933,154,4,42.6], [7,739,928,148,-3,37.7], [6,881,934,163,8,40.2],
  [11,78,1010,147,-6,41.4], [3,226,1031,186,4,52.1], [9,384,1061,162,-5,43],
  [5,550,1068,202,1,43.6], [12,717,1045,152,6,41.1], [10,876,1030,153,-5,42.3]
];
const musicButton = $('#music');
const music = $('#carol');
let interacted = false;
music.volume = .46;
function reflectMusic() {
  const on = !music.paused;
  musicButton.setAttribute('aria-pressed', String(on));
  musicButton.setAttribute('aria-label', (on ? '暂停' : '播放') + '铃儿响叮当');
}
function play() {
  const start = music.play();
  if (start) start.catch(reflectMusic);
}
music.addEventListener('playing', reflectMusic);
music.addEventListener('pause', reflectMusic);
musicButton.addEventListener('click', () => {
  interacted = true;
  if (music.paused) play();
  else music.pause();
});
// A phone may require a direct tap before allowing background music.
document.addEventListener('click', e => {
  if (!interacted && !musicButton.contains(e.target)) {
    interacted = true;
    if (music.paused) play();
  }
}, {capture:true});
play();

const pile = $('.pile');
const note = $('dialog');
const hint = $('#hint');
const surprise = $('#surprise');
const seen = new Set();
let opening = false;
let current;
const parcels = layout.map(([art,x,y,width,tilt,seam], i) => {
  const gift = document.createElement('button');
  const src = './ink/gift-' + art + '.webp';
  gift.type = 'button';
  gift.className = 'parcel';
  gift.setAttribute('aria-haspopup','dialog');
  gift.setAttribute('aria-label','拆开第' + (i+1) + '份礼盒');
  gift.style.cssText = '--x:'+x/10+'%;--y:'+(1070-y)/10.7+'%;--w:'+width/10+'%;--tilt:'+tilt+'deg;--seam:'+seam+'%';
  gift.innerHTML = '<div class="wrap"><img class="base" alt="" src="'+src+'"><img class="cap" alt="" src="'+src+'">' +
    '<span class="heart" aria-hidden="true"></span></div>';
  gift.addEventListener('click', () => reveal(i));
  pile.append(gift);
  return gift;
});

function reveal(i) {
  if (note.open || opening) return;
  opening = true;
  current = i;
  const box = parcels[i];
  const rect = box.getBoundingClientRect();
  note.style.setProperty('--from-x', (rect.left + rect.width / 2 - innerWidth/2) + 'px');
  note.style.setProperty('--from-y', (rect.top + rect.height / 4 - innerHeight/2) + 'px');
  const reread = seen.has(i);
  box.classList.add('opening');
  setTimeout(() => {
    seen.add(i);
    const done = seen.size === parcels.length;
    $('#words').textContent = envelopes[i];
    $('#total').textContent = '已拆开 ' + seen.size + ' / ' + parcels.length;
    $('#another').textContent = done ? '回到树下' : '再拆一个';
    box.setAttribute('aria-label','重读第' + (i+1) + '张纸条');
    box.classList.add('read');
    if (done) {
      hint.textContent = '十二份心意，都送给你';
      surprise.setAttribute('aria-label','随机重读一张纸条');
    } else {
      hint.textContent = '还有 ' + (parcels.length - seen.size) + ' 份悄悄话，等你拆开';
    }
    if (note.showModal) note.showModal();
    else {
      note.setAttribute('open','');
      document.body.classList.add('fallback');
    }
    opening = false;
  }, quiet.matches ? 0 : reread ? 280 : 595);
  setTimeout(() => box.classList.remove('opening'), quiet.matches ? 0 : 1140);
}

function next() {
  let options = parcels.map((_,i) => i).filter(i => !seen.has(i));
  if (!options.length) options = parcels.map((_,i) => i).filter(i => i !== current);
  reveal(options[Math.floor(Math.random()*options.length)]);
}
function closeNote() {
  if (note.close) note.close();
  else {
    note.removeAttribute('open');
    document.body.classList.remove('fallback');
  }
}
surprise.addEventListener('click', next);
$('#close').addEventListener('click',closeNote);
note.addEventListener('click', e => {
  if (e.target === note) closeNote();
});
$('#another').addEventListener('click', () => {
  closeNote();
  if (seen.size < parcels.length) next();
});

// Bulb locations along the three hand-drawn garlands.
const bulbs = [
  [468,255],[519,304],[595,322],[655,303],
  [307,556],[467,578],[537,561],[613,528],[684,481],[747,423],
  [236,787],[307,824],[474,866],[582,883],[695,890],[894,877],[970,848]
];
const sky = $('#flakes');
const tree = $('#lights');
const snow = sky.getContext('2d');
const light = tree.getContext('2d');
const doodle = $('#snow-doodle');
const sparkle = $('#glint');
const random = (lo,hi) => lo + Math.random()*(hi-lo);
let w, h, flakes, last=0, frame;

function makeGlow() {
  const s=document.createElement('canvas');
  s.width=s.height=100;
  const pen=s.getContext('2d');
  const paint=pen.createRadialGradient(50,50,0,50,50,50);
  for(const [r,color] of [[0,'#fffee1'],[.13,'#ffffd7'],[.23,'#ffdd5f'],[.43,'#ffc34588'],[1,'#ffb02c00']]) {
    paint.addColorStop(r,color);
  }
  pen.fillStyle=paint;
  pen.fillRect(0,0,100,100);
  return s;
}
const glow=makeGlow();
function measure() {
  w=sky.clientWidth;
  h=sky.clientHeight;
  const dpr=Math.min(devicePixelRatio || 1,2.5);
  sky.width=Math.round(w*dpr);
  sky.height=Math.round(h*dpr);
  snow.setTransform(dpr,0,0,dpr,0,0);
  tree.width=Math.round(tree.clientWidth*dpr);
  tree.height=Math.round(tree.clientHeight*dpr);
  light.setTransform(tree.width/1122,0,0,tree.height/1194,0,0);
  const count=Math.min(150,Math.max(45,Math.round(w*h/7900)));
  // Spread the snow across the page from the first frame.
  flakes=Array.from({length:count},(_,i)=>{
    const detail=i%5===2;
    const depth=Math.random();
    return {x:(i+Math.random())*w/count,y:((i*0.618+Math.random()*.085)%1)*h,
      size:detail ? 10+depth*10 : 1.5+depth*3,detail,
      alpha:detail ? random(.4,.64) : random(.29,.62),
      phase:random(0,Math.PI*2),speed:10+depth*17,lean:random(-4,4)};
  });
  draw(1,0);
}
function draw(t,dt) {
  snow.clearRect(0,0,w,h);
  const centerWidth=tree.clientWidth*.5;
  for(const flake of flakes) {
    const {phase,speed,size,detail}=flake;
    flake.x+=(flake.lean + Math.sin(t*.7+phase)*8)*dt;
    flake.y+=speed*dt;
    if(flake.y>h+size) {flake.y=-size;flake.x=Math.random()*w}
    if(flake.x<-size) flake.x=w+size;
    if(flake.x>w+size) flake.x=-size;
    const nearArt=Math.abs(flake.x-w/2)<centerWidth && Math.abs(flake.y-h/2)<h*.36;
    snow.globalAlpha=flake.alpha*(nearArt ? .25 : 1);
    if(detail && doodle.naturalWidth){
      snow.save();
      snow.translate(flake.x,flake.y);
      snow.rotate(phase+t*.18);
      snow.drawImage(doodle,-size/2,-size/2,size,size);
      snow.restore();
    } else {
      snow.fillStyle='#9bb6c1';
      snow.beginPath();
      snow.ellipse(flake.x,flake.y,size*.5,size*.46,phase,0,Math.PI*2);
      snow.fill();
    }
  }
  light.clearRect(0,0,1122,1194);
  bulbs.forEach(([x,y],i)=>{
    const wave=.5+.5*Math.sin(t*(1.7+i%3*.19)+i*2.47);
    const r=34+wave*28;
    light.globalAlpha=.49+.49*wave;
    light.drawImage(glow,x-r,y-r,2*r,2*r);
  });
  if(sparkle.naturalWidth) {
    [[337,171,62],[779,103,81],[879,444,54],[150,418,68],[1049,555,58]].forEach(([x,y,size],i)=>{
      const s=(.5+.5*Math.sin(t*1.74+i*2.16))**2;
      const d=size*(.62+.38*s);
      light.globalAlpha=.12+.78*s;
      light.drawImage(sparkle,x-d/2,y-d/2,d,d);
    });
  }
}
function animate(ms) {
  const delta=ms-last;
  if(delta>1000/32) {
    draw(ms/1000,Math.min(delta/1000,.06));
    last=ms;
  }
  frame=requestAnimationFrame(animate);
}
function loop() {
  cancelAnimationFrame(frame);
  if (!document.hidden && !quiet.matches) frame=requestAnimationFrame(animate);
  else draw(1,0);
}
measure();
if(window.ResizeObserver) {
  const observer = new ResizeObserver(measure);
  observer.observe($('.card'));
  observer.observe($('.tree'));
} else window.addEventListener('resize',measure);
document.addEventListener('visibilitychange',loop);
window.addEventListener('load',measure);
if (quiet.addEventListener) quiet.addEventListener('change',loop);
loop();
