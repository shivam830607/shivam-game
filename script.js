const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

const img = new Image();
img.src = "https://i.ibb.co/Q9yv5Jk/flappy-bird-set.png";

// Game Settings
let gamePlaying = false;
const gravity = 0.5;
const speed = 6.2;
const size = [51, 36];
const jump = -11.5;
const cTenth = canvas.width / 10;

let index = 0;
let flight;
let flyHeight;
let currentScore;
let pipes = [];

let bestScore = Number(localStorage.getItem("flappyBest")) || 0;

// Pipe Settings
const pipeWidth = 78;
const pipeGap = 270;

const pipeLoc = () =>
  Math.random() *
    ((canvas.height - (pipeGap + pipeWidth)) - pipeWidth) +
  pipeWidth;

// Setup Game
function setup() {
  currentScore = 0;
  flight = jump;

  flyHeight = (canvas.height / 2) - (size[1] / 2);

  pipes = Array(3)
    .fill()
    .map((_, i) => [
      canvas.width + (i * (pipeGap + pipeWidth)),
      pipeLoc()
    ]);
}

// Start / Jump
function flap() {
  if (!gamePlaying) {
    gamePlaying = true;
  }

  flight = jump;
}

// Game Over
function gameOver() {
  gamePlaying = false;

  if (currentScore > bestScore) {
    bestScore = currentScore;
    localStorage.setItem("flappyBest", bestScore);
  }

  setTimeout(() => {
    setup();
  }, 300);
}

// Render Loop
function render() {

  index++;

  // Background
  ctx.drawImage(
    img,
    0,
    0,
    canvas.width,
    canvas.height,
    -((index * (speed / 2)) % canvas.width) + canvas.width,
    0,
    canvas.width,
    canvas.height
  );

  ctx.drawImage(
    img,
    0,
    0,
    canvas.width,
    canvas.height,
    -(index * (speed / 2)) % canvas.width,
    0,
    canvas.width,
    canvas.height
  );

  // Pipes
  if (gamePlaying) {

    pipes.forEach(pipe => {

      pipe[0] -= speed;

      // Top Pipe
      ctx.drawImage(
        img,
        432,
        588 - pipe[1],
        pipeWidth,
        pipe[1],
        pipe[0],
        0,
        pipeWidth,
        pipe[1]
      );

      // Bottom Pipe
      ctx.drawImage(
        img,
        432 + pipeWidth,
        108,
        pipeWidth,
        canvas.height - pipe[1] + pipeGap,
        pipe[0],
        pipe[1] + pipeGap,
        pipeWidth,
        canvas.height - pipe[1] + pipeGap
      );

      // Score
      if (pipe[0] <= -pipeWidth) {

        currentScore++;

        if (currentScore > bestScore) {
          bestScore = currentScore;
          localStorage.setItem(
            "flappyBest",
            bestScore
          );
        }

        pipes = [
          ...pipes.slice(1),
          [
            pipes[pipes.length - 1][0] +
            pipeGap +
            pipeWidth,
            pipeLoc()
          ]
        ];
      }

      // Collision Detection
      if (
        pipe[0] <= cTenth + size[0] &&
        pipe[0] + pipeWidth >= cTenth &&
        (
          pipe[1] > flyHeight ||
          pipe[1] + pipeGap <
          flyHeight + size[1]
        )
      ) {
        gameOver();
      }
    });

    // Bird
    ctx.drawImage(
      img,
      432,
      Math.floor((index % 9) / 3) * size[1],
      ...size,
      cTenth,
      flyHeight,
      ...size
    );

    flight += gravity;
    flyHeight += flight;

    // Ground Collision
    if (flyHeight >= canvas.height - size[1]) {
      flyHeight = canvas.height - size[1];
      gameOver();
    }

    // Top Collision
    if (flyHeight <= 0) {
      flyHeight = 0;
    }

  } else {

    // Bird in center before game starts
    ctx.drawImage(
      img,
      432,
      Math.floor((index % 9) / 3) * size[1],
      ...size,
      (canvas.width / 2) - (size[0] / 2),
      flyHeight,
      ...size
    );

    flyHeight =
      (canvas.height / 2) -
      (size[1] / 2);
  }

  // Score Display
  document.getElementById("bestScore").innerHTML =
    `Best : ${bestScore}`;

  document.getElementById("currentScore").innerHTML =
    `Current : ${currentScore}`;

  requestAnimationFrame(render);
}

// Desktop Click
document.addEventListener("click", flap);

// Mobile Touch
document.addEventListener(
  "touchstart",
  function (e) {
    e.preventDefault();
    flap();
  },
  { passive: false }
);

// Space Key
document.addEventListener("keydown", function (e) {
  if (e.code === "Space") {
    flap();
  }
});

// Start Game
setup();
img.onload = render;