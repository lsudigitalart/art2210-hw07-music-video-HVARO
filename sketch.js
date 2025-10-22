let t = 0;
let barcount = 64
let mySong;
let fft; 
let spectrum = [];
let bubbles = [];
const maxBubbles = 120;

function preload() {
  mySong = loadSound('Kid2Will - Fire aura.mp3');
}

function setup() {
  createCanvas(400, 400);
  colorMode(HSB, 360, 255, 255, 255); 
  fft = new p5.FFT(0.9, barcount); 
  noStroke();
}

function draw() {
  background(0);

  spectrum = fft.analyze();

  const avg = spectrum.reduce((a, b) => a + b, 0) / (spectrum.length || 1);

  const spawnProb = map(avg, 0, 255, 0.01, 0.45);
  if (random() < spawnProb) {
    spawnBubble(avg);
  }

  updateBubbles();

  push();
  translate(width / 2, height / 2);

  const barWidth = width / barcount;
  const totalWidth = barWidth * barcount;
  const startX = -totalWidth / 2;

  const posAmps = new Array(barcount);
  let left = Math.floor((barcount - 1) / 2);
  let right = Math.ceil((barcount - 1) / 2);
  let k = 0;
  while (left >= 0 || right < barcount) {
    if (right < barcount) posAmps[right++] = spectrum[k++] || 0;
    if (left >= 0) posAmps[left--] = spectrum[k++] || 0;
  }

  for (let s = 0; s < barcount; s++) {
    const amp = posAmps[s];
    const h = map(amp, 0, 255, 2, height / 2);
    const x = startX + s * barWidth;

    const hue = map(s, 0, barcount, 0, 35);
    const bright = map(amp, 0, 255, 50, 255);
    fill(hue, bright, bright, 200);

    rect(x, -h / 2, barWidth - 1, h);
  }

  pop();

}

function mousePressed() {
  mySong.play();
}

function spawnBubble(avgLevel) {
  const x = random(20, width - 20);
  const y = height + random(6, 24);

  const size = random(0.6, 1.4) * map(avgLevel, 0, 255, 6, 48);
  const speed = map(avgLevel, 0, 255, 0.6, 3.5) * random(0.6, 1.2);

  const hue = random(18, 40);

  bubbles.push(new Bubble(x, y, size, speed, hue, random(0.6, 0.95)));

  if (bubbles.length > maxBubbles) bubbles.shift();
}

function updateBubbles() {
  push();
  drawingContext.shadowBlur = 20;
  drawingContext.shadowColor = 'rgba(255,140,0,0.45)';
  drawingContext.globalCompositeOperation = 'lighter';

  for (let i = bubbles.length - 1; i >= 0; i--) {
    const b = bubbles[i];
    b.update();
    b.draw();
    if (b.isDead()) bubbles.splice(i, 1);
  }

  drawingContext.shadowBlur = 0;
  drawingContext.shadowColor = 'rgba(0,0,0,0)';
  drawingContext.globalCompositeOperation = 'source-over';
  pop();
}

class Bubble {
  constructor(x, y, size, speed, hue, alpha) {
    this.x = x;
    this.y = y;
    this.size = size;
    this.speed = speed;
    this.hue = hue;
    this.alpha = alpha; 
    this.xOffset = random(1000);
    this.lifeDecay = random(0.0008, 0.0025);
    this.drift = random(-0.5, 0.5);
  }

  update() {
    this.y -= this.speed;
    this.x += sin((frameCount + this.xOffset) * 0.01) * 0.6 + this.drift * 0.2;
    this.alpha -= this.lifeDecay;
  }

  draw() {
    noStroke();
  
    fill(this.hue, 200, 255, constrain(this.alpha * 255, 0, 255));
    ellipse(this.x, this.y, this.size);
  }

  isDead() {
    return (this.y + this.size * 0.5 < 0) || (this.alpha <= 0.02);
  }
}
