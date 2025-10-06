// Sistema CYBERGAMES - Desenvolvido por Emily Cristiane
console.log('🚀 CYBERGAMES v4.0 - Desenvolvido por Emily Cristiane 🌟');

// Variáveis globais
let currentGame = null;
let currentTutorialStep = 1;
let currentTutorialGame = null;
let asteroidsGame = null;
let snakeGame = null;

// Sistema de Ranking
let rankings = {
    asteroids: JSON.parse(localStorage.getItem('asteroidsRanking')) || [],
    snake: JSON.parse(localStorage.getItem('snakeRanking')) || []
};

// ========== SISTEMA DE TUTORIAL ==========
function showTutorial(game) {
    currentTutorialGame = game;
    currentTutorialStep = 1;
    document.getElementById('tutorial-screen').style.display = 'flex';
    document.getElementById('tutorial-game-name').textContent = 
        game === 'asteroids' ? 'ASTEROIDS ULTRA' : 'SNAKE NEO';
    updateTutorialSteps();
}

function hideTutorial() {
    document.getElementById('tutorial-screen').style.display = 'none';
    resetTutorial();
}

function nextStep() {
    if (currentTutorialStep < 4) {
        currentTutorialStep++;
        updateTutorialSteps();
    }
}

function prevStep() {
    if (currentTutorialStep > 1) {
        currentTutorialStep--;
        updateTutorialSteps();
    }
}

function updateTutorialSteps() {
    // Esconder todos os passos
    document.querySelectorAll('.tutorial-step').forEach(step => {
        step.classList.remove('active');
    });
    
    // Mostrar passo atual
    document.getElementById(`step${currentTutorialStep}`).classList.add('active');
    
    // Atualizar indicadores
    document.querySelectorAll('.step-dot').forEach((dot, index) => {
        dot.classList.toggle('active', index + 1 === currentTutorialStep);
    });
    
    // Mostrar/ocultar botões
    const startBtn = document.getElementById('start-game-btn');
    const prevBtn = document.querySelector('.cyber-button.secondary');
    
    if (currentTutorialStep === 1) {
        prevBtn.style.display = 'none';
    } else {
        prevBtn.style.display = 'block';
    }
    
    if (currentTutorialStep === 4) {
        startBtn.style.display = 'block';
    } else {
        startBtn.style.display = 'none';
    }
}

function resetTutorial() {
    currentTutorialStep = 1;
    updateTutorialSteps();
}

function startGameFromTutorial() {
    hideTutorial();
    startGame(currentTutorialGame);
}

// ========== SISTEMA DE RANKING ==========
function updateRanking(game, score) {
    const playerName = `Jogador${Math.floor(Math.random() * 1000)}`;
    const newEntry = {
        name: playerName,
        score: score,
        date: new Date().toLocaleDateString()
    };
    
    rankings[game].push(newEntry);
    rankings[game].sort((a, b) => b.score - a.score);
    rankings[game] = rankings[game].slice(0, 5);
    
    localStorage.setItem(`${game}Ranking`, JSON.stringify(rankings[game]));
    displayRanking(game);
}

function displayRanking(game) {
    const container = document.getElementById(`${game}-ranking`);
    container.innerHTML = '';
    
    rankings[game].forEach((entry, index) => {
        const item = document.createElement('div');
        item.className = 'ranking-item';
        item.innerHTML = `
            <div class="ranking-position">#${index + 1}</div>
            <div class="ranking-name">${entry.name}</div>
            <div class="ranking-score">${entry.score} pts</div>
        `;
        container.appendChild(item);
    });
}

function showRanking(game) {
    document.querySelectorAll('.ranking-list').forEach(list => {
        list.style.display = 'none';
    });
    document.getElementById(`${game}-ranking`).style.display = 'block';
    
    document.querySelectorAll('.tab-button').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    displayRanking(game);
}

// ========== SISTEMA PRINCIPAL ==========
function startGame(gameType) {
    document.querySelector('.container').style.display = 'none';
    document.getElementById(`${gameType}-screen`).style.display = 'flex';
    
    if (gameType === 'asteroids') {
        initAsteroids();
    } else if (gameType === 'snake') {
        initSnake();
    }
}

function hideGame(gameType) {
    document.getElementById(`${gameType}-screen`).style.display = 'none';
    document.querySelector('.container').style.display = 'flex';
    
    if (gameType === 'asteroids' && asteroidsGame) {
        asteroidsGame.running = false;
    } else if (gameType === 'snake' && snakeGame) {
        clearInterval(snakeGame.gameLoop);
    }
}

// ========== JOGO ASTEROIDS ULTRA ==========
function initAsteroids() {
    const canvas = document.getElementById('asteroids-canvas');
    const ctx = canvas.getContext('2d');
    
    // Resetar estado anterior
    if (asteroidsGame) {
        asteroidsGame.running = false;
    }
    
    asteroidsGame = {
        running: true,
        ship: {
            x: canvas.width / 2,
            y: canvas.height / 2,
            radius: 15,
            angle: 0,
            rotation: 0,
            thrusting: false,
            thrust: { x: 0, y: 0 }
        },
        bullets: [],
        asteroids: [],
        score: 0,
        lives: 3,
        level: 1,
        specialAmmo: 3,
        
        init() {
            this.createAsteroids(5);
            this.update();
        },
        
        createAsteroids(count) {
            for (let i = 0; i < count; i++) {
                this.asteroids.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    radius: 30 + Math.random() * 20,
                    speed: 1 + Math.random() * 2,
                    angle: Math.random() * Math.PI * 2
                });
            }
        },
        
        update() {
            if (!this.running) return;
            
            ctx.fillStyle = 'black';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            // Desenhar estrelas
            ctx.fillStyle = 'white';
            for (let i = 0; i < 50; i++) {
                ctx.fillRect(
                    Math.random() * canvas.width,
                    Math.random() * canvas.height,
                    1, 1
                );
            }
            
            // Atualizar nave
            this.ship.angle += this.ship.rotation;
            
            if (this.ship.thrusting) {
                this.ship.thrust.x += Math.cos(this.ship.angle) * 0.1;
                this.ship.thrust.y += Math.sin(this.ship.angle) * 0.1;
            }
            
            this.ship.x += this.ship.thrust.x;
            this.ship.y += this.ship.thrust.y;
            
            // Limites da tela
            if (this.ship.x < 0) this.ship.x = canvas.width;
            if (this.ship.x > canvas.width) this.ship.x = 0;
            if (this.ship.y < 0) this.ship.y = canvas.height;
            if (this.ship.y > canvas.height) this.ship.y = 0;
            
            // Desenhar nave
            ctx.save();
            ctx.translate(this.ship.x, this.ship.y);
            ctx.rotate(this.ship.angle);
            ctx.strokeStyle = '#00f3ff';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(15, 0);
            ctx.lineTo(-10, -10);
            ctx.lineTo(-10, 10);
            ctx.closePath();
            ctx.stroke();
            
            // Propulsor
            if (this.ship.thrusting) {
                ctx.beginPath();
                ctx.moveTo(-10, 0);
                ctx.lineTo(-20, 0);
                ctx.strokeStyle = '#ff00e6';
                ctx.stroke();
            }
            ctx.restore();
            
            // Atualizar balas
            for (let i = this.bullets.length - 1; i >= 0; i--) {
                const bullet = this.bullets[i];
                bullet.x += bullet.speed * Math.cos(bullet.angle);
                bullet.y += bullet.speed * Math.sin(bullet.angle);
                
                if (bullet.x < 0 || bullet.x > canvas.width || 
                    bullet.y < 0 || bullet.y > canvas.height) {
                    this.bullets.splice(i, 1);
                    continue;
                }
                
                ctx.fillStyle = '#00f3ff';
                ctx.beginPath();
                ctx.arc(bullet.x, bullet.y, 2, 0, Math.PI * 2);
                ctx.fill();
            }
            
            // Atualizar asteroides
            for (let i = this.asteroids.length - 1; i >= 0; i--) {
                const asteroid = this.asteroids[i];
                asteroid.x += Math.cos(asteroid.angle) * asteroid.speed;
                asteroid.y += Math.sin(asteroid.angle) * asteroid.speed;
                
                // Limites da tela
                if (asteroid.x < 0) asteroid.x = canvas.width;
                if (asteroid.x > canvas.width) asteroid.x = 0;
                if (asteroid.y < 0) asteroid.y = canvas.height;
                if (asteroid.y > canvas.height) asteroid.y = 0;
                
                // Desenhar asteroide
                ctx.strokeStyle = '#ff00e6';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(asteroid.x, asteroid.y, asteroid.radius, 0, Math.PI * 2);
                ctx.stroke();
                
                // Colisão com nave
                const dx = this.ship.x - asteroid.x;
                const dy = this.ship.y - asteroid.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < this.ship.radius + asteroid.radius) {
                    this.lives--;
                    document.getElementById('asteroids-lives').textContent = this.lives;
                    this.ship.x = canvas.width / 2;
                    this.ship.y = canvas.height / 2;
                    this.ship.thrust.x = 0;
                    this.ship.thrust.y = 0;
                    
                    if (this.lives <= 0) {
                        this.gameOver();
                        return;
                    }
                }
                
                // Colisão com balas
                for (let j = this.bullets.length - 1; j >= 0; j--) {
                    const bullet = this.bullets[j];
                    const bulletDx = bullet.x - asteroid.x;
                    const bulletDy = bullet.y - asteroid.y;
                    const bulletDistance = Math.sqrt(bulletDx * bulletDx + bulletDy * bulletDy);
                    
                    if (bulletDistance < asteroid.radius) {
                        this.score += 100;
                        document.getElementById('asteroids-score').textContent = this.score;
                        this.asteroids.splice(i, 1);
                        this.bullets.splice(j, 1);
                        this.createAsteroids(1);
                        break;
                    }
                }
            }
            
            requestAnimationFrame(() => this.update());
        },
        
        shoot() {
            this.bullets.push({
                x: this.ship.x,
                y: this.ship.y,
                angle: this.ship.angle,
                speed: 5
            });
        },
        
        shootSpecial() {
            if (this.specialAmmo > 0) {
                this.specialAmmo--;
                document.getElementById('special-ammo').textContent = this.specialAmmo;
                
                // Disparar 3 balas em leque
                for (let i = -1; i <= 1; i++) {
                    this.bullets.push({
                        x: this.ship.x,
                        y: this.ship.y,
                        angle: this.ship.angle + i * 0.3,
                        speed: 6
                    });
                }
                
                // Mostrar efeito
                const indicator = document.getElementById('power-up-indicator');
                indicator.style.display = 'block';
                setTimeout(() => {
                    indicator.style.display = 'none';
                }, 1000);
            }
        },
        
        gameOver() {
            this.running = false;
            ctx.fillStyle = 'white';
            ctx.font = '30px Arial';
            ctx.fillText('GAME OVER', canvas.width/2 - 80, canvas.height/2);
            updateRanking('asteroids', this.score);
        }
    };
    
    // Controles
    document.addEventListener('keydown', (e) => {
        if (!asteroidsGame.running) return;
        
        if (e.key === 'ArrowLeft') asteroidsGame.ship.rotation = -0.1;
        if (e.key === 'ArrowRight') asteroidsGame.ship.rotation = 0.1;
        if (e.key === 'ArrowUp') asteroidsGame.ship.thrusting = true;
        if (e.key === ' ') asteroidsGame.shoot();
        if (e.key === 's' || e.key === 'S') asteroidsGame.shootSpecial();
    });
    
    document.addEventListener('keyup', (e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') asteroidsGame.ship.rotation = 0;
        if (e.key === 'ArrowUp') asteroidsGame.ship.thrusting = false;
    });
    
    asteroidsGame.init();
}

function activateSpecialWeapon() {
    if (asteroidsGame && asteroidsGame.running) {
        asteroidsGame.shootSpecial();
    }
}

function resetAsteroids() {
    hideGame('asteroids');
    setTimeout(() => startGame('asteroids'), 100);
}

// ========== JOGO SNAKE NEO ==========
function initSnake() {
    const canvas = document.getElementById('snake-canvas');
    const ctx = canvas.getContext('2d');
    const gridSize = 20;
    const tileCount = canvas.width / gridSize;
    
    snakeGame = {
        snake: [{x: 10, y: 10}],
        food: {x: 15, y: 15},
        dx: 0,
        dy: 0,
        score: 0,
        level: 1,
        length: 1,
        multiplier: 1,
        rainbowMode: false,
        gameLoop: null,
        running: true,
        
        init() {
            this.generateFood();
            this.gameLoop = setInterval(() => this.update(), 150);
        },
        
        update() {
            if (!this.running) return;
            
            this.moveSnake();
            
            if (this.checkCollision()) {
                this.gameOver();
                return;
            }
            
            this.draw();
        },
        
        moveSnake() {
            const head = {x: this.snake[0].x + this.dx, y: this.snake[0].y + this.dy};
            
            // Limites da tela
            if (head.x < 0) head.x = tileCount - 1;
            if (head.x >= tileCount) head.x = 0;
            if (head.y < 0) head.y = tileCount - 1;
            if (head.y >= tileCount) head.y = 0;
            
            this.snake.unshift(head);
            
            // Verificar comida
            if (head.x === this.food.x && head.y === this.food.y) {
                this.score += 10 * this.multiplier;
                this.length++;
                this.multiplier = Math.min(this.multiplier + 0.1, 5);
                
                document.getElementById('snake-score').textContent = this.score;
                document.getElementById('snake-length').textContent = this.length;
                document.getElementById('snake-multiplier').textContent = this.multiplier.toFixed(1) + 'x';
                
                // Level up
                if (this.score >= this.level * 100) {
                    this.level++;
                    document.getElementById('snake-level').textContent = this.level;
                }
                
                this.generateFood();
            } else {
                this.snake.pop();
            }
        },
        
        draw() {
            // Fundo
            ctx.fillStyle = 'black';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            // Grade
            ctx.strokeStyle = 'rgba(0, 243, 255, 0.1)';
            for (let i = 0; i < tileCount; i++) {
                for (let j = 0; j < tileCount; j++) {
                    ctx.strokeRect(i * gridSize, j * gridSize, gridSize, gridSize);
                }
            }
            
            // Cobra
            this.snake.forEach((segment, index) => {
                if (this.rainbowMode) {
                    const hue = (Date.now() * 0.1 + index * 10) % 360;
                    ctx.fillStyle = `hsl(${hue}, 100%, 50%)`;
                } else {
                    if (index === 0) {
                        ctx.fillStyle = '#00f3ff';
                    } else {
                        const intensity = 1 - (index / this.snake.length) * 0.5;
                        ctx.fillStyle = `rgba(0, 163, 255, ${intensity})`;
                    }
                }
                
                ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize - 1, gridSize - 1);
                
                ctx.strokeStyle = '#00f3ff';
                ctx.lineWidth = 2;
                ctx.strokeRect(segment.x * gridSize, segment.y * gridSize, gridSize - 1, gridSize - 1);
            });
            
            // Comida
            ctx.fillStyle = '#ff00e6';
            ctx.beginPath();
            ctx.arc(
                this.food.x * gridSize + gridSize/2,
                this.food.y * gridSize + gridSize/2,
                gridSize/2 - 2, 0, Math.PI * 2
            );
            ctx.fill();
            
            ctx.strokeStyle = '#00f3ff';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(
                this.food.x * gridSize + gridSize/2,
                this.food.y * gridSize + gridSize/2,
                gridSize/2 - 1, 0, Math.PI * 2
            );
            ctx.stroke();
        },
        
        generateFood() {
            this.food = {
                x: Math.floor(Math.random() * tileCount),
                y: Math.floor(Math.random() * tileCount)
            };
            
            for (let segment of this.snake) {
                if (segment.x === this.food.x && segment.y === this.food.y) {
                    this.generateFood();
                    break;
                }
            }
        },
        
        checkCollision() {
            for (let i = 1; i < this.snake.length; i++) {
                if (this.snake[i].x === this.snake[0].x && this.snake[i].y === this.snake[0].y) {
                    return true;
                }
            }
            return false;
        },
        
        activateRainbowMode() {
            this.rainbowMode = !this.rainbowMode;
        },
        
        gameOver() {
            this.running = false;
            clearInterval(this.gameLoop);
            ctx.fillStyle = 'white';
            ctx.font = '30px Arial';
            ctx.fillText('GAME OVER', canvas.width/2 - 80, canvas.height/2);
            updateRanking('snake', this.score);
        }
    };
    
    // Controles
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowUp' && snakeGame.dy === 0) {
            snakeGame.dx = 0;
            snakeGame.dy = -1;
        } else if (e.key === 'ArrowDown' && snakeGame.dy === 0) {
            snakeGame.dx = 0;
            snakeGame.dy = 1;
        } else if (e.key === 'ArrowLeft' && snakeGame.dx === 0) {
            snakeGame.dx = -1;
            snakeGame.dy = 0;
        } else if (e.key === 'ArrowRight' && snakeGame.dx === 0) {
            snakeGame.dx = 1;
            snakeGame.dy = 0;
        } else if (e.key === 'r' || e.key === 'R') {
            snakeGame.activateRainbowMode();
        }
    });
    
    snakeGame.generateFood();
    snakeGame.init();
}

function activateRainbowMode() {
    if (snakeGame && snakeGame.running) {
        snakeGame.activateRainbowMode();
    }
}

function resetSnake() {
    hideGame('snake');
    setTimeout(() => startGame('snake'), 100);
}

// ========== EFEITOS VISUAIS ==========
function createParticles() {
    const container = document.getElementById('particles-container');
    for (let i = 0; i < 50; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = `${Math.random() * 100}vw`;
        particle.style.animationDelay = `${Math.random() * 20}s`;
        container.appendChild(particle);
    }
}

// ========== INICIALIZAÇÃO ==========
document.addEventListener('DOMContentLoaded', function() {
    createParticles();
    displayRanking('asteroids');
    displayRanking('snake');
    
    console.log('🎮 CYBERGAMES v4.0 - Totalmente Funcional!');
    console.log('💫 Desenvolvido por Emily Cristiane');
});