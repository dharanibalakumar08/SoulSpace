/**
 * Gratitude Garden Logic
 */

let gardenInitialized = false;

window.initGratitudeGarden = function() {
    if (gardenInitialized) return; // Only init UI once
    
    const container = document.getElementById('game-garden');
    if (!container) return;

    // Build UI
    container.innerHTML = `
        <div class="garden-ui">
            <h2 style="margin:0; font-size: 2rem;">Gratitude Garden</h2>
            <p style="margin:0; text-align:center;">Plant a thought, grow a flower.<br>What are you grateful for today?</p>
            <input type="text" id="gratitude-input" class="form-control" style="width: 300px; text-align: center;" placeholder="I am grateful for...">
            <button id="plant-btn" class="btn btn-primary">Plant Gratitude</button>
        </div>
        <div class="garden-ground" id="garden-ground"></div>
    `;

    const ground = document.getElementById('garden-ground');
    const input = document.getElementById('gratitude-input');
    const plantBtn = document.getElementById('plant-btn');

    // Plant assets (Emojis or Icons)
    const plants = ['🌻', '🌷', '🌹', '🌼', '🌲', '🪴', '🌱'];
    const butterflies = ['🦋', '✨'];

    // Load saved plants
    const savedItems = Utils.getData('garden_items', []);
    
    function renderItem(item, animate = false) {
        const el = document.createElement('div');
        el.className = 'garden-item';
        el.textContent = item.emoji;
        el.style.left = item.x + '%';
        el.style.bottom = item.y + 'px';
        el.style.fontSize = item.size + 'rem';
        el.style.zIndex = Math.floor(100 - item.y); // closer = higher z-index

        if (!animate) {
            el.style.animation = 'none';
            el.style.transform = 'scale(1)';
        }

        ground.appendChild(el);
    }

    // Render initial state
    savedItems.forEach(item => renderItem(item, false));
    
    // Spawn some ambient butterflies based on how many plants exist
    for (let i = 0; i < Math.min(10, Math.floor(savedItems.length / 2)); i++) {
        spawnButterfly();
    }

    // Plant new gratitude
    plantBtn.addEventListener('click', () => {
        if (input.value.trim() === '') {
            Utils.showToast("Please enter something you are grateful for.", "error");
            return;
        }

        const randomPlant = plants[Math.floor(Math.random() * plants.length)];
        const newItem = {
            id: Date.now(),
            emoji: randomPlant,
            text: input.value.trim(),
            x: 5 + Math.random() * 90, // 5% to 95%
            y: Math.random() * 80, // 0 to 80px from bottom of ground
            size: 2 + Math.random() * 2 // 2rem to 4rem
        };

        savedItems.push(newItem);
        Utils.saveData('garden_items', savedItems);
        
        renderItem(newItem, true);
        Utils.showToast("Gratitude planted!", "success");
        input.value = '';

        // Chance to spawn butterfly
        if (Math.random() > 0.5) spawnButterfly();
    });

    function spawnButterfly() {
        const b = document.createElement('div');
        b.className = 'butterfly';
        b.textContent = butterflies[Math.floor(Math.random() * butterflies.length)];
        b.style.left = (10 + Math.random() * 80) + '%';
        b.style.top = (20 + Math.random() * 50) + '%';
        b.style.animationDuration = (8 + Math.random() * 5) + 's';
        b.style.animationDelay = (Math.random() * 5) + 's';
        container.appendChild(b);
    }

    gardenInitialized = true;
};
