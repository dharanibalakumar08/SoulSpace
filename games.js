/**
 * Global Games Logic
 * Handles overlay transitions and ESC toggle
 */

let currentGame = null;

// Expose globally
window.openGame = function(gameId) {
    const overlay = document.getElementById('game-overlay-container');
    const gameView = document.getElementById(`game-${gameId}`);
    const audio = document.getElementById(`audio-${gameId}`);
    
    if (!overlay || !gameView) return;

    // Reset all game views
    document.querySelectorAll('.game-view').forEach(v => v.classList.remove('active'));
    
    // Activate target game
    gameView.classList.add('active');
    overlay.classList.add('active');
    currentGame = gameId;

    // Initialize game logic if it exists globally
    if (gameId === 'garden' && window.initGratitudeGarden) {
        window.initGratitudeGarden();
    } else if (gameId === 'forest' && window.initCalmForest) {
        window.initCalmForest();
    }

    // Attempt to play audio (catch error if file doesn't exist)
    if (audio) {
        // Only play if sound preference is true
        const prefs = Utils.getData('preferences', { sound: true });
        if (prefs.sound) {
            audio.play().catch(e => console.warn(`Audio ${gameId} not found or blocked:`, e));
        }
    }
};

window.closeGame = function() {
    if (!currentGame) return;

    const overlay = document.getElementById('game-overlay-container');
    const audio = document.getElementById(`audio-${currentGame}`);
    
    if (overlay) {
        overlay.classList.remove('active');
    }

    if (audio) {
        audio.pause();
    }

    // Cleanup game logic if needed
    if (currentGame === 'forest' && window.stopCalmForest) {
        window.stopCalmForest();
    }

    currentGame = null;
};

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    const closeBtn = document.getElementById('game-close-btn');
    if (closeBtn) {
        closeBtn.addEventListener('click', window.closeGame);
    }

    // ESC key listener
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && currentGame) {
            window.closeGame();
        }
    });
});
