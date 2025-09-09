// ================== main.js ==================
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

// Canvas grande
canvas.width = 1580;
canvas.height = 709;
canvas.style.background = "#f8ff21ff"; // opcional

const CW = () => canvas.width;
const CH = () => canvas.height;

// Color base único para todos
const BASE_COLOR = "#1e90ff";  // azul
const HIT_COLOR  = "#ff0000";  // rojo brillante
const HIT_MS     = 200;       // 2 segundos

class Circle {
  constructor(x, y, radius, text, speed) {
    this.posX = x;
    this.posY = y;
    this.radius = radius;
    this.baseColor = BASE_COLOR;
    this.text = text;
    this.speed = speed;

    this.dx = (Math.random() < 0.5 ? -1 : 1) * this.speed;
    this.dy = (Math.random() < 0.5 ? -1 : 1) * this.speed;

    // Timestamp hasta el que debe permanecer rojo
    this.flashUntil = 0;
    this.isColliding = false;
  }

  currentColor(now) {
    return now < this.flashUntil ? HIT_COLOR : this.baseColor;
  }

  draw(context, now) {
    context.beginPath();
    context.arc(this.posX, this.posY, this.radius, 0, Math.PI * 2, false);

    // Relleno según estado (rojo si en ventana de colisión)
    context.fillStyle = this.currentColor(now);
    context.fill();

    // Borde (más grueso cuando está colisionando)
    context.lineWidth = this.isColliding ? 6 : 2;
    context.strokeStyle = "black";
    context.stroke();

    // Texto
    context.fillStyle = "white";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.font = "16px Arial";
    context.fillText(this.text, this.posX, this.posY);

    context.closePath();
  }

  update() {
    // Rebote con paredes
    if ((this.posX + this.radius) > CW()) this.dx = -this.dx;
    if ((this.posX - this.radius) < 0)   this.dx = -this.dx;
    if ((this.posY - this.radius) < 0)   this.dy = -this.dy;
    if ((this.posY + this.radius) > CH()) this.dy = -this.dy;

    // Mover
    this.posX += this.dx;
    this.posY += this.dy;
  }
}

// Utilidades de colisión
const dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);

function areColliding(c1, c2) {
  const d = dist(c1.posX, c1.posY, c2.posX, c2.posY);
  return d <= (c1.radius + c2.radius);
}

function resolveCollision(c1, c2) {
  // Rebote simple
  c1.dx = -c1.dx; c1.dy = -c1.dy;
  c2.dx = -c2.dx; c2.dy = -c2.dy;

  // Separación mínima para evitar “pegado”
  const dx = c2.posX - c1.posX;
  const dy = c2.posY - c1.posY;
  const d  = Math.hypot(dx, dy) || 1;
  const overlap = (c1.radius + c2.radius) - d;
  const ux = dx / d;
  const uy = dy / d;
  const push = overlap / 2 + 0.5;

  c1.posX -= ux * push; c1.posY -= uy * push;
  c2.posX += ux * push; c2.posY += uy * push;
}

function markHit(c1, c2, now) {
  // Extiende ventana de “rojo” 2s desde el último impacto
  c1.flashUntil = Math.max(c1.flashUntil, now + HIT_MS);
  c2.flashUntil = Math.max(c2.flashUntil, now + HIT_MS);
  c1.isColliding = true;
  c2.isColliding = true;
}

// Crear 10 círculos
const circles = [];
for (let i = 0; i < 10; i++) {
  const radius = Math.floor(Math.random() * 30) + 30; // 30–60
  const x = Math.random() * (CW() - radius * 2) + radius;
  const y = Math.random() * (CH() - radius * 2) + radius;
  const speed = Math.floor(Math.random() * 3) + 2; // 2–4
  circles.push(new Circle(x, y, radius, (i + 1).toString(), speed));
}

function loop() {
  requestAnimationFrame(loop);
  const now = Date.now();
  ctx.clearRect(0, 0, CW(), CH());

  // Reset flags de colisión
  circles.forEach(c => c.isColliding = false);

  // Actualizar movimiento
  circles.forEach(c => c.update());

  // Detectar y resolver colisiones por pares
  for (let i = 0; i < circles.length; i++) {
    for (let j = i + 1; j < circles.length; j++) {
      if (areColliding(circles[i], circles[j])) {
        resolveCollision(circles[i], circles[j]);
        markHit(circles[i], circles[j], now);
      }
    }
  }

  // Dibujar
  circles.forEach(c => c.draw(ctx, now));
}

loop();
