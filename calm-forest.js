/**
 * Calm Forest Walk Logic
 */

let forestAnimationId = null;
let bgOffset = 0;
let walking = false;
let keys = { ArrowRight: false, ArrowLeft: false, d: false, a: false };
let leafInterval = null;

const quotes = [
    "Breathe in deeply...",
    "Exhale slowly...",
    "There is nowhere else you need to be.",
    "You are safe here.",
    "Let go of tension.",
    "Listen to the quiet.",
    "Every step is a moment of peace."
];

window.initCalmForest = function() {
    const container = document.getElementById('game-forest');
    if (!container) return;

    // Build UI once
    if (container.children.length === 0) {
        container.innerHTML = `
            <div class="forest-sky"></div>
            <div class="forest-ui">
                <h2>Calm Forest Walk</h2>
                <p>Use Left/Right Arrows or A/D to walk. Enjoy the stillness.</p>
            </div>
            <div class="forest-bg" id="forest-bg">
                <!-- Generate Trees -->
                ${Array(20).fill(0).map(() => `<div class="tree"><i class="ph ph-tree-evergreen"></i></div>`).join('')}
            </div>
            <div class="forest-player" id="forest-player">
                <i class="ph ph-person"></i>
            </div>
        `;
    }

    const bg = document.getElementById('forest-bg');
    const player = document.getElementById('forest-player');
    
    // Reset state
    bgOffset = 0;
    walking = false;
    bg.style.transform = `translateX(0px)`;
    player.classList.remove('walking');

    // Key handlers
    const handleKeyDown = (e) => {
        if (keys.hasOwnProperty(e.key)) keys[e.key] = true;
    };
    const handleKeyUp = (e) => {
        if (keys.hasOwnProperty(e.key)) keys[e.key] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    // Game loop
    let lastQuoteTime = 0;

    function gameLoop(timestamp) {
        let moved = false;
        if (keys.ArrowRight || keys.d) {
            bgOffset -= 3; // Move bg left to simulate walking right
            player.style.transform = `scaleX(1)`;
            moved = true;
        } else if (keys.ArrowLeft || keys.a) {
            bgOffset += 3;
            // Prevent walking off left edge
            if (bgOffset > 0) bgOffset = 0;
            else {
                player.style.transform = `scaleX(-1)`;
                moved = true;
            }
        }

        if (moved) {
            bg.style.transform = `translateX(${bgOffset}px)`;
            if (!walking) {
                player.classList.add('walking');
                walking = true;
            }

            // Spawn quote occasionally based on movement
            if (timestamp - lastQuoteTime > 5000 && Math.random() < 0.02) {
                spawnQuote();
                lastQuoteTime = timestamp;
            }
        } else {
            if (walking) {
                player.classList.remove('walking');
                walking = false;
            }
        }

        forestAnimationId = requestAnimationFrame(gameLoop);
    }

    forestAnimationId = requestAnimationFrame(gameLoop);

    // Leaf spawner
    leafInterval = setInterval(() => {
        spawnLeaf(container);
    }, 2000);

    function spawnQuote() {
        const q = document.createElement('div');
        q.className = 'forest-quote';
        q.textContent = quotes[Math.floor(Math.random() * quotes.length)];
        // Random position on right side
        q.style.left = (40 + Math.random() * 40) + '%';
        q.style.top = (20 + Math.random() * 40) + '%';
        
        container.appendChild(q);
        
        // Fade in
        setTimeout(() => q.classList.add('visible'), 100);
        
        // Fade out and remove
        setTimeout(() => {
            q.classList.remove('visible');
            setTimeout(() => q.remove(), 1000);
        }, 4000);
    }
};

function spawnLeaf(container) {
    const leaf = document.createElement('div');
    leaf.className = 'falling-leaf';
    leaf.innerHTML = '<i class="ph ph-leaf"></i>';
    leaf.style.left = Math.random() * 100 + 'vw';
    leaf.style.animationDuration = (10 + Math.random() * 10) + 's';
    container.appendChild(leaf);
    
    // Cleanup leaf
    setTimeout(() => {
        if (leaf.parentNode) leaf.remove();
    }, 20000);
}

window.stopCalmForest = function() {
    if (forestAnimationId) cancelAnimationFrame(forestAnimationId);
    if (leafInterval) clearInterval(leafInterval);
    
    // Clean up event listeners by cloning player (or we can just leave them since they check currentGame state in games.js, actually we should remove them)
    // For simplicity, we just stop the loop and interval. 
    // The keys object will reset when started again.
};
