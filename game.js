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
  ctx.fillText("Workshop Ready • Phase 1", 40, 68);
  ctx.restore();
}

function render() {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  drawWallAndPlanks();
  drawHangingTools();
  drawWorkbench();
  drawOverheadLamp();
  updateAndDrawDust();
  drawTitleBadge();

  requestAnimationFrame(render);
}

render();
