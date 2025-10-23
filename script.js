const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const gameOverElement = document.getElementById('game-over');
const finalScoreElement = document.getElementById('final-score');
const restartBtn = document.getElementById('restart-btn');

const bird = {
    x: 50,
    y: 300,
    width: 20,
    height: 20,
    velocity: 0,
    gravity: 0.6,
    jump: -8
};

const hurdles = [];
const hurdleWidth = 50;
const hurdleGap = 150;
let score = 0;
let gameRunning = true;

function drawBird() {
    ctx.fillStyle = '#ADD8E6';
    // Draw bird body (ellipse)
    ctx.beginPath();
    ctx.ellipse(bird.x + bird.width/2, bird.y + bird.height/2, bird.width/2, bird.height/2, 0, 0, 2 * Math.PI);
    ctx.fill();

    // Draw beak
    ctx.fillStyle = '#FFA500';
    ctx.beginPath();
    ctx.moveTo(bird.x + bird.width, bird.y + bird.height/2);
    ctx.lineTo(bird.x + bird.width + 5, bird.y + bird.height/2 - 2);
    ctx.lineTo(bird.x + bird.width + 5, bird.y + bird.height/2 + 2);
    ctx.closePath();
    ctx.fill();

    // Draw eye
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(bird.x + bird.width/2 + 3, bird.y + bird.height/2 - 3, 2, 0, 2 * Math.PI);
    ctx.fill();
}

function drawHurdle(hurdle) {
    ctx.fillStyle = '#FF00FF';
    ctx.fillRect(hurdle.x, 0, hurdleWidth, hurdle.topHeight);
    ctx.fillRect(hurdle.x, canvas.height - hurdle.bottomHeight, hurdleWidth, hurdle.bottomHeight);
}

function updateBird() {
    bird.velocity += bird.gravity;
    bird.y += bird.velocity;
}

function updateHurdles() {
    if (hurdles.length === 0 || hurdles[hurdles.length - 1].x < canvas.width - 200) {
        const topHeight = Math.random() * (canvas.height - hurdleGap - 50) + 50;
        const bottomHeight = canvas.height - topHeight - hurdleGap;
        hurdles.push({
            x: canvas.width,
            topHeight: topHeight,
            bottomHeight: bottomHeight,
            passed: false
        });
    }

    hurdles.forEach((hurdle, index) => {
        hurdle.x -= 2;

        if (hurdle.x + hurdleWidth < 0) {
            hurdles.splice(index, 1);
        }

        if (!hurdle.passed && hurdle.x + hurdleWidth < bird.x) {
            hurdle.passed = true;
            score++;
            scoreElement.textContent = `Score: ${score}`;
        }
    });
}

function checkCollision() {
    // Check ground and ceiling
    if (bird.y + bird.height >= canvas.height || bird.y <= 0) {
        gameRunning = false;
    }

    // Check hurdles
    hurdles.forEach(hurdle => {
        if (bird.x < hurdle.x + hurdleWidth &&
            bird.x + bird.width > hurdle.x &&
            (bird.y < hurdle.topHeight || bird.y + bird.height > canvas.height - hurdle.bottomHeight)) {
            gameRunning = false;
        }
    });
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawBird();
    hurdles.forEach(drawHurdle);

    if (!gameRunning) {
        gameOverElement.style.display = 'block';
        finalScoreElement.textContent = score;
    }
}

function gameLoop() {
    if (gameRunning) {
        updateBird();
        updateHurdles();
        checkCollision();
    }
    draw();
    requestAnimationFrame(gameLoop);
}

function jump() {
    if (gameRunning) {
        bird.velocity = bird.jump;
    }
}

function restartGame() {
    bird.y = 300;
    bird.velocity = 0;
    hurdles.length = 0;
    score = 0;
    scoreElement.textContent = 'Score: 0';
    gameRunning = true;
    gameOverElement.style.display = 'none';
}

canvas.addEventListener('click', jump);
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        jump();
    }
});

restartBtn.addEventListener('click', restartGame);

gameLoop();
