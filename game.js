// KONSTANTE - parametri igre
const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;
const CANVAS_BORDER = 5;

// Cigle
const BRICK_ROWS = 5;
const BRICK_COLS = 10;
const BRICK_WIDTH = 59;
const BRICK_HEIGHT = 15;
const BRICK_PADDING_X = 22;
const BRICK_PADDING_Y = 18;
const BRICK_OFFSET_TOP = 50;
const BRICK_OFFSET_LEFT = 8;

// RGB boje za cigle
const BRICK_COLORS = [
    { r: 153, g: 51, b: 0 },     // Smeđa
    { r: 255, g: 0, b: 0 },      // Crvena
    { r: 255, g: 153, b: 204 },  // Ružičasta
    { r: 0, g: 255, b: 0 },      // Zelena
    { r: 255, g: 255, b: 153 }   // Žuta
];

// Palica
const PADDLE_WIDTH = 80;
const PADDLE_HEIGHT = 15;
const PADDLE_Y = CANVAS_HEIGHT - 30;

// Loptica
const BALL_SIZE = 8;
const BALL_SPEED = 3;

// LOPTICA
function Ball(x, y) {
    this.x = x;
    this.y = y;
    this.width = BALL_SIZE;
    this.height = BALL_SIZE;

    // Čuva staru poziciju za kolizije
    this.prevX = x;
    this.prevY = y;

    // Brzina - kako se loptica kreće
    this.vx = BALL_SPEED;
    this.vy = -BALL_SPEED;

    // Na početku ide slučajno lijevo ili desno gore
    if (Math.random() < 0.5) {
        this.vx = -BALL_SPEED;
    }
}

// Crta loptu - kvadratić s sjenčanjem
Ball.prototype.draw = function(ctx) {
    // Popuni siva boja
    ctx.fillStyle = "rgb(200, 200, 200)";
    ctx.fillRect(this.x, this.y, this.width, this.height);

    // Bijeli rub
    ctx.strokeStyle = "white";
    ctx.lineWidth = 1;
    ctx.strokeRect(this.x, this.y, this.width, this.height);

    // Tamni rub za 3D efekt
    ctx.strokeStyle = "rgb(100, 100, 100)";
    ctx.lineWidth = 1;
    ctx.strokeRect(this.x + 1, this.y + 1, this.width - 2, this.height - 2);
};

// Ažurira poziciju - pomjera loptu za brzinu
Ball.prototype.update = function() {
    // Spremi gdje je bila
    this.prevX = this.x;
    this.prevY = this.y;

    // Pomakni je za brzinu
    this.x += this.vx;
    this.y += this.vy;
};

// Odbija od gornjeg ruba
Ball.prototype.bounceTop = function() {
    this.vy = -this.vy;
};

// Odbija od donjeg ruba
Ball.prototype.bounceBottom = function() {
    this.vy = -this.vy;
};

// Odbija od lijevog ruba
Ball.prototype.bounceLeft = function() {
    this.vx = -this.vx;
};

// Odbija od desnog ruba
Ball.prototype.bounceRight = function() {
    this.vx = -this.vx;
};

// Odbija o palicu - ovisno gdje je udarila
Ball.prototype.bouncePaddle = function(paddle) {
    // Gdje je udarila? 0=lijevo, 0.5=sredina, 1=desno
    var hitPos = (this.x + this.width / 2 - paddle.x) / paddle.width;
    hitPos = Math.max(0, Math.min(1, hitPos));

    // Kolika je trenutna brzina
    var currentSpeed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);

    // Koliko je daleko od centra (0 na sredini, 0.5 na kraju)
    var centerDistance = Math.abs(hitPos - 0.5);

    // Određuje kut - od 0 do 45 stupnjeva
    var angleRatio = centerDistance * 2;
    var maxAngle = Math.PI / 4;
    var angle = maxAngle * angleRatio;

    // Izračunaj nove brzine - čuva istu ukupnu brzinu
    var newVx = currentSpeed * Math.sin(angle);
    var newVy = currentSpeed * Math.cos(angle);

    // Postavi smjer X brzine
    if (hitPos < 0.5) {
        this.vx = -newVx;
    } else if (hitPos > 0.5) {
        this.vx = newVx;
    } else {
        this.vx = 0;
    }

    // Y ide gore
    this.vy = -newVy;
};

// Odbija o ciglu - detektira sa koje strane
Ball.prototype.bounceBrick = function(brick) {
    // Stara i nova pozicija
    var ballCenterOldX = this.prevX + this.width / 2;
    var ballCenterOldY = this.prevY + this.height / 2;
    var ballCenterNewX = this.x + this.width / 2;
    var ballCenterNewY = this.y + this.height / 2;

    // Smjer kretanja
    var movementX = ballCenterNewX - ballCenterOldX;
    var movementY = ballCenterNewY - ballCenterOldY;

    // Pronađi najbližu točku na bloku
    var closestX = Math.max(brick.x, Math.min(ballCenterOldX, brick.x + brick.width));
    var closestY = Math.max(brick.y, Math.min(ballCenterOldY, brick.y + brick.height));

    // Normala - smjer od bloka prema lopta
    var normalX = ballCenterOldX - closestX;
    var normalY = ballCenterOldY - closestY;

    // Dužina normale
    var normalLength = Math.sqrt(normalX * normalX + normalY * normalY);

    if (normalLength === 0) {
        normalX = movementX;
        normalY = movementY;
        normalLength = Math.sqrt(normalX * normalX + normalY * normalY);
    }

    if (normalLength === 0) return;

    // Normaliziraj
    normalX = normalX / normalLength;
    normalY = normalY / normalLength;

    // Koja strana je veća?
    var absNormalX = Math.abs(normalX);
    var absNormalY = Math.abs(normalY);

    var sideThreshold = 0.5;
    var isCornerHit = false;

    // Bočna strana (lijevo ili desno)
    if (absNormalX > absNormalY + sideThreshold) {
        this.vx = -this.vx;
    }
    // Gornja ili donja strana
    else if (absNormalY > absNormalX + sideThreshold) {
        this.vy = -this.vy;
    }
    // Kut
    else {
        this.vx = -this.vx;
        this.vy = -this.vy;
        isCornerHit = true;
    }

    // Ubrzaj za 20% ako je kut
    if (isCornerHit) {
        var currentSpeed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
        var newSpeed = currentSpeed * 1.2;

        if (currentSpeed > 0) {
            this.vx = (this.vx / currentSpeed) * newSpeed;
            this.vy = (this.vy / currentSpeed) * newSpeed;
        }
    }
};

// CIGLA
function Brick(x, y, colorIndex) {
    this.x = x;
    this.y = y;
    this.width = BRICK_WIDTH;
    this.height = BRICK_HEIGHT;
    this.color = BRICK_COLORS[colorIndex];
    this.active = true; // Postoji li još
}

// Crta ciglu s bojom i 3D efektom
Brick.prototype.draw = function(ctx) {
    if (!this.active) return;

    // Popuni boja
    ctx.fillStyle = "rgb(" + this.color.r + "," + this.color.g + "," + this.color.b + ")";
    ctx.fillRect(this.x, this.y, this.width, this.height);

    // Gornji i lijevi rub - svjetliji
    ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y + this.height);
    ctx.lineTo(this.x, this.y);
    ctx.lineTo(this.x + this.width, this.y);
    ctx.stroke();

    // Donji i desni rub - tamnije
    ctx.strokeStyle = "rgba(0, 0, 0, 0.5)";
    ctx.beginPath();
    ctx.moveTo(this.x + this.width, this.y);
    ctx.lineTo(this.x + this.width, this.y + this.height);
    ctx.lineTo(this.x, this.y + this.height);
    ctx.stroke();
};

// PALICA
function Paddle() {
    this.width = PADDLE_WIDTH;
    this.height = PADDLE_HEIGHT;
    this.x = (CANVAS_WIDTH - this.width) / 2;
    this.y = PADDLE_Y;
    this.speed = 6;

    // Koje tipke su pritisnute
    this.leftPressed = false;
    this.rightPressed = false;
}

// Crta palicu s 3D efektom
Paddle.prototype.draw = function(ctx) {
    // Popuni siva boja
    ctx.fillStyle = "rgb(200, 200, 200)";
    ctx.fillRect(this.x, this.y, this.width, this.height);

    // Gornji i lijevi rub - bijeli
    ctx.strokeStyle = "white";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y + this.height);
    ctx.lineTo(this.x, this.y);
    ctx.lineTo(this.x + this.width, this.y);
    ctx.stroke();

    // Donji i desni rub - sivi
    ctx.strokeStyle = "rgb(100, 100, 100)";
    ctx.beginPath();
    ctx.moveTo(this.x + this.width, this.y);
    ctx.lineTo(this.x + this.width, this.y + this.height);
    ctx.lineTo(this.x, this.y + this.height);
    ctx.stroke();
};

// Pomjera palicu lijevo ili desno
Paddle.prototype.update = function() {
    // Lijevo
    if (this.leftPressed && this.x > CANVAS_BORDER) {
        this.x -= this.speed;
    }

    // Desno
    if (this.rightPressed && this.x + this.width < CANVAS_WIDTH - CANVAS_BORDER) {
        this.x += this.speed;
    }
};

// IGRA
function Game() {
    // Canvas za crtanje
    this.canvas = document.getElementById("gameCanvas");
    this.ctx = this.canvas.getContext("2d");

    // Stanja igre
    this.gameState = "START"; // START, PLAYING, GAME_OVER, WON
    this.score = 0;
    this.maxScore = localStorage.getItem("maxScore") || 0;

    // Kreiraj sve objekte
    this.paddle = new Paddle();
    this.ball = new Ball(
        this.paddle.x + this.paddle.width / 2 - BALL_SIZE / 2,
        this.paddle.y - BALL_SIZE - 5
    );

    // Kreiraj cigle
    this.bricks = [];
    this.createBricks();

    // Tipke
    this.setupKeyListeners();

    // Crtaj početak
    this.draw();
}

// Resetira igru - novi početak
Game.prototype.reset = function() {
    this.gameState = "START";
    this.score = 0;

    // Novi objekti
    this.paddle = new Paddle();
    this.ball = new Ball(
        this.paddle.x + this.paddle.width / 2 - BALL_SIZE / 2,
        this.paddle.y - BALL_SIZE - 5
    );

    // Nove cigle
    this.bricks = [];
    this.createBricks();
}

// Generiraj sve cigle
Game.prototype.createBricks = function() {
    var offsetLeft = BRICK_OFFSET_LEFT;
    var offsetTop = BRICK_OFFSET_TOP;

    // Petlja kroz redove i stupce
    for (var row = 0; row < BRICK_ROWS; row++) {
        for (var col = 0; col < BRICK_COLS; col++) {
            var x = offsetLeft + (BRICK_WIDTH + BRICK_PADDING_X) * col;
            var y = offsetTop + (BRICK_HEIGHT + BRICK_PADDING_Y) * row;

            // Boja u redu
            var brick = new Brick(x, y, row);
            this.bricks.push(brick);
        }
    }
};

// Postavi tipke - A, D, SPACE
Game.prototype.setupKeyListeners = function() {
    var self = this;

    // Tipka pritisnuta
    document.addEventListener("keydown", function(event) {
        // A - lijevo
        if (event.key.toLowerCase() === "a") {
            self.paddle.leftPressed = true;
        }
        // D - desno
        if (event.key.toLowerCase() === "d") {
            self.paddle.rightPressed = true;
        }
        // SPACE - početak ili restart
        if (event.key === " ") {
            event.preventDefault();
            if (self.gameState === "START") {
                self.gameState = "PLAYING";
            }
            else if (self.gameState === "GAME_OVER" || self.gameState === "WON") {
                self.reset();
            }
        }
    });

    // Tipka otpuštena
    document.addEventListener("keyup", function(event) {
        if (event.key.toLowerCase() === "a") {
            self.paddle.leftPressed = false;
        }
        if (event.key.toLowerCase() === "d") {
            self.paddle.rightPressed = false;
        }
    });
};

// Provjeravaj sve kolizije
Game.prototype.checkCollisions = function() {
    // Gornji rub
    if (this.ball.y <= CANVAS_BORDER) {
        this.ball.bounceTop();
        this.ball.y = CANVAS_BORDER;
    }

    // Lijevi rub
    if (this.ball.x <= CANVAS_BORDER) {
        this.ball.bounceLeft();
        this.ball.x = CANVAS_BORDER;
    }

    // Desni rub
    if (this.ball.x + this.ball.width >= CANVAS_WIDTH - CANVAS_BORDER) {
        this.ball.bounceRight();
        this.ball.x = CANVAS_WIDTH - CANVAS_BORDER - this.ball.width;
    }

    // Palica
    if (this.ball.y + this.ball.height >= this.paddle.y &&
        this.ball.y + this.ball.height <= this.paddle.y + this.paddle.height &&
        this.ball.x + this.ball.width > this.paddle.x &&
        this.ball.x < this.paddle.x + this.paddle.width) {
        this.ball.bouncePaddle(this.paddle);
        this.ball.y = this.paddle.y - this.ball.height;
    }

    // Cigle - provjeravaj je li došlo do sudara
    for (var i = 0; i < this.bricks.length; i++) {
        var brick = this.bricks[i];

        if (!brick.active) continue;

        // Je li loptica u bloku?
        if (this.ball.x + this.ball.width > brick.x &&
            this.ball.x < brick.x + brick.width &&
            this.ball.y + this.ball.height > brick.y &&
            this.ball.y < brick.y + brick.height) {

            // Je li bila vani prije?
            var wasOutsideBrick =
                (this.ball.prevX + this.ball.width <= brick.x ||
                 this.ball.prevX >= brick.x + brick.width ||
                 this.ball.prevY + this.ball.height <= brick.y ||
                 this.ball.prevY >= brick.y + brick.height);

            if (wasOutsideBrick) {
                // Uništi ciglu
                brick.active = false;
                this.score++;

                // Odbij loptu
                this.ball.bounceBrick(brick);

                break; // Samo jedan blok po frame-u
            }
        }
    }

    // Donji rub - kraj igre
    if (this.ball.y > CANVAS_HEIGHT) {
        this.gameState = "GAME_OVER";
        this.updateMaxScore();
    }

    // Je li sve razbijeno?
    var allBricksBroken = true;
    for (var i = 0; i < this.bricks.length; i++) {
        if (this.bricks[i].active) {
            allBricksBroken = false;
            break;
        }
    }

    if (allBricksBroken && this.gameState === "PLAYING") {
        this.gameState = "WON";
        this.updateMaxScore();
    }
};

// Spremi best score u local storage
Game.prototype.updateMaxScore = function() {
    if (this.score > this.maxScore) {
        this.maxScore = this.score;
        localStorage.setItem("maxScore", this.maxScore);
    }
};

// Ažurira pozicije
Game.prototype.update = function() {
    if (this.gameState !== "PLAYING") return;

    this.paddle.update();
    this.ball.update();
    this.checkCollisions();
};

// Crta sve
Game.prototype.draw = function() {
    // Crna pozadina
    this.ctx.fillStyle = "black";
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Bijel rub
    this.ctx.strokeStyle = "white";
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(1, 1, this.canvas.width - 2, this.canvas.height - 2);

    // Sve objekte
    this.drawBricks();
    this.paddle.draw(this.ctx);
    this.ball.draw(this.ctx);

    // Bodove
    this.drawUI();

    // Tekst ovisno o stanju
    if (this.gameState === "START") {
        this.drawStartScreen();
    } else if (this.gameState === "GAME_OVER") {
        this.drawGameOverScreen();
    } else if (this.gameState === "WON") {
        this.drawWinScreen();
    }
};

// Crta sve cigle
Game.prototype.drawBricks = function() {
    for (var i = 0; i < this.bricks.length; i++) {
        this.bricks[i].draw(this.ctx);
    }
};

// Crta bodove
Game.prototype.drawUI = function() {
    this.ctx.fillStyle = "white";
    this.ctx.font = "bold 20px Helvetica, Verdana";
    this.ctx.textAlign = "left";
    this.ctx.fillText("Bodovi: " + this.score, 20, 35);

    this.ctx.textAlign = "right";
    this.ctx.fillText("Max: " + this.maxScore, this.canvas.width - 100, 35);
};

// Početni ekran
Game.prototype.drawStartScreen = function() {
    this.ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.fillStyle = "white";
    this.ctx.font = "bold 36px Helvetica, Verdana";
    this.ctx.textAlign = "center";
    this.ctx.fillText("BREAKOUT", this.canvas.width / 2, this.canvas.height / 2 - 30);

    this.ctx.font = "bold italic 18px Helvetica, Verdana";
    this.ctx.fillText("Pritisnite SPACE za početak", this.canvas.width / 2, this.canvas.height / 2 + 20);
};

// Game over ekran
Game.prototype.drawGameOverScreen = function() {
    this.ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.fillStyle = "rgb(255, 255, 0)";
    this.ctx.font = "bold 40px Helvetica, Verdana";
    this.ctx.textAlign = "center";
    this.ctx.fillText("KRAJ IGRE", this.canvas.width / 2, this.canvas.height / 2);

    this.ctx.fillStyle = "white";
    this.ctx.font = "20px Helvetica, Verdana";
    this.ctx.fillText("Konačni bodovi: " + this.score, this.canvas.width / 2, this.canvas.height / 2 + 50);

    this.ctx.font = "16px Helvetica, Verdana";
    this.ctx.fillText("Pritisnite SPACE za novu igru", this.canvas.width / 2, this.canvas.height / 2 + 100);
};

// Pobjednički ekran
Game.prototype.drawWinScreen = function() {
    this.ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.fillStyle = "rgb(255, 255, 0)";
    this.ctx.font = "bold 40px Helvetica, Verdana";
    this.ctx.textAlign = "center";
    this.ctx.fillText("POBIJEDIO SI!", this.canvas.width / 2, this.canvas.height / 2);

    this.ctx.fillStyle = "white";
    this.ctx.font = "20px Helvetica, Verdana";
    this.ctx.fillText("Sve cigle razbijene! Bodovi: " + this.score, this.canvas.width / 2, this.canvas.height / 2 + 50);

    this.ctx.font = "16px Helvetica, Verdana";
    this.ctx.fillText("Pritisnite SPACE za novu igru", this.canvas.width / 2, this.canvas.height / 2 + 100);

    this.updateMaxScore();
};

// Animacijska petlja - ažurira i crta svaki frame
Game.prototype.gameLoop = function() {
    var self = this;

    this.update();
    this.draw();

    requestAnimationFrame(function() {
        self.gameLoop();
    });
};

// POČETAK - kad se stranica učita, kreni s igrom
window.addEventListener("load", function() {
    var game = new Game();
    game.gameLoop();
});