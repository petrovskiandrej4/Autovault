// Get canvas and context
const canvas = document.getElementById('tetris');
const context = canvas.getContext('2d');

// Set canvas size explicitly
canvas.width = 300;
canvas.height = 600;

// Get score element
const scoreElement = document.getElementById('score');

// Game state
let gameStarted = false;
let gamePaused = false;
let gameLoop = null;
let dropCounter = 0;
let dropInterval = 1000;
let lastTime = 0;
let gameOver = false;
let score = 0;
let level = 1;

// Update the music control variables
let musicEnabled = true;
const tetrisTheme = new Audio('https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3');
tetrisTheme.loop = true;
tetrisTheme.volume = 0.5;

// Update the game over animation object
const gameOverAnimation = {
    isAnimating: false,
    alpha: 0,
    particles: [],
    createParticle: function(x, y, color) {
        return {
            x: x,
            y: y,
            color: color,
            size: Math.random() * 4 + 2,
            speedX: (Math.random() - 0.5) * 8,
            speedY: (Math.random() - 0.5) * 8,
            life: 1
        };
    },
    update: function() {
        this.alpha = Math.min(1, this.alpha + 0.02);
        this.particles = this.particles.filter(particle => {
            particle.x += particle.speedX;
            particle.y += particle.speedY;
            particle.life -= 0.02;
            return particle.life > 0;
        });
    },
    draw: function(context) {
        // Draw semi-transparent overlay
        context.fillStyle = `rgba(0, 0, 0, ${this.alpha * 0.7})`;
        context.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw particles
        this.particles.forEach(particle => {
            context.fillStyle = `${particle.color}${Math.floor(particle.life * 255).toString(16).padStart(2, '0')}`;
            context.beginPath();
            context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            context.fill();
        });
        
        // Draw game over text
        context.save();
        context.fillStyle = `rgba(255, 255, 255, ${this.alpha})`;
        context.font = 'bold 48px Arial';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        
        // Add text shadow
        context.shadowColor = 'rgb(255, 255, 255)';
        context.shadowBlur = 10;
        context.shadowOffsetX = 2;
        context.shadowOffsetY = 2;
        
        // Draw main text
        context.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 30);
        
        // Draw score
        context.font = '24px Arial';
        context.fillText(`Final Score: ${score}`, canvas.width / 2, canvas.height / 2 + 20);
        
        // Draw restart message
        context.font = '20px Arial';
        context.fillText('Press S to Restart', canvas.width / 2, canvas.height / 2 + 60);
        
        context.restore();
    },
    reset: function() {
        this.isAnimating = false;
        this.alpha = 0;
        this.particles = [];
    }
};

// Add pause animation variables
let pauseAnimation = {
    alpha: 0,
    scale: 1,
    isAnimating: false
};

// Add after the gameOverAnimation object
const dropAnimation = {
    isAnimating: false,
    particles: [],
    createParticle: function(x, y, color) {
        return {
            x: x,
            y: y,
            color: color,
            size: Math.random() * 3 + 2,
            speedX: (Math.random() - 0.5) * 4,
            speedY: (Math.random() - 0.5) * 4,
            life: 1
        };
    },
    update: function() {
        this.particles = this.particles.filter(particle => {
            particle.x += particle.speedX;
            particle.y += particle.speedY;
            particle.life -= 0.02;
            return particle.life > 0;
        });
    },
    draw: function(context) {
        this.particles.forEach(particle => {
            context.fillStyle = `${particle.color}${Math.floor(particle.life * 255).toString(16).padStart(2, '0')}`;
            context.beginPath();
            context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            context.fill();
        });
    }
};

// Add after the gameOverAnimation object
const youLoseAnimation = {
    isAnimating: false,
    alpha: 0,
    shakeOffset: 0,
    particles: [],
    createParticle: function(x, y, color) {
        return {
            x: x,
            y: y,
            color: color,
            size: Math.random() * 6 + 3,
            speedX: (Math.random() - 0.5) * 12,
            speedY: (Math.random() - 0.5) * 12,
            life: 1,
            rotation: Math.random() * Math.PI * 2,
            rotationSpeed: (Math.random() - 0.5) * 0.2
        };
    },
    update: function() {
        this.alpha = Math.min(1, this.alpha + 0.03);
        this.shakeOffset = Math.sin(Date.now() / 50) * 5;
        
        this.particles = this.particles.filter(particle => {
            particle.x += particle.speedX;
            particle.y += particle.speedY;
            particle.rotation += particle.rotationSpeed;
            particle.life -= 0.015;
            return particle.life > 0;
        });
    },
    draw: function(context) {
        // Draw semi-transparent overlay with red tint
        context.fillStyle = `rgba(255, 0, 0, ${this.alpha * 0.3})`;
        context.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw particles
        this.particles.forEach(particle => {
            context.save();
            context.translate(particle.x, particle.y);
            context.rotate(particle.rotation);
            context.fillStyle = `${particle.color}${Math.floor(particle.life * 255).toString(16).padStart(2, '0')}`;
            context.fillRect(-particle.size/2, -particle.size/2, particle.size, particle.size);
            context.restore();
        });
        
        // Draw YOU LOSE text with shake effect
        context.save();
        context.translate(canvas.width / 2 + this.shakeOffset, canvas.height / 2);
        
        // Add text shadow
        context.shadowColor = 'rgba(255, 0, 0, 0.8)';
        context.shadowBlur = 20;
        context.shadowOffsetX = 0;
        context.shadowOffsetY = 0;
        
        // Draw main text
        context.fillStyle = `rgba(255, 255, 255, ${this.alpha})`;
        context.font = 'bold 64px Arial';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText('YOU LOSE!', 0, -40);
        
        // Draw score
        context.font = '32px Arial';
        context.fillText(`Score: ${score}`, 0, 20);
        
        // Draw restart message with pulse
        const pulseIntensity = Math.sin(Date.now() / 200) * 0.2 + 0.8;
        context.font = '24px Arial';
        context.fillStyle = `rgba(255, 255, 255, ${pulseIntensity * this.alpha})`;
        context.fillText('Press S to Try Again', 0, 80);
        
        context.restore();
    },
    reset: function() {
        this.isAnimating = false;
        this.alpha = 0;
        this.shakeOffset = 0;
        this.particles = [];
    }
};

// Update the gameOverEffect object
const gameOverEffect = {
    isAnimating: false,
    alpha: 0,
    shakeOffset: 0,
    particles: [],
    textScale: 0,
    textRotation: 0,
    createParticle: function(x, y, color) {
        return {
            x: x,
            y: y,
            color: color,
            size: Math.random() * 12 + 6,
            speedX: (Math.random() - 0.5) * 20,
            speedY: (Math.random() - 0.5) * 20,
            life: 1,
            rotation: Math.random() * Math.PI * 2,
            rotationSpeed: (Math.random() - 0.5) * 0.3,
            gravity: 0.2,
            bounce: 0.8
        };
    },
    update: function() {
        this.alpha = Math.min(1, this.alpha + 0.02);
        this.shakeOffset = Math.sin(Date.now() / 30) * 10;
        this.textScale = Math.min(1, this.textScale + 0.03);
        this.textRotation = Math.sin(Date.now() / 500) * 0.1;
        
        this.particles = this.particles.filter(particle => {
            // Apply gravity and bounce
            particle.speedY += particle.gravity;
            particle.x += particle.speedX;
            particle.y += particle.speedY;
            
            // Bounce off bottom
            if (particle.y > canvas.height - particle.size/2) {
                particle.y = canvas.height - particle.size/2;
                particle.speedY *= -particle.bounce;
            }
            
            // Bounce off sides
            if (particle.x < particle.size/2 || particle.x > canvas.width - particle.size/2) {
                particle.speedX *= -0.8;
            }
            
            particle.rotation += particle.rotationSpeed;
            particle.life -= 0.005; // Slower fade out
            return particle.life > 0;
        });
        
        // Add new particles occasionally
        if (this.particles.length < 100 && Math.random() < 0.1) {
            const x = Math.random() * canvas.width;
            const y = 0;
            const colors = ['#ff0000', '#ff4444', '#ff8888', '#ffcccc'];
            const color = colors[Math.floor(Math.random() * colors.length)];
            this.particles.push(this.createParticle(x, y, color));
        }
    },
    draw: function(context) {
        // Draw semi-transparent overlay with red tint
        const gradient = context.createLinearGradient(0, 0, 0, canvas.height);
        gradient.addColorStop(0, `rgba(255, 0, 0, ${this.alpha * 0.2})`);
        gradient.addColorStop(1, `rgba(255, 0, 0, ${this.alpha * 0.4})`);
        context.fillStyle = gradient;
        context.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw particles
        this.particles.forEach(particle => {
            context.save();
            context.translate(particle.x, particle.y);
            context.rotate(particle.rotation);
            
            // Draw particle with glow
            context.shadowColor = particle.color;
            context.shadowBlur = 10;
            context.fillStyle = `${particle.color}${Math.floor(particle.life * 255).toString(16).padStart(2, '0')}`;
            context.fillRect(-particle.size/2, -particle.size/2, particle.size, particle.size);
            
            context.restore();
        });
        
        // Draw game over text with effects
        context.save();
        context.translate(canvas.width / 2 + this.shakeOffset, canvas.height / 2);
        context.rotate(this.textRotation);
        
        // Add text shadow with multiple layers
        context.shadowColor = 'rgba(255, 0, 0, 0.8)';
        context.shadowBlur = 20;
        context.shadowOffsetX = 0;
        context.shadowOffsetY = 0;
        
        // Scale text for animation
        const scale = 0.5 + this.textScale * 0.5;
        context.scale(scale, scale);
        
        // Draw main text with gradient
        const textGradient = context.createLinearGradient(-100, -50, 100, 50);
        textGradient.addColorStop(0, '#ffffff');
        textGradient.addColorStop(0.5, '#ffffff');
        textGradient.addColorStop(1, '#ffffff');
        
        context.fillStyle = textGradient;
        context.font = 'bold 72px Arial';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        
        // Add stronger glow effect for the text
        context.shadowColor = 'rgba(255, 255, 255, 0.8)';
        context.shadowBlur = 30;
        context.shadowOffsetX = 0;
        context.shadowOffsetY = 0;
        
        context.fillText('GAME OVER', 0, -40);
        
        // Draw score with glow
        context.shadowBlur = 15;
        context.font = '36px Arial';
        context.fillStyle = `rgba(255, 255, 255, ${this.alpha})`;
        context.fillText(`Score: ${score}`, 0, 20);
        
        // Draw restart message with pulse
        const pulseIntensity = Math.sin(Date.now() / 200) * 0.2 + 0.8;
        context.font = '28px Arial';
        context.fillStyle = `rgba(255, 255, 255, ${pulseIntensity * this.alpha})`;
        context.fillText('Press S to Try Again', 0, 80);
        
        context.restore();
    },
    reset: function() {
        this.isAnimating = false;
        this.alpha = 0;
        this.shakeOffset = 0;
        this.textScale = 0;
        this.textRotation = 0;
        this.particles = [];
    }
};

// Tetromino colors with gradients
const colors = {
    'I': {
        main: '#00f0f0',
        light: '#7ff7f7',
        dark: '#00c0c0'
    },
    'J': {
        main: '#0000f0',
        light: '#7070ff',
        dark: '#0000c0'
    },
    'L': {
        main: '#f0a000',
        light: '#ffd070',
        dark: '#c08000'
    },
    'O': {
        main: '#f0f000',
        light: '#ffff70',
        dark: '#c0c000'
    },
    'S': {
        main: '#00f000',
        light: '#70ff70',
        dark: '#00c000'
    },
    'T': {
        main: '#a000f0',
        light: '#d070ff',
        dark: '#8000c0'
    },
    'Z': {
        main: '#f00000',
        light: '#ff7070',
        dark: '#c00000'
    }
};

// Tetromino shapes
const pieces = {
    'I': [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]],
    'J': [[2, 0, 0], [2, 2, 2], [0, 0, 0]],
    'L': [[0, 0, 3], [3, 3, 3], [0, 0, 0]],
    'O': [[4, 4], [4, 4]],
    'S': [[0, 5, 5], [5, 5, 0], [0, 0, 0]],
    'T': [[0, 6, 0], [6, 6, 6], [0, 0, 0]],
    'Z': [[7, 7, 0], [0, 7, 7], [0, 0, 0]]
};

const player = {
    pos: {x: 0, y: 0},
    matrix: null,
    score: 0
};

const arena = createMatrix(10, 20);

function createMatrix(w, h) {
    const matrix = [];
    while (h--) {
        matrix.push(new Array(w).fill(0));
    }
    return matrix;
}

function createPiece(type) {
    if (!pieces[type]) {
        console.error('Invalid piece type:', type);
        return createMatrix(4, 4); // Return empty matrix as fallback
    }
    return pieces[type];
}

// Add retro background pattern
function drawRetroBackground() {
    const time = Date.now() / 1000;
    const gridSize = 30;
    
    // Create retro gradient background
    const gradient = context.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#1a1a2e');   // Dark blue
    gradient.addColorStop(0.5, '#16213e'); // Medium blue
    gradient.addColorStop(1, '#0f3460');   // Deep blue
    context.fillStyle = gradient;
    context.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw pixelated grid pattern
    context.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    context.lineWidth = 1;
    
    // Draw vertical lines with varying opacity
    for (let x = 0; x <= canvas.width; x += gridSize) {
        const opacity = 0.1 + Math.sin(x / 50 + time) * 0.05;
        context.strokeStyle = `rgba(255, 255, 255, ${opacity})`;
        context.beginPath();
        context.moveTo(x, 0);
        context.lineTo(x, canvas.height);
        context.stroke();
    }
    
    // Draw horizontal lines with varying opafcity
    for (let y = 0; y <= canvas.height; y += gridSize) {
        const opacity = 0.1 + Math.cos(y / 50 + time) * 0.05;
        context.strokeStyle = `rgba(255, 255, 255, ${opacity})`;
        context.beginPath();
        context.moveTo(0, y);
        context.lineTo(canvas.width, y);
        context.stroke();
    }
    
    // Add retro scanlines effect
    const scanlineHeight = 2;
    const scanlineOpacity = 0.1;
    context.fillStyle = `rgba(0, 0, 0, ${scanlineOpacity})`;
    for (let y = 0; y < canvas.height; y += scanlineHeight * 2) {
        context.fillRect(0, y, canvas.width, scanlineHeight);
    }
    
    // Add subtle pixel noise
    const noiseOpacity = 0.03;
    context.fillStyle = `rgba(255, 255, 255, ${noiseOpacity})`;
    for (let i = 0; i < 100; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        context.fillRect(x, y, 1, 1);
    }
}

// Update the draw function
function draw() {
    // Draw retro background
    drawRetroBackground();
    
    if (!gameStarted) {
        if (gameOver && gameOverEffect.isAnimating) {
            gameOverEffect.update();
            gameOverEffect.draw(context);
        } else {
            drawStartMessage();
        }
        return;
    }
    
    drawMatrix(arena, {x: 0, y: 0});
    if (player.matrix) {
        drawMatrix(player.matrix, player.pos);
    }
    
    // Draw drop animation particles
    if (dropAnimation.isAnimating) {
        dropAnimation.draw(context);
        dropAnimation.update();
        if (dropAnimation.particles.length === 0) {
            dropAnimation.isAnimating = false;
        }
    }
    
    // Draw you lose animation
    if (gameOver && youLoseAnimation.isAnimating) {
        youLoseAnimation.update();
        youLoseAnimation.draw(context);
    }
    
    // Draw game over animation
    if (gameOver && gameOverEffect.isAnimating) {
        gameOverEffect.update();
        gameOverEffect.draw(context);
    }
    
    // Draw pause animation
    if (gamePaused) {
        // Create a pulsing overlay
        const pulseIntensity = Math.sin(Date.now() / 500) * 0.1;
        context.fillStyle = `rgba(0, 0, 0, ${0.7 + pulseIntensity})`;
        context.fillRect(0, 0, canvas.width, canvas.height);
        
        // Save the current context state
        context.save();
        
        // Center the text
        context.translate(canvas.width / 2, canvas.height / 2);
        
        // Create pulsing scale effect
        const scale = 1 + Math.sin(Date.now() / 300) * 0.05;
        context.scale(scale, scale);
        
        // Draw "PAUSED" text with gradient and glow
        context.font = 'bold 48px Inter';
        const gradient = context.createLinearGradient(-100, -30, 100, 30);
        gradient.addColorStop(0, '#fff');
        gradient.addColorStop(0.5, '#a8b2ff');
        gradient.addColorStop(1, '#fff');
        context.fillStyle = gradient;
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        
        // Add text shadow for glow effect
        context.shadowColor = 'rgba(255, 255, 255, 0.5)';
        context.shadowBlur = 20;
        context.fillText('PAUSED', 0, 0);
        
        // Reset shadow
        context.shadowBlur = 0;
        
        // Draw continue message with fade effect
        const messageOpacity = 0.7 + Math.sin(Date.now() / 1000) * 0.3;
        context.font = '24px Inter';
        context.fillStyle = `rgba(255, 255, 255, ${messageOpacity})`;
        context.fillText('Press O to Continue', 0, 50);
        
        // Restore the context state
        context.restore();
        
        // Draw animated border
        const borderWidth = 4;
        const borderAlpha = 0.5 + Math.sin(Date.now() / 200) * 0.2;
        context.strokeStyle = `rgba(255, 255, 255, ${borderAlpha})`;
        context.lineWidth = borderWidth;
        context.strokeRect(
            borderWidth / 2,
            borderWidth / 2,
            canvas.width - borderWidth,
            canvas.height - borderWidth
        );
        
        // Draw corner accents
        const cornerSize = 20;
        const cornerAlpha = 0.8 + Math.sin(Date.now() / 400) * 0.2;
        context.fillStyle = `rgba(255, 255, 255, ${cornerAlpha})`;
        
        // Top-left corner
        context.fillRect(0, 0, cornerSize, borderWidth);
        context.fillRect(0, 0, borderWidth, cornerSize);
        
        // Top-right corner
        context.fillRect(canvas.width - cornerSize, 0, cornerSize, borderWidth);
        context.fillRect(canvas.width - borderWidth, 0, borderWidth, cornerSize);
        
        // Bottom-left corner
        context.fillRect(0, canvas.height - borderWidth, cornerSize, borderWidth);
        context.fillRect(0, canvas.height - cornerSize, borderWidth, cornerSize);
        
        // Bottom-right corner
        context.fillRect(canvas.width - cornerSize, canvas.height - borderWidth, cornerSize, borderWidth);
        context.fillRect(canvas.width - borderWidth, canvas.height - cornerSize, borderWidth, cornerSize);
    }
}

function merge(arena, player) {
    if (!player || !player.matrix) return;
    
    player.matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                // Ensure we're within bounds of the arena
                if (y + player.pos.y >= 0 && y + player.pos.y < arena.length &&
                    x + player.pos.x >= 0 && x + player.pos.x < arena[0].length) {
                    arena[y + player.pos.y][x + player.pos.x] = value;
                }
            }
        });
    });
}

function rotate(matrix, dir) {
    for (let y = 0; y < matrix.length; ++y) {
        for (let x = 0; x < y; ++x) {
            [
                matrix[x][y],
                matrix[y][x],
            ] = [
                matrix[y][x],
                matrix[x][y],
            ];
        }
    }
    if (dir > 0) {
        matrix.forEach(row => row.reverse());
    } else {
        matrix.reverse();
    }
}

function collide(arena, player) {
    if (!player || !player.matrix) return false;
    
    const [m, o] = [player.matrix, player.pos];
    for (let y = 0; y < m.length; ++y) {
        for (let x = 0; x < m[y].length; ++x) {
            if (m[y][x] !== 0 &&
                (arena[y + o.y] &&
                arena[y + o.y][x + o.x]) !== 0) {
                return true;
            }
        }
    }
    return false;
}

function playerDrop() {
    if (!player || !player.matrix) return;
    
    player.pos.y++;
    if (collide(arena, player)) {
        player.pos.y--;
        merge(arena, player);
        playerReset();
        arenaSweep();
        updateScore();
    }
    dropCounter = 0;
}

function playerMove(dir) {
    if (!player || !player.matrix) return;
    
    player.pos.x += dir;
    if (collide(arena, player)) {
        player.pos.x -= dir;
    }
}

function playerReset() {
    const pieces = 'TJLOSZI';
    const pieceType = pieces[Math.floor(Math.random() * pieces.length)];
    player.matrix = createPiece(pieceType);
    player.pos.y = 0;
    player.pos.x = Math.floor(arena[0].length / 2) - Math.floor(player.matrix[0].length / 2);
    
    // Check if the new piece immediately collides (game over)
    if (collide(arena, player)) {
        // Set game over state
        gameOver = true;
        gameStarted = false;
        
        // Stop the music
        if (musicEnabled) {
            tetrisTheme.pause();
        }
        
        // Create initial particles for game over effect
        gameOverEffect.particles = [];
        for (let i = 0; i < 300; i++) {
            const x = Math.random() * canvas.width;
            const y = Math.random() * canvas.height;
            const colors = ['#ff0000', '#f7fff9', '#ff8888', '#c9c9c9'];
            const color = colors[Math.floor(Math.random() * colors.length)];
            gameOverEffect.particles.push(gameOverEffect.createParticle(x, y, color));
        }
        
        // Start the game over animation
        gameOverEffect.isAnimating = true;
        gameOverEffect.alpha = 0;
        gameOverEffect.textScale = 0;
        gameOverEffect.textRotation = 0;
        gameOverEffect.shakeOffset = 0;
        
        // Force a redraw
        draw();
    }
}

function playerRotate(dir) {
    const pos = player.pos.x;
    let offset = 1;
    rotate(player.matrix, dir);
    while (collide(arena, player)) {
        player.pos.x += offset;
        offset = -(offset + (offset > 0 ? 1 : -1));
        if (offset > player.matrix[0].length) {
            rotate(player.matrix, -dir);
            player.pos.x = pos;
            return;
        }
    }
}

function arenaSweep() {
    let linesCleared = 0;
    
    outer: for (let y = arena.length - 1; y >= 0; --y) {
        for (let x = 0; x < arena[y].length; ++x) {
            if (arena[y][x] === 0) {
                continue outer;
            }
        }
        
        // Remove the completed line
        const row = arena.splice(y, 1)[0].fill(0);
        arena.unshift(row);
        y++;
        
        linesCleared++;
    }
    
    // Update score based on lines cleared
    if (linesCleared > 0) {
        // Score system: 100 points per line, with bonus for multiple lines
        const linePoints = [0, 100, 300, 500, 800]; // Points for 0, 1, 2, 3, 4 lines
        score += linePoints[linesCleared] * (level + 1);
        updateScore();
        
        // Create line clear effect
        createLineClearEffect(linesCleared);
    }
}

function createLineClearEffect(linesCleared) {
    const effect = document.createElement('div');
    effect.style.position = 'absolute';
    effect.style.left = `${canvas.offsetLeft}px`;
    effect.style.top = `${canvas.offsetTop}px`;
    effect.style.width = `${canvas.width}px`;
    effect.style.height = `${canvas.height}px`;
    effect.style.background = 'rgba(255, 255, 255, 0.2)';
    effect.style.pointerEvents = 'none';
    effect.style.transition = 'opacity 0.3s ease-out';
    document.body.appendChild(effect);
    
    // Add score popup
    const scorePopup = document.createElement('div');
    scorePopup.style.position = 'absolute';
    scorePopup.style.left = '50%';
    scorePopup.style.top = '50%';
    scorePopup.style.transform = 'translate(-50%, -50%)';
    scorePopup.style.color = '#fff';
    scorePopup.style.fontSize = '24px';
    scorePopup.style.fontWeight = 'bold';
    scorePopup.style.textShadow = '0 0 10px rgba(255,255,255,0.5)';
    scorePopup.style.pointerEvents = 'none';
    scorePopup.textContent = `${linesCleared} LINES!`;
    effect.appendChild(scorePopup);
    
    setTimeout(() => {
        effect.style.opacity = '0';
        setTimeout(() => effect.remove(), 300);
    }, 200);
}

function updateScore() {
    scoreElement.textContent = `Score: ${score}`;
    
    // Update level based on score
    const newLevel = Math.floor(score / 1000) + 1;
    if (newLevel !== level) {
        level = newLevel;
        dropInterval = 1000 - (level - 1) * 100; // Speed up as level increases
        dropInterval = Math.max(100, dropInterval); // Don't go faster than 100ms
    }
}

// Add music control functions
function toggleMusic() {
    musicEnabled = !musicEnabled;
    if (musicEnabled) {
        tetrisTheme.play();
        document.getElementById('musicButton').textContent = '🔊';
        document.getElementById('musicButton').title = 'Press M to Mute';
    } else {
        tetrisTheme.pause();
        document.getElementById('musicButton').textContent = '🔇';
        document.getElementById('musicButton').title = 'Press M to Unmute';
    }
}

// Add keyboard event listener for mute/unmute
document.addEventListener('keydown', event => {
    if (event.key === 'M' || event.key === 'm') {
        toggleMusic();
        // Add visual feedback for the keypress
        const musicButton = document.getElementById('musicButton');
        musicButton.style.transform = 'scale(0.95)';
        setTimeout(() => {
            musicButton.style.transform = 'scale(1)';
        }, 100);
    }
});

// Update the startGame function
function startGame() {
    if (gameStarted && !gameOver) return;
    
    // Reset game state
    arena.forEach(row => row.fill(0));
    score = 0;
    level = 1;
    dropInterval = 1000;
    gameOver = false;
    gameOverEffect.reset();
    
    // Start the game
    gameStarted = true;
    gamePaused = false;
    playerReset();
    updateScore();
    
    // Start music if enabled
    if (musicEnabled) {
        tetrisTheme.play();
        document.getElementById('musicButton').textContent = '🔊';
        document.getElementById('musicButton').title = 'Press M to Mute';
    } else {
        document.getElementById('musicButton').textContent = '🔇';
        document.getElementById('musicButton').title = 'Press M to Unmute';
    }
    
    // Start the game loop if it's not already running
    if (!gameLoop) {
        lastTime = 0;
        gameLoop = requestAnimationFrame(update);
    }
}

// Update the togglePause function
function togglePause() {
    if (!gameStarted || gameOver) return;
    
    gamePaused = !gamePaused;
    if (gamePaused) {
        tetrisTheme.pause();
    } else if (musicEnabled) {
        tetrisTheme.play();
    }
}

function update(time = 0) {
    if (!gameStarted) {
        requestAnimationFrame(update);
        return;
    }
    
    if (!gamePaused) {
        const deltaTime = time - lastTime;
        lastTime = time;
        
        dropCounter += deltaTime;
        if (dropCounter > dropInterval) {
            playerDrop();
            dropCounter = 0;
        }
    }
    
    draw();
    requestAnimationFrame(update);
}

// Event listeners
// Remove start button event listener since we're using S key
// startButton.addEventListener('click', startGame);

// Add smooth movement for keyboard controls
let moveCounter = 0;
const moveInterval = 50; // Milliseconds between moves when holding a key

document.addEventListener('keydown', event => {
    if (event.keyCode === 83) { // S key
        if (!gameStarted || gameOver) {
            startGame();
            return;
        }
    }
    
    if (!gameStarted || gamePaused) return;
    
    switch (event.keyCode) {
        case 37: // Left arrow
            playerMove(-1);
            break;
        case 39: // Right arrow
            playerMove(1);
            break;
        case 40: // Down arrow
            playerDrop();
            break;
        case 38: // Up arrow
            playerRotate(1);
            break;
        case 84: // T key for instant drop
            playerDropInstant();
            break;
        case 80: // P key
            togglePause();
            break;
    }
});

// Add separate event listener for unpause
document.addEventListener('keydown', event => {
    if (gamePaused && event.keyCode === 79) { // O key
        togglePause();
    }
});

// Add event listener for music toggle
document.addEventListener('keydown', event => {
    if (event.key === 'M' || event.key === 'm') {
        toggleMusic();
    }
});

// Replace the playerDropInstant function
function playerDropInstant() {
    if (!player || !player.matrix) return;
    
    // Get piece color for effects - with safety checks
    let pieceColor = '#ffffff'; // Default color
    try {
        const pieceType = Object.keys(colors)[player.matrix[0][0] -1];
        if (pieceType && colors[pieceType]) {
            pieceColor = colors[pieceType].main;
        }
    } catch (e) {
        console.log('Error getting piece color:', e);
    }
    
    // Create drop trail effect
    const trailEffect = () => {
        const trail = document.createElement('div');
        trail.style.position = 'absolute';
        trail.style.left = `${canvas.offsetLeft}px`;
        trail.style.top = `${canvas.offsetTop}px`;
        trail.style.width = `${canvas.width}px`;
        trail.style.height = `${canvas.height}px`;
        trail.style.background = `linear-gradient(to bottom, ${pieceColor}20, transparent)`;
        trail.style.pointerEvents = 'none';
        trail.style.transition = 'opacity 0.3s ease-out';
        document.body.appendChild(trail);
        
        setTimeout(() => {
            trail.style.opacity = '0';
            setTimeout(() => trail.remove(), 300);
        }, 50);
    };
    
    // Move piece down until collision
    while (!collide(arena, player)) {
        player.pos.y++;
    }
    
    // Create impact particles
    player.matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                const posX = (x + player.pos.x) * 30 + 15;
                const posY = (y + player.pos.y) * 30 + 15;
                for (let i = 0; i < 5; i++) {
                    dropAnimation.particles.push(dropAnimation.createParticle(posX, posY, pieceColor));
                }
            }
        });
    });
    
    // Move back up one step after collision
    player.pos.y--;
    
    // Create trail effect
    trailEffect();
    
    // Start particle animation
    dropAnimation.isAnimating = true;
    
    merge(arena, player);
    playerReset();
    arenaSweep();
    updateScore();
}

// Update the controls text in the HTML
document.querySelector('.controls').innerHTML = `
    <h2>How to Play</h2>
    <p>S : Start/Restart game</p>
    <p>← → : Move left/right</p>
    <p>↑ : Rotate</p>
    <p>↓ : Soft drop</p>
    <p>T : Hard drop</p>
    <p>P : Pause game</p>
    <p>O : Unpause game</p>
`;

// Add start message to the canvas
function drawStartMessage() {
    context.fillStyle = 'rgba(0, 0, 0, 0.7)';
    context.fillRect(0, 0, canvas.width, canvas.height);
    
    context.font = '24px Inter';
    context.fillStyle = '#fff';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText('Press S to Start', canvas.width / 2, canvas.height / 2);
}

// Initialize the game
document.addEventListener('DOMContentLoaded', () => {
    gameStarted = false;
    draw();
    update();
});

// Update the drawMatrix function to have a more retro look
function drawMatrix(matrix, offset) {
    if (!matrix) return;
    
    matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                const pieceType = Object.keys(colors)[value - 1];
                const color = colors[pieceType];
                
                // Draw shadow with retro style
                const shadowOffset = 2;
                context.fillStyle = 'rgba(0, 0, 0, 0.5)';
                context.fillRect(
                    (x + offset.x) * 30 + shadowOffset,
                    (y + offset.y) * 30 + shadowOffset,
                    29,
                    29
                );
                
                // Draw main block with retro style
                const gradient = context.createLinearGradient(
                    (x + offset.x) * 30,
                    (y + offset.y) * 30,
                    (x + offset.x) * 30 + 29,
                    (y + offset.y) * 30 + 29
                );
                
                gradient.addColorStop(0, color.light);
                gradient.addColorStop(0.5, color.main);
                gradient.addColorStop(1, color.dark);
                
                context.fillStyle = gradient;
                context.fillRect(
                    (x + offset.x) * 30,
                    (y + offset.y) * 30,
                    29,
                    29
                );
                
                // Draw pixelated highlight
                context.strokeStyle = 'rgba(255, 255, 255, 0.5)';
                context.lineWidth = 2;
                context.beginPath();
                context.moveTo((x + offset.x) * 30, (y + offset.y) * 30);
                context.lineTo((x + offset.x) * 30 + 29, (y + offset.y) * 30);
                context.lineTo((x + offset.x) * 30 + 29, (y + offset.y) * 30 + 29);
                context.stroke();
                
                // Draw pixelated shadow
                context.strokeStyle = 'rgba(0, 0, 0, 0.3)';
                context.lineWidth = 2;
                context.beginPath();
                context.moveTo((x + offset.x) * 30, (y + offset.y) * 30);
                context.lineTo((x + offset.x) * 30, (y + offset.y) * 30 + 29);
                context.lineTo((x + offset.x) * 30 + 29, (y + offset.y) * 30 + 29);
                context.stroke();
            }
        });
    });
} 