// Photo Data
const photoData = {
    foot: [
        "assets/foot1.JPG"
    ],
    forum: [
        "assets/fei.jpg",
        "assets/fei2.jpg"
    ],
    aai: [
        "assets/aai.jpg",
        "assets/aai2.jpeg"
    ],
    chronos: [
        "assets/36h.jpeg"
    ]
};

// ========================================
// FLIP CARD SYSTEM (Gallery)
// ========================================
function initHoverPreview() {
    // Clean up any existing galleries first (prevent duplicates if re-run)
    document.querySelectorAll('.flip-gallery').forEach(el => el.remove());

    const cards = document.querySelectorAll('[data-preview-id]');
    cards.forEach(card => {
        const id = card.getAttribute('data-preview-id');
        const images = photoData[id];
        const backFace = card.querySelector('.card-back');

        if (images && images.length > 0 && backFace) {
            // Create container
            const gallery = document.createElement('div');
            gallery.className = 'flip-gallery';

            images.forEach(src => {
                const img = document.createElement('img');
                img.src = src;
                img.className = 'flip-img';
                gallery.appendChild(img);
            });

            backFace.appendChild(gallery);
        }
    });
}

// ========================================
// MINI GAME LOGIC (Contrôleur IoT)
// ========================================
function initMiniGame() {
    const canvas = document.getElementById('miniGameCanvas');
    if (!canvas) return;

    // Set canvas resolution to match display size
    function resizeCanvas() {
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width;
        canvas.height = rect.height;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const ctx = canvas.getContext('2d');
    const overlay = document.getElementById('gameOverlay');
    const scoreDisplay = document.getElementById('scoreDisplay');

    // Images
    const imgPlayer = new Image();
    imgPlayer.src = 'assets/voiture1.png';

    const imgObstacle = new Image();
    imgObstacle.src = 'assets/voiture2.png';

    // Game State
    let isPlaying = false;
    let score = 0;
    let animationId;

    // Player
    const player = {
        x: canvas.width / 2 - 20,
        y: 0, // Will be calculated 
        width: 40,
        height: 60,
        speed: 5
    };

    // Update player x on resize to stay continuously relative if needed, 
    // but for now just ensuring it's valid on restart is enough.

    // Obstacles
    let obstacles = [];
    let frame = 0;

    // Inputs
    const keys = {
        ArrowLeft: false,
        ArrowRight: false
    };

    // HITBOX CONFIGURATION
    const hitboxMarginX = 4;
    const hitboxMarginY = 3;

    window.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            keys[e.key] = true;
            if (isPlaying) e.preventDefault();
        }
    });

    window.addEventListener('keyup', (e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            keys[e.key] = false;
        }
    });

    overlay.addEventListener('click', startGame);

    function startGame() {
        if (isPlaying) return;
        isPlaying = true;
        score = 0;
        frame = 0;
        obstacles = [];
        overlay.classList.add('hidden');
        player.x = canvas.width / 2 - player.width / 2;
        scoreDisplay.textContent = `Score: ${score}`;
        animate();
    }

    function stopGame() {
        isPlaying = false;
        cancelAnimationFrame(animationId);
        overlay.innerHTML = `<span>Game Over!<br>Score: ${score}<br>Cliquer pour rejouer</span>`;
        overlay.classList.remove('hidden');
    }

    function animate() {
        if (!isPlaying) return;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Move Player
        if (keys.ArrowLeft && player.x > 0) {
            player.x -= player.speed;
        }
        if (keys.ArrowRight && player.x + player.width < canvas.width) {
            player.x += player.speed;
        }

        // Draw Player (Image with Auto-Ratio & Bottom Align)
        if (imgPlayer.complete && imgPlayer.naturalWidth > 0) {
            const ratio = imgPlayer.naturalHeight / imgPlayer.naturalWidth;
            player.height = player.width * ratio;
            // Always align to bottom with 10px margin
            player.y = canvas.height - player.height - 10;

            ctx.drawImage(imgPlayer, player.x, player.y, player.width, player.height);
        } else {
            // Fallback
            player.y = canvas.height - 70;
            ctx.fillStyle = '#3B82F6';
            ctx.fillRect(player.x, player.y, player.width, player.height);
        }

        // Manage Obstacles
        if (frame % 50 === 0) {
            const width = 40;
            let height = 60;
            if (imgObstacle.complete && imgObstacle.naturalWidth > 0) {
                const obsRatio = imgObstacle.naturalHeight / imgObstacle.naturalWidth;
                height = width * obsRatio;
            }

            obstacles.push({
                x: Math.random() * (canvas.width - width),
                y: -height,
                width: width,
                height: height,
                speed: 3 + Math.floor(score / 5)
            });
        }

        // Update & Draw Obstacles
        for (let i = 0; i < obstacles.length; i++) {
            let obs = obstacles[i];
            obs.y += obs.speed;

            if (imgObstacle.complete) {
                ctx.save();
                ctx.translate(obs.x + obs.width / 2, obs.y + obs.height / 2);
                ctx.rotate(Math.PI);
                ctx.drawImage(imgObstacle, -obs.width / 2, -obs.height / 2, obs.width, obs.height);
                ctx.restore();
            } else {
                ctx.fillStyle = '#EF4444';
                ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
            }

            // COLLISION
            if (
                player.x + hitboxMarginX < obs.x + obs.width - hitboxMarginX &&
                player.x + player.width - hitboxMarginX > obs.x + hitboxMarginX &&
                player.y + hitboxMarginY < obs.y + obs.height - hitboxMarginY &&
                player.height + player.y - hitboxMarginY > obs.y + hitboxMarginY
            ) {
                stopGame();
                return;
            }

            if (obs.y > canvas.height) {
                obstacles.splice(i, 1);
                score++;
                scoreDisplay.textContent = `Score: ${score}`;
                i--;
            }
        }

        frame++;
        animationId = requestAnimationFrame(animate);
    }
}

// ========================================
// INITIALIZATION (One Listener)
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    // 1. Scroll Animations
    const reveals = document.querySelectorAll('.reveal, .hero-content');
    const revealOnScroll = () => {
        const windowHeight = window.innerHeight;
        const elementVisible = 50;
        reveals.forEach((reveal) => {
            const elementTop = reveal.getBoundingClientRect().top;
            if (elementTop < windowHeight - elementVisible) {
                reveal.classList.add('active');
            }
        });
    };
    window.addEventListener('scroll', revealOnScroll);
    revealOnScroll();

    // 2. Active Nav State
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');
    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (scrollY >= (sectionTop - sectionHeight / 3)) {
                current = section.getAttribute('id');
            }
        });
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href').includes(current)) {
                link.classList.add('active');
            }
        });
    });

    // 3. Init Features
    initHoverPreview();
    initMiniGame();
});
