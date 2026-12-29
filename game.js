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

// Interactive machine state (Phase 4)
const state = {
  burnerOn: true,
  heatLevel: 0.65, // 0.0 to 1.0
  pumpActive: true,
  gearBoost: false,
  temperature: 98.4,
  pressure: 101.3,
  hoveredPart: null,
  elevation: 500, // meters (0m to 3000m)
  measuring: false,
  measureProgress: 0, // 0 to 100
  measuredElevation: null,
};

const interactiveParts = [
  { id: "shaft", label: "Elevation Shaft (Click / M to Measure)", x: 1055, y: 120, w: 95, h: 380 },
  { id: "glassTube", label: "Glass Tube (Click / T to Heat)", x: 432, y: 205, w: 66, h: 80 },
  { id: "burner", label: "Heating Chamber (Click / H)", x: 405, y: 408, w: 120, h: 62 },
  { id: "valve", label: "Steam Valve (Click / V)", x: 825, y: 215, w: 40, h: 40 },
  { id: "pump", label: "Steam Pump (Click / P)", x: 790, y: 365, w: 175, h: 135 },
  { id: "gears", label: "Gear Drive (Click / G)", x: 655, y: 355, w: 170, h: 110 },
];

// Boiling bubbles inside the glass hypsometer tube (Phase 5)
const boilingBubbles = Array.from({ length: 14 }, () => ({
  x: 440 + Math.random() * 50,
  y: 278 - Math.random() * 45,
  r: 1.5 + Math.random() * 2.5,
  vy: 0.5 + Math.random() * 0.9,
}));

function getCanvasCoords(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * WIDTH,
    y: ((e.clientY - rect.top) / rect.height) * HEIGHT,
  };
}

function findHoveredPart(x, y) {
  return interactiveParts.find(
    (p) => x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h
  ) || null;
}

function activatePart(partId) {
  if (partId === "glassTube") {
    state.burnerOn = true;
    state.heatLevel = Math.min(1, state.heatLevel + 0.25);
    state.temperature = Math.min(120, state.temperature + 4);
  } else if (partId === "burner") {
    state.burnerOn = !state.burnerOn;
  } else if (partId === "pump") {
    // Clicking pump increases pressure and ensures pump is active
    state.pumpActive = true;
    state.pressure = Math.min(130, state.pressure + 6);
  } else if (partId === "valve") {
    // Release steam pressure
    state.pressure = Math.max(90, state.pressure - 10);
  } else if (partId === "gears") {
    state.gearBoost = !state.gearBoost;
  } else if (partId === "shaft") {
    state.measuring = true;
    state.measureProgress = 0;
  }
}

canvas.addEventListener("mousemove", (e) => {
  const { x, y } = getCanvasCoords(e);
  state.hoveredPart = findHoveredPart(x, y);
  canvas.style.cursor = state.hoveredPart ? "pointer" : "default";
});

canvas.addEventListener("click", (e) => {
  const { x, y } = getCanvasCoords(e);
  const part = findHoveredPart(x, y);
  if (part) activatePart(part.id);
});

window.addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();
  if (key === "h" || e.code === "Space") {
    e.preventDefault();
    activatePart("burner");
  } else if (key === "p") {
    activatePart("pump");
  } else if (key === "v" || key === "-" || key === "[") {
    activatePart("valve");
  } else if (key === "e" || key === "=" || key === "+" || key === "]") {
    state.pressure = Math.min(130, state.pressure + 6);
  } else if (key === "g") {
    activatePart("gears");
  } else if (key === "t") {
    activatePart("glassTube");
  } else if (key === "m") {
    activatePart("shaft");
  } else if (key === "w") {
    state.elevation = Math.min(3000, state.elevation + 250);
    state.measuredElevation = null;
  } else if (key === "s") {
    state.elevation = Math.max(0, state.elevation - 250);
    state.measuredElevation = null;
  } else if (e.key === "ArrowUp") {
    e.preventDefault();
    state.heatLevel = Math.min(1, state.heatLevel + 0.1);
    state.burnerOn = true;
  } else if (e.key === "ArrowDown") {
    e.preventDefault();
    state.heatLevel = Math.max(0.1, state.heatLevel - 0.1);
  }
});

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
  const speed = state.pumpActive ? (state.gearBoost ? 2.2 : 1.0) : 0.05;
  const t = time * speed;
  drawGear(735, 395, 42, 12, t * 0.8, "#b58947", "#6e4e23");
  drawGear(798, 432, 28, 8, -t * 1.2 + 0.3, "#8f6b38", "#4d3619");
  drawGear(680, 440, 24, 8, -t * 1.4, "#9aa3ab", "#4e565e");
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
  const pumpSpeed = state.pumpActive ? (state.gearBoost ? 5.2 : 3.2) : 0;
  const pistonOffset = state.pumpActive ? Math.sin(time * pumpSpeed) * 14 : 0;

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
  ctx.fillText("Elevation & Shafts • Phase 7", 40, 68);
  ctx.restore();
}

function drawControlsHint() {
  ctx.save();
  ctx.fillStyle = "rgba(20, 12, 8, 0.72)";
  ctx.strokeStyle = "#5c3e26";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(24, HEIGHT - 54, 650, 34, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#d9c2a3";
  ctx.font = "12px monospace";
  ctx.fillText(
    "Click parts or keys: [H] Burner [T] Heat [E/+] +Press [V/-] Vent [W/S] Shaft [M] Measure",
    38,
    HEIGHT - 33
  );

  if (state.hoveredPart) {
    ctx.strokeStyle = "rgba(255, 215, 130, 0.85)";
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(
      state.hoveredPart.x,
      state.hoveredPart.y,
      state.hoveredPart.w,
      state.hoveredPart.h
    );
    ctx.setLineDash([]);

    ctx.fillStyle = "#ffe2a8";
    ctx.font = "bold 12px Georgia, serif";
    ctx.fillText(
      state.hoveredPart.label,
      state.hoveredPart.x,
      state.hoveredPart.y - 8
    );
  }
  ctx.restore();
}

function updateSimulation() {
  const targetTemp = state.burnerOn ? 75 + state.heatLevel * 45 : 24;
  state.temperature += (targetTemp - state.temperature) * 0.02;

  const targetPressure = state.burnerOn
    ? 95 + state.heatLevel * 22 + (state.pumpActive ? 3 : 0)
    : 92;
  state.pressure += (targetPressure - state.pressure) * 0.025;

  if (state.measuring) {
    const rate = state.burnerOn ? 0.9 : 0.35;
    state.measureProgress = Math.min(100, state.measureProgress + rate);
    if (state.measureProgress >= 100) {
      state.measuring = false;
      state.measuredElevation = state.elevation;
    }
  }
}

function drawVerticalShaft() {
  const sx = 1070;
  const sy = 125;
  const sw = 68;
  const sh = 370;

  ctx.save();
  // Shaft frame
  ctx.fillStyle = "#1b1410";
  ctx.strokeStyle = "#6e4b30";
  ctx.lineWidth = 3;
  ctx.fillRect(sx, sy, sw, sh);
  ctx.strokeRect(sx, sy, sw, sh);

  // Height markers (0m at bottom to 3000m at top)
  ctx.fillStyle = "#c9a87c";
  ctx.font = "11px monospace";
  for (let m = 0; m <= 3000; m += 500) {
    const ratio = m / 3000;
    const my = sy + sh - 16 - ratio * (sh - 32);
    ctx.strokeStyle = "#8a623b";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(sx + 4, my);
    ctx.lineTo(sx + 16, my);
    ctx.stroke();
    ctx.fillText(`${m}m`, sx + 20, my + 4);
  }

  // Current elevation carriage
  const elevRatio = state.elevation / 3000;
  const cy = sy + sh - 16 - elevRatio * (sh - 32);
  ctx.fillStyle = "#dba45c";
  ctx.fillRect(sx + 2, cy - 5, 16, 10);

  // Measurement progress bar below shaft
  ctx.fillStyle = "rgba(20, 12, 8, 0.85)";
  ctx.strokeStyle = "#8a623b";
  ctx.lineWidth = 1.5;
  ctx.fillRect(sx - 18, sy + sh + 14, 108, 44);
  ctx.strokeRect(sx - 18, sy + sh + 14, 108, 44);

  ctx.fillStyle = "#e8d5b7";
  ctx.font = "11px monospace";
  if (state.measuring) {
    ctx.fillText(`MEASURING ${Math.floor(state.measureProgress)}%`, sx - 12, sy + sh + 30);
    ctx.fillStyle = "#4caf50";
    ctx.fillRect(sx - 12, sy + sh + 38, (state.measureProgress / 100) * 96, 8);
  } else if (state.measuredElevation !== null) {
    ctx.fillStyle = "#90ee90";
    ctx.fillText(`ELEV: ${state.measuredElevation}m`, sx - 12, sy + sh + 32);
    ctx.fillStyle = "#c9a87c";
    ctx.fillText("DONE [M]", sx - 12, sy + sh + 48);
  } else {
    ctx.fillText(`ALT: ${state.elevation}m`, sx - 12, sy + sh + 32);
    ctx.fillStyle = "#f2b866";
    ctx.fillText("PRESS [M]", sx - 12, sy + sh + 48);
  }
  ctx.restore();
}

function drawHypsometerMachine() {
  const tempC = state.temperature;
  const pressureKpa = state.pressure;
  const clampedP = Math.max(90, Math.min(125, pressureKpa));
  const needleAngle = -Math.PI * 0.75 + ((clampedP - 90) / 35) * (Math.PI * 1.5);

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
  if (state.burnerOn) {
    const fireGlow = ctx.createRadialGradient(465, 444, 6, 465, 444, 48);
    fireGlow.addColorStop(0, `rgba(255, 220, 110, ${0.65 + state.heatLevel * 0.35})`);
    fireGlow.addColorStop(0.5, `rgba(255, 110, 30, ${0.45 + state.heatLevel * 0.35})`);
    fireGlow.addColorStop(1, "rgba(120, 20, 5, 0.15)");
    ctx.fillStyle = fireGlow;
    ctx.beginPath();
    ctx.roundRect(425, 422, 80, 34, 8);
    ctx.fill();

    // Animated flame tongues
    ctx.fillStyle = "rgba(255, 235, 150, 0.85)";
    for (let i = 0; i < 3; i++) {
      const fx = 442 + i * 22;
      const fh = (10 + state.heatLevel * 8) + Math.sin(time * 8 + i * 2) * 4;
      ctx.beginPath();
      ctx.moveTo(fx - 7, 452);
      ctx.quadraticCurveTo(fx, 452 - fh, fx + 7, 452);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = "#120f0d";
    ctx.beginPath();
    ctx.roundRect(425, 422, 80, 34, 8);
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
  const isBoiling = tempC >= 98;
  ctx.fillStyle = isBoiling
    ? "rgba(255, 200, 145, 0.30)"
    : "rgba(175, 225, 240, 0.25)";
  ctx.strokeStyle = isBoiling
    ? "rgba(255, 220, 165, 0.85)"
    : "rgba(225, 245, 255, 0.65)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(432, 205, 66, 80, 18);
  ctx.fill();
  ctx.stroke();

  // Liquid inside glass tube
  ctx.fillStyle = isBoiling
    ? "rgba(240, 180, 110, 0.38)"
    : "rgba(120, 195, 220, 0.32)";
  ctx.fillRect(434, 246, 62, 37);

  // Boiling bubbles animation when temperature >= 98 C
  if (tempC >= 90) {
    const intensity = Math.min(1, (tempC - 90) / 15);
    ctx.fillStyle = `rgba(255, 250, 235, ${0.4 + intensity * 0.45})`;
    for (const b of boilingBubbles) {
      b.y -= b.vy * (0.5 + intensity * 1.4);
      b.x += Math.sin(time * 8 + b.y) * 0.3;
      if (b.y < 246) {
        b.y = 280;
        b.x = 440 + Math.random() * 50;
      }
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r * (0.7 + intensity * 0.5), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Thermometer stem inside glass dome
  const mercuryH = Math.max(8, Math.min(50, ((tempC - 20) / 100) * 50));
  ctx.fillStyle = "#d9e2e8";
  ctx.fillRect(462, 218, 6, 56);
  ctx.fillStyle = "#d93829";
  ctx.fillRect(463, 272 - mercuryH, 4, mercuryH);

  // Boiling status label above glass tube
  if (isBoiling) {
    ctx.fillStyle = "#ffd27d";
    ctx.font = "bold 11px monospace";
    ctx.fillText("BOILING!", 438, 198);
  }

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
  const highPressure = pressureKpa >= 115;
  const warningFlash = highPressure && Math.sin(time * 10) > 0;

  ctx.fillStyle = warningFlash ? "#d93829" : "#c9924b";
  ctx.beginPath();
  ctx.arc(gx, gy, 36, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#f5ecd8";
  ctx.beginPath();
  ctx.arc(gx, gy, 29, 0, Math.PI * 2);
  ctx.fill();

  // Red danger zone arc on gauge (115-125 kPa)
  ctx.strokeStyle = "#d93829";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(gx, gy, 25, Math.PI * 0.32, Math.PI * 0.75);
  ctx.stroke();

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
  ctx.fillStyle = highPressure ? "#ff6b5b" : "#f2b866";
  ctx.fillText(`PRES: ${pressureKpa.toFixed(1)} kPa`, 547, 410);

  // High Pressure Warning Banner
  if (highPressure) {
    ctx.fillStyle = warningFlash ? "rgba(217, 56, 41, 0.92)" : "rgba(150, 30, 20, 0.85)";
    ctx.strokeStyle = "#ffb3a7";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(WIDTH / 2 - 170, 24, 340, 40, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fff5f2";
    ctx.font = "bold 15px monospace";
    ctx.fillText("! HIGH PRESSURE - VENT VALVE [V] !", WIDTH / 2 - 150, 49);
  }

  ctx.restore();
}

function render() {
  time += 0.016;
  updateSimulation();
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  drawWallAndPlanks();
  drawPipes();
  drawHangingTools();
  drawGears();
  drawWoodenTables();
  drawWorkbench();
  drawHypsometerMachine();
  drawSteamPumpAndGlass();
  drawVerticalShaft();
  updateAndDrawSteam();
  drawOverheadLamp();
  updateAndDrawDust();
  drawTitleBadge();
  drawControlsHint();

  requestAnimationFrame(render);
}

render();
