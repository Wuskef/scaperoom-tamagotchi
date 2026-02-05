// =============================
// REFERENCIAS A PANTALLAS
// =============================
const screenLogin = document.getElementById('screen-login');
const screenStart = document.getElementById('screen-start');
const screenFinal = document.getElementById('screen-final');

function showScreen(screen) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  screen.classList.add('active');
}

// =============================
// LOGIN / CONTRASEÑA (UNIFICADA)
// =============================
const loginBtn = document.getElementById('login-btn');
const passwordInput = document.getElementById('password-input');
const loginFeedback = document.getElementById('login-feedback');

const PASSWORD_UNICA = "CDRD";

loginBtn.addEventListener('click', () => {
  const pass = passwordInput.value.trim().toUpperCase();

  if (pass === PASSWORD_UNICA) {
    localStorage.setItem('loggedUser', 'novio');
    // Si ya completó el escape una vez, va directo al Tamagotchi (final)
    if (localStorage.getItem('escapeCompleted') === 'true') {
      showScreen(screenFinal);
    } else {
      showScreen(screenStart);
    }
  } else {
    loginFeedback.textContent = 'Contraseña incorrecta 💔';
  }
});

// =============================
// BOTÓN INICIO ESCAPE ROOM
// =============================
const startBtn = document.getElementById('start-btn');
startBtn.addEventListener('click', () => {
  showScreen(document.getElementById('screen-1'));
});

// =============================
// LÓGICA DE ACERTIJOS
// =============================
const answers = [
  'Lima','Fliper','2022','Padre pato','Magdalenas',
  'Diciembre','Coche de Patricio','Mochis de fresa','Agua de coco',
  'Gracias','Marciano de chocolate','Toy Story 4'
];

const totalAcertijos = answers.length;

for (let i = 1; i <= totalAcertijos; i++) {
  const checkBtn = document.getElementById(`check-${i}`);
  const input = document.getElementById(`answer-${i}`);
  const feedback = document.getElementById(`feedback-${i}`);
  const currentScreen = document.getElementById(`screen-${i}`);
  const nextScreen = document.getElementById(`screen-${i + 1}`) || screenFinal;

  checkBtn.addEventListener('click', () => {
    if (input.value.trim().toLowerCase() === answers[i - 1].toLowerCase()) {
      feedback.textContent = '¡Correcto! ❤️';
      setTimeout(() => {
        currentScreen.classList.remove('active');
        nextScreen.classList.add('active');
        if (i === totalAcertijos) {
          localStorage.setItem('escapeCompleted', 'true');
        }
      }, 800);
    } else {
      feedback.textContent = 'Intenta de nuevo... 💔';
    }
  });
}

// =============================
// TAMAGOTCHI
// =============================
const tamagotchi = { hambre: 50, felicidad: 50, energia: 50, pelo: 50 };

// 1. CARGA DE IMÁGENES
const images = {
  normal: new Image(),
  eating: new Image(),
  sleeping: new Image(),
  combing: new Image()
};
images.normal.src = 'pet.png';
images.eating.src = 'pet-eating.png';
images.sleeping.src = 'pet-sleeping.png';
images.combing.src = 'pet-peine.png';

const felicidadSpan = document.getElementById('stat-felicidad');
const hambreSpan = document.getElementById('stat-hambre');
const energiaSpan = document.getElementById('stat-energia');
const peloSpan = document.getElementById('stat-pelo');

const canvas = document.getElementById('pet-canvas');
const ctx = canvas.getContext('2d');

const pet = { 
  x: canvas.width / 2, 
  y: canvas.height / 2, 
  size: 80, 
  mouthOpen: false, 
  sleeping: false, 
  combing: false 
};

// Variables para el movimiento lento
let speedX = 0.5; // Velocidad muy baja
let speedY = 0.3; 

// =============================
// FUNCIONES TAMAGOTCHI
// =============================
function clampStats() {
  for (let key in tamagotchi) {
    if (tamagotchi[key] > 100) tamagotchi[key] = 100;
    if (tamagotchi[key] < 0) tamagotchi[key] = 0;
  }
}

function updateTama() {
  felicidadSpan.textContent = tamagotchi.felicidad;
  hambreSpan.textContent = tamagotchi.hambre;
  energiaSpan.textContent = tamagotchi.energia;
  peloSpan.textContent = tamagotchi.pelo;
}
updateTama();

function createFloating(symbol, color) {
  const floating = document.createElement('span');
  floating.textContent = symbol;
  floating.style.position = 'absolute';
  floating.style.left = (canvas.offsetLeft + pet.x + Math.random() * 50 - 25) + 'px';
  floating.style.top = (canvas.offsetTop + pet.y - 40) + 'px';
  floating.style.fontSize = '24px';
  floating.style.color = color;
  floating.style.opacity = 1;
  floating.style.transition = 'all 1s ease-out';
  document.body.appendChild(floating);
  setTimeout(() => { floating.style.top = (parseInt(floating.style.top) - 60) + 'px'; floating.style.opacity = 0 }, 50);
  setTimeout(() => floating.remove(), 1000);
}

// =============================
// BOTONES
// =============================
document.getElementById('feed-btn').addEventListener('click', () => {
  tamagotchi.hambre -= 20; tamagotchi.felicidad += 5; clampStats(); pet.mouthOpen = true;
  createFloating('🍧', 'orange'); setTimeout(() => pet.mouthOpen = false, 1200); updateTama();
});
document.getElementById('pet-btn').addEventListener('click', () => {
  tamagotchi.felicidad += 10; clampStats();
  createFloating('❤️', 'pink'); createFloating('💖', 'red'); updateTama();
});
document.getElementById('comb-btn').addEventListener('click', () => {
  tamagotchi.pelo += 20; tamagotchi.felicidad += 5; clampStats();
  pet.combing = true;
  for (let i = 0; i < 3; i++) createFloating('✨', 'yellow'); 
  setTimeout(() => pet.combing = false, 1500);
  updateTama();
});
document.getElementById('sleep-btn').addEventListener('click', () => {
  tamagotchi.energia += 30; tamagotchi.hambre += 5; tamagotchi.felicidad += 5; clampStats();
  pet.sleeping = true;
  for (let i = 0; i < 3; i++) createFloating('💤', 'blue');
  setTimeout(() => pet.sleeping = false, 6000); updateTama();
});

// =============================
// ANIMACIÓN PET (FLOTACIÓN SUAVE)
// =============================
function drawPet() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // 1. Movimiento errante lento
  pet.x += speedX;
  // Añadimos un pequeño vaivén vertical extra con Math.sin para que parezca que flota en agua
  const floatingY = Math.sin(Date.now() / 1000) * 0.5;
  pet.y += speedY + floatingY;

  // 2. Límites suaves (Cambia de dirección antes de salir de la caja)
  if (pet.x + pet.size > canvas.width) { speedX = -0.5; }
  if (pet.x - pet.size < 0) { speedX = 0.5; }
  if (pet.y + pet.size > canvas.height) { speedY = -0.3; }
  if (pet.y - pet.size < 0) { speedY = 0.3; }

  // 3. Inclinación muy sutil
  const tilt = Math.sin(Date.now() / 1200) * 0.05;

  let currentImg = images.normal;
  if (pet.sleeping) currentImg = images.sleeping;
  else if (pet.mouthOpen) currentImg = images.eating;
  else if (pet.combing) currentImg = images.combing;

  ctx.save();
  ctx.translate(pet.x, pet.y);
  ctx.rotate(tilt);
  ctx.drawImage(currentImg, -pet.size, -pet.size, pet.size * 2, pet.size * 2);
  ctx.restore();
}

// =============================
// CORAZONES
// =============================
const hearts = [];
function drawHearts() {
  for (let i = hearts.length - 1; i >= 0; i--) {
    const h = hearts[i];
    ctx.fillStyle = `rgba(255,0,100,${h.alpha})`;
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.size, 0, Math.PI * 2);
    ctx.fill();
    h.y -= 1; h.alpha -= 0.02;
    if (h.alpha <= 0) hearts.splice(i, 1);
  }
}

function animate() { 
  drawPet(); 
  drawHearts(); 
  requestAnimationFrame(animate); 
}

images.normal.onload = () => {
  animate();
};