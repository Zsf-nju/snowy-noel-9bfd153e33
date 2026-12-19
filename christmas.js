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
// Parcel artwork, horizontal center, height above the snow, width, angle and lid seam.
const layout = [
  [7,16,26,14.6,-7,35.9], [1,33.5,27,20.8,2,48.8], [3,51,20,18,-3,44.1],
  [2,67.8,30,19.8,5,48.1], [11,85.2,26,18,7,46.9],
  [8,7.6,9,15.6,-4,49.8], [4,21.4,4.5,13.3,4,47.5], [9,34,0,14.3,-6,46.6],
  [5,50,1,20,0,56.4], [6,65.5,0,13.3,4,46.8],
  [12,79.2,3,15.7,-5,48], [10,93.2,9,13.3,4,48]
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
  const src = './art/parcel-' + art + '.webp';
  gift.type = 'button';
  gift.className = 'parcel';
  gift.setAttribute('aria-haspopup','dialog');
  gift.setAttribute('aria-label','拆开第' + (i+1) + '份礼盒');
  gift.style.cssText = '--x:'+x+'%;--y:'+y+'%;--w:'+width+'%;--tilt:'+tilt+'deg;--seam:'+seam+'%';
  gift.innerHTML = '<div class="wrap"><img class="base" alt="" src="'+src+'"><img class="cap" alt="" src="'+src+'">' +
    '<span class="heart"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C8 17 1 13 1 7.8 1 1.8 8 0 12 6c4-6 11-4.2 11 1.8C23 13 16 17 12 21Z"/></svg></span></div>';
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

// Coordinates from the strands in the original 1145 by 1374 illustration.
const bulbs = [
 [646,216],[566,237],[542,250],[653,263],[500,268],[476,278],[688,279],[426,314],[695,333],
 [419,373],[743,382],[724,387],[441,397],[703,412],[471,412],[645,423],[494,424],[567,429],[628,431],[539,434],[520,451],[324,472],
 [310,537],[338,559],[812,583],[362,571],[383,586],[412,586],[786,590],[444,608],[765,613],[691,607],[487,620],[729,624],[513,637],[560,634],[627,646],[594,638],
 [292,704],[323,737],[357,734],[928,788],[206,789],[806,800],[755,810],[719,813],[391,832],[663,846],[433,852],[900,844],[589,854],[196,858],[512,863],[485,867],
 [158,909],[226,935],[964,960],[890,971],[464,995],[748,1001],[854,1001],[817,1011],[364,1026],[396,1035],[334,1033],
 [620,1111],[1016,1114],[664,1168],[512,1167],[122,1172],[180,1182],[944,1196],[704,1186],[233,1191],[470,1198],[752,1205],[876,1228],[382,1224],[806,1230],[269,1227],[419,1224]
];
const sky = $('#flakes');
const tree = $('#lights');
const snow = sky.getContext('2d');
const light = tree.getContext('2d');
let w, h, flakes;
const random = (min,max) => min + Math.random() * (max - min);
const twoPi = 2*Math.PI;
function sprite(stops) {
  const s=document.createElement('canvas');
  s.width=s.height=96;
  const c=s.getContext('2d');
  const paint=c.createRadialGradient(48,48,0,48,48,48);
  stops.forEach(([radius,col])=>paint.addColorStop(radius,col));
  c.fillStyle=paint;
  c.fillRect(0,0,96,96);
  return s;
}
const gold=sprite([[0,'#fff'],[.045,'#fffde9'],[.1,'#ffef9d'],[.21,'#ffbf32bb'],[.44,'#ff9e2555'],[1,'#ff8c1400']]);
const flurry=sprite([[0,'#fff'],[.2,'#fff'],[.43,'#e1f7fff2'],[.62,'#e1f5ff44'],[1,'#dcefff00']]);
const mist=sprite([[0,'#ffffffee'],[.55,'#e8f7ff81'],[1,'#d5eaff00']]);

function measure() {
  w = sky.clientWidth;
  h = sky.clientHeight;
  const dpr=Math.min(devicePixelRatio || 1,2);
  sky.width=Math.round(w*dpr);
  sky.height=Math.round(h*dpr);
  snow.setTransform(dpr,0,0,dpr,0,0);
  tree.width=Math.round(tree.clientWidth*dpr);
  tree.height=Math.round(tree.clientHeight*dpr);
  light.setTransform(tree.width/1145,0,0,tree.height/1374,0,0);
  light.globalCompositeOperation='lighter';
  const count = Math.min(440,Math.max(120,w*h/2650));
  flakes = Array.from({length: count}, () => {
    const depth=Math.random()**2;
    return {x:random(0,w),y:random(0,h),size:1.9+depth*(w<600 ? 6 : 8.7),
      alpha:random(.38,.99),phase:random(0,twoPi),speed:16+depth*44,
      blur:depth>.82, lean:random(-12,8)};
  });
  draw(1,0);
}
function draw(t,dt) {
  snow.clearRect(0,0,w,h);
  for (const flake of flakes) {
    const {phase, speed, size, blur} = flake;
    flake.x += (flake.lean + Math.sin(t*.84+phase)*13)*dt;
    flake.y += speed*dt;
    if (flake.y>h+size) {flake.y=-size;flake.x=Math.random()*w}
    if (flake.x < -size) flake.x=w+size;
    if (flake.x>w+size) flake.x=-size;
    const fade=Math.min(1,Math.max(0, (.89-flake.y/h)*6));
    snow.globalAlpha=flake.alpha*fade*(.85+.15*Math.sin(phase+t*1.9));
    snow.drawImage(blur ? mist : flurry,flake.x,flake.y,size,size);
  }
  light.clearRect(0,0,1145,1374);
  bulbs.forEach(([x,y],i)=>{
    const wave=.5+.5*Math.sin(t*(1.7+i%4*.42)+i*2.06);
    const radius=28+wave*35;
    light.globalAlpha=.12+.82*wave**2;
    light.drawImage(gold,x-radius,y-radius,2*radius,2*radius);
    const glint=Math.max(0,Math.sin(t*1.6+i*4.68))**36;
    if(glint>.03){
      light.globalAlpha=glint*.9;
      light.drawImage(gold,x-5,y-63,10,126);
      light.drawImage(gold,x-50,y-4,100,8);
    }
  });
}
const sparks = [[6,33,11],[12,44,7],[25,13,8],[26,39,14],[19,28,6],[34,24,13],[31,54,6],[42,5,6],[61,24,10],[70,35,8],[76,13,12],[78,45,9],[84,25,19],[92,32,8],[94,12,6],[8,8,6],[38,34,5],[66,53,12]];
for (const [x,y,width] of sparks) {
  const star=document.createElement('i');
  star.style.cssText='left:'+x+'%;top:'+y+'%;width:min('+width+'px,'+width/6+'vw);animation-delay:-'+random(0,6)+'s';
  $('.starfield').append(star);
}
let last=0,frame;
function animate(ms) {
  const delta=ms-last;
  if (delta>1000/32) {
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
new ResizeObserver(measure).observe($('.card'));
document.addEventListener('visibilitychange',loop);
if (quiet.addEventListener) quiet.addEventListener('change',loop);
loop();
