const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const WIDTH = 1200;
const HEIGHT = 720;

// Subtle floating dust motes in the workshop lamp light
const dustMotes = Array.from({ length: 28 }, () => ({
  x: 240 + Math.random() * 720,
  y: 80 + Math.random() * 440,
  r: 0.8 + Math.random() * 1.8,
  vx: (Math.random() - 0.5) * 0.18,
  vy: -0.06 - Math.random() * 0.15,
  alpha: 0.15 + Math.random() * 0.35,
}));

// Steam puffs rising from the steam pump exhaust
const steamPuffs = Array.from({ length: 18 }, (_, i) => ({
  x: 865 + (Math.random() - 0.5) * 14,
  y: 350 - i * 10,
  r: 6 + Math.random() * 10,
  vy: -0.45 - Math.random() * 0.35,
  vx: (Math.random() - 0.5) * 0.25,
  alpha: 0.25 * (1 - i / 18),
}));

let time = 0;

function drawWallAndPlanks() {
  // Base wall gradient
  const wallGrad = ctx.createLinearGradient(0, 0, 0, 500);
  wallGrad.addColorStop(0, "#241710");
  wallGrad.addColorStop(1, "#352217");
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, WIDTH, 500);

  // Vertical wood-plank seams
  ctx.strokeStyle = "rgba(15, 8, 4, 0.45)";
  ctx.lineWidth = 2;
  for (let x = 80; x < WIDTH; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 500);
    ctx.stroke();
  }

  // Horizontal shelf / tool rail
  ctx.fillStyle = "#4b301f";
  ctx.fillRect(70, 145, WIDTH - 140, 14);
  ctx.fillStyle = "#2b1a10";
  ctx.fillRect(70, 159, WIDTH - 140, 5);
}

function drawHangingTools() {
  // Hanging guitar/violin body template silhouette on the left
  ctx.save();
  ctx.translate(210, 250);
  ctx.fillStyle = "#6c482c";
  ctx.strokeStyle = "#2a180d";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, -34, 34, 30, 0, 0, Math.PI * 2);
  ctx.ellipse(0, 32, 46, 40, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#2a180d";
  ctx.beginPath();
  ctx.arc(0, -72, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Hanging chisels & gouges
  const chiselX = [360, 405, 450, 495];
  chiselX.forEach((x, idx) => {
    const bladeLen = 46 + (idx % 2) * 14;
    // Handle
    ctx.fillStyle = "#7b4b2a";
    ctx.fillRect(x - 6, 158, 12, 42);
    // Ferrule
    ctx.fillStyle = "#b59b6d";
    ctx.fillRect(x - 5, 200, 10, 6);
    // Steel blade
    ctx.fillStyle = "#9aa3ab";
    ctx.fillRect(x - 3, 206, 6, bladeLen);
  });

  // Hanging hand saw on the right
  ctx.save();
  ctx.translate(970, 165);
  ctx.fillStyle = "#8d969e";
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.lineTo(18, 0);
  ctx.lineTo(10, 145);
  ctx.lineTo(-8, 145);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#6e3f22";
  ctx.fillRect(-18, -26, 38, 28);
  ctx.restore();
}

function drawWorkbench() {
  // Workbench top surface
  const benchGrad = ctx.createLinearGradient(0, 500, 0, HEIGHT);
  benchGrad.addColorStop(0, "#6d472c");
  benchGrad.addColorStop(0.2, "#593822");
  benchGrad.addColorStop(1, "#3b2415");
  ctx.fillStyle = benchGrad;
  ctx.fillRect(0, 500, WIDTH, HEIGHT - 500);

  // Front edge bevel
  ctx.fillStyle = "#7d5335";
  ctx.fillRect(0, 500, WIDTH, 8);
  ctx.fillStyle = "#26150c";
  ctx.fillRect(0, 508, WIDTH, 4);

  // Subtle wood grain lines on bench
  ctx.strokeStyle = "rgba(42, 24, 12, 0.28)";
  ctx.lineWidth = 1.5;
  for (let y = 532; y < HEIGHT; y += 26) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(320, y - 4, 780, y + 5, WIDTH, y - 2);
    ctx.stroke();
  }
}

function drawOverheadLamp() {
  // Warm cone of light from overhead lamp
  const glow = ctx.createRadialGradient(WIDTH / 2, 40, 20, WIDTH / 2, 260, 520);
  glow.addColorStop(0, "rgba(255, 214, 145, 0.26)");
  glow.addColorStop(0.55, "rgba(255, 184, 102, 0.10)");
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Lamp shade
  ctx.fillStyle = "#2b302b";
  ctx.beginPath();
  ctx.moveTo(WIDTH / 2 - 75, 42);
  ctx.lineTo(WIDTH / 2 + 75, 42);
  ctx.lineTo(WIDTH / 2 + 45, 12);
  ctx.lineTo(WIDTH / 2 - 45, 12);
  ctx.closePath();
  ctx.fill();

  // Cord
  ctx.strokeStyle = "#121212";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(WIDTH / 2, 0);
  ctx.lineTo(WIDTH / 2, 12);
  ctx.stroke();
}

function updateAndDrawDust() {
  ctx.fillStyle = "#ffe5b4";
  for (const mote of dustMotes) {
    mote.x += mote.vx;
    mote.y += mote.vy;
    if (mote.y < 70) {
      mote.y = 500;
      mote.x = 240 + Math.random() * 720;
    }
    ctx.globalAlpha = mote.alpha;
    ctx.beginPath();
    ctx.arc(mote.x, mote.y, mote.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawPipes() {
  ctx.save();
  // Main horizontal copper pipe along upper wall
  const pipeGrad = ctx.createLinearGradient(0, 96, 0, 114);
  pipeGrad.addColorStop(0, "#7a4a2a");
  pipeGrad.addColorStop(0.45, "#c9834b");
  pipeGrad.addColorStop(1, "#5c331a");

  ctx.fillStyle = pipeGrad;
  ctx.fillRect(0, 96, WIDTH, 18);

  // Vertical drop pipe to steam pump
  const vPipeGrad = ctx.createLinearGradient(855, 0, 875, 0);
  vPipeGrad.addColorStop(0, "#5c331a");
  vPipeGrad.addColorStop(0.45, "#c9834b");
  vPipeGrad.addColorStop(1, "#7a4a2a");
  ctx.fillStyle = vPipeGrad;
  ctx.fillRect(855, 105, 20, 260);

  // Pipe flanges & joints
  ctx.fillStyle = "#8a5a36";
  [180, 420, 680, 865, 1040].forEach((x) => {
    ctx.fillRect(x - 6, 92, 12, 26);
  });
  ctx.fillRect(850, 180, 30, 10);
  ctx.fillRect(850, 280, 30, 10);

  // Brass valve wheel on vertical pipe
  ctx.strokeStyle = "#b84a39";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(845, 235, 14, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawGear(cx, cy, outerR, teeth, angle, color, innerColor) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.strokeStyle = "#2b1c10";
  ctx.lineWidth = 2;

  const innerR = outerR - 8;
  ctx.beginPath();
  for (let i = 0; i < teeth * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / teeth;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner hub
  ctx.fillStyle = innerColor;
  ctx.beginPath();
  ctx.arc(0, 0, outerR * 0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Center axle
  ctx.fillStyle = "#3a2d24";
  ctx.beginPath();
  ctx.arc(0, 0, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawGears() {
  drawGear(735, 395, 42, 12, time * 0.8, "#b58947", "#6e4e23");
  drawGear(798, 432, 28, 8, -time * 1.2 + 0.3, "#8f6b38", "#4d3619");
  drawGear(680, 440, 24, 8, -time * 1.4, "#9aa3ab", "#4e565e");
}

function drawWoodenTables() {
  // Secondary wooden side table on the left
  ctx.save();
  ctx.fillStyle = "#5a3821";
  ctx.fillRect(65, 430, 190, 16);
  ctx.fillStyle = "#3d2414";
  ctx.fillRect(82, 446, 16, 62);
  ctx.fillRect(222, 446, 16, 62);
  ctx.restore();
}

function drawSteamPumpAndGlass() {
  const pistonOffset = Math.sin(time * 3.2) * 14;

  ctx.save();
  // Cast-iron base on workbench
  ctx.fillStyle = "#2f3337";
  ctx.fillRect(790, 476, 175, 24);

  // Brass boiler / cylinder
  const cylGrad = ctx.createLinearGradient(835, 0, 895, 0);
  cylGrad.addColorStop(0, "#6b4724");
  cylGrad.addColorStop(0.5, "#d49b54");
  cylGrad.addColorStop(1, "#59391b");
  ctx.fillStyle = cylGrad;
  ctx.fillRect(835, 365, 60, 111);

  // Glass sight-chamber / pressure dome next to pump
  ctx.fillStyle = "rgba(170, 220, 235, 0.22)";
  ctx.strokeStyle = "rgba(220, 245, 255, 0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(910, 385, 40, 91, 14);
  ctx.fill();
  ctx.stroke();

  // Glass highlight
  ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(918, 396);
  ctx.lineTo(918, 464);
  ctx.stroke();

  // Animated water/steam level inside glass
  const levelY = 440 + Math.sin(time * 2.5) * 4;
  ctx.fillStyle = "rgba(120, 195, 220, 0.35)";
  ctx.fillRect(912, levelY, 36, 474 - levelY);

  // Reciprocating piston rod
  ctx.fillStyle = "#b8c0c7";
  ctx.fillRect(805, 420 + pistonOffset, 30, 8);
  ctx.fillStyle = "#7a828a";
  ctx.fillRect(796, 412 + pistonOffset, 12, 24);
  ctx.restore();
}

function updateAndDrawSteam() {
  ctx.save();
  for (const puff of steamPuffs) {
    puff.y += puff.vy;
    puff.x += puff.vx;
    puff.r += 0.08;
    puff.alpha -= 0.0025;
    if (puff.alpha <= 0 || puff.y < 180) {
      puff.x = 865 + (Math.random() - 0.5) * 10;
      puff.y = 355;
      puff.r = 5 + Math.random() * 5;
      puff.alpha = 0.28;
    }
    ctx.fillStyle = `rgba(235, 240, 245, ${puff.alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(puff.x, puff.y, puff.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawTitleBadge() {
  ctx.save();
  ctx.fillStyle = "rgba(20, 12, 8, 0.65)";
  ctx.strokeStyle = "#6e4b30";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(24, 22, 260, 56, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#f4e3c8";
  ctx.font = "bold 20px Georgia, serif";
  ctx.fillText("Luthier Hypsometer", 40, 48);

  ctx.fillStyle = "#c9a87c";
  ctx.font = "13px Georgia, serif";
  ctx.fillText("Hypsometer Machine • Phase 3", 40, 68);
  ctx.restore();
}

function drawHypsometerMachine() {
  const pulse = Math.sin(time * 2.2);
  const tempC = 98.4 + pulse * 1.8;
  const pressureKpa = 101.3 + pulse * 6.5;
  const needleAngle = -Math.PI * 0.75 + ((pressureKpa - 90) / 30) * (Math.PI * 1.5);

  ctx.save();

  // Machine base plate on workbench
  ctx.fillStyle = "#26292d";
  ctx.fillRect(360, 478, 250, 22);
  ctx.fillStyle = "#484e54";
  ctx.fillRect(370, 470, 230, 8);

  // Heating chamber (lower firebox with glowing embers & flame)
  ctx.fillStyle = "#1f1d1c";
  ctx.strokeStyle = "#5c4330";
  ctx.lineWidth = 2;
  ctx.fillRect(405, 408, 120, 62);
  ctx.strokeRect(405, 408, 120, 62);

  // Heating chamber viewing window & glow
  const fireGlow = ctx.createRadialGradient(465, 444, 6, 465, 444, 48);
  fireGlow.addColorStop(0, "rgba(255, 220, 110, 0.95)");
  fireGlow.addColorStop(0.5, "rgba(255, 110, 30, 0.75)");
  fireGlow.addColorStop(1, "rgba(120, 20, 5, 0.15)");
  ctx.fillStyle = fireGlow;
  ctx.beginPath();
  ctx.roundRect(425, 422, 80, 34, 8);
  ctx.fill();

  // Animated flame tongues
  ctx.fillStyle = "rgba(255, 235, 150, 0.85)";
  for (let i = 0; i < 3; i++) {
    const fx = 442 + i * 22;
    const fh = 14 + Math.sin(time * 8 + i * 2) * 4;
    ctx.beginPath();
    ctx.moveTo(fx - 7, 452);
    ctx.quadraticCurveTo(fx, 452 - fh, fx + 7, 452);
    ctx.fill();
  }

  // Main brass hypsometer boiler / steam column above heating chamber
  const boilerGrad = ctx.createLinearGradient(415, 0, 515, 0);
  boilerGrad.addColorStop(0, "#6e4923");
  boilerGrad.addColorStop(0.45, "#dba45c");
  boilerGrad.addColorStop(1, "#593818");
  ctx.fillStyle = boilerGrad;
  ctx.fillRect(415, 285, 100, 123);

  // Upper glass condenser / hypsometer dome
  ctx.fillStyle = "rgba(175, 225, 240, 0.25)";
  ctx.strokeStyle = "rgba(225, 245, 255, 0.65)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(432, 205, 66, 80, 18);
  ctx.fill();
  ctx.stroke();

  // Thermometer stem inside glass dome
  ctx.fillStyle = "#d9e2e8";
  ctx.fillRect(462, 218, 6, 56);
  ctx.fillStyle = "#d93829";
  ctx.fillRect(463, 238 - pulse * 5, 4, 34 + pulse * 5);

  // Connecting pipe from boiler to pressure gauge
  ctx.strokeStyle = "#b87b3e";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(515, 325);
  ctx.lineTo(565, 325);
  ctx.lineTo(565, 295);
  ctx.stroke();

  // Pressure Gauge dial
  const gx = 565;
  const gy = 262;
  ctx.fillStyle = "#c9924b";
  ctx.beginPath();
  ctx.arc(gx, gy, 36, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#f5ecd8";
  ctx.beginPath();
  ctx.arc(gx, gy, 29, 0, Math.PI * 2);
  ctx.fill();

  // Gauge ticks
  ctx.strokeStyle = "#3a2c20";
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 8; i++) {
    const a = -Math.PI * 0.75 + (i / 8) * (Math.PI * 1.5);
    ctx.beginPath();
    ctx.moveTo(gx + Math.cos(a) * 21, gy + Math.sin(a) * 21);
    ctx.lineTo(gx + Math.cos(a) * 27, gy + Math.sin(a) * 27);
    ctx.stroke();
  }

  // Gauge needle
  ctx.strokeStyle = "#b8291e";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(gx, gy);
  ctx.lineTo(gx + Math.cos(needleAngle) * 22, gy + Math.sin(needleAngle) * 22);
  ctx.stroke();

  ctx.fillStyle = "#2b2118";
  ctx.beginPath();
  ctx.arc(gx, gy, 4, 0, Math.PI * 2);
  ctx.fill();

  // Live Values Readout Plaque
  ctx.fillStyle = "rgba(20, 13, 9, 0.82)";
  ctx.strokeStyle = "#8a623b";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(535, 345, 135, 82, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#e8d5b7";
  ctx.font = "bold 12px Georgia, serif";
  ctx.fillText("HYPSOMETER", 547, 365);

  ctx.fillStyle = "#f2b866";
  ctx.font = "13px monospace";
  ctx.fillText(`TEMP: ${tempC.toFixed(1)} C`, 547, 388);
  ctx.fillText(`PRES: ${pressureKpa.toFixed(1)} kPa`, 547, 410);

  ctx.restore();
}

function render() {
  time += 0.016;
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  drawWallAndPlanks();
  drawPipes();
  drawHangingTools();
  drawGears();
  drawWoodenTables();
  drawWorkbench();
  drawHypsometerMachine();
  drawSteamPumpAndGlass();
  updateAndDrawSteam();
  drawOverheadLamp();
  updateAndDrawDust();
  drawTitleBadge();

  requestAnimationFrame(render);
}

render();
