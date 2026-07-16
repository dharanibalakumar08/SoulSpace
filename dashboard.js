/**
 * Dashboard Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Check Authentication
    const user = Utils.getData('user');
    if (!user || !user.isAuthenticated) {
        window.location.href = 'login.html';
        return;
    }

    // 2. Initialize mock data for dashboard if not present
    initializeMockData();

    // 4. Update Dashboard UI
    updateDashboardUI();

    // 5. Sidebar mobile toggle
    const menuToggle = document.getElementById('menu-toggle');
    if (menuToggle) {
        menuToggle.addEventListener('click', () => {
            const sidebar = document.querySelector('.sidebar');
            if (sidebar) sidebar.classList.toggle('open');
        });
    }

    // 6. Refresh UI stats when background MongoDB sync completes
    document.addEventListener('syncComplete', () => {
        const fullHabits = Utils.getData('full_habits', []);
        const simple = fullHabits.slice(0, 3).map(h => ({
            name: h.name,
            progress: h.completed ? 100 : 0
        }));
        Utils.saveData('habits', simple);
        updateDashboardUI();
    });

});

function initializeMockData() {
    if (!Utils.getData('wellnessScore')) Utils.saveData('wellnessScore', 85);
    if (!Utils.getData('tasksCompleted')) Utils.saveData('tasksCompleted', 12);
    if (!Utils.getData('focusMinutes')) Utils.saveData('focusMinutes', 120);
    
    const habits = Utils.getData('habits');
    if (!habits) {
        Utils.saveData('habits', [
            { name: 'Drink Water', progress: 80 },
            { name: 'Read a Book', progress: 50 },
            { name: 'Meditate', progress: 100 }
        ]);
    }
}

function updateDashboardUI() {
    // Stats
    const scoreEl = document.getElementById('stat-wellness');
    const tasksEl = document.getElementById('stat-tasks');
    const focusEl = document.getElementById('stat-focus');

    if (scoreEl) {
        scoreEl.textContent = Utils.getData('wellnessScore') + '/100';
        scoreEl.parentElement.querySelector('.progress-fill').style.width = Utils.getData('wellnessScore') + '%';
    }
    
    if (tasksEl) tasksEl.textContent = Utils.getData('tasksCompleted');
    if (focusEl) focusEl.textContent = Utils.getData('focusMinutes') + 'm';

    // Habits List
    const habitsList = document.getElementById('dashboard-habits-list');
    if (habitsList) {
        const habits = Utils.getData('habits') || [];
        habitsList.innerHTML = habits.map(h => `
            <div class="list-item">
                <div style="flex: 1;">
                    <div style="display: flex; justify-content: space-between;">
                        <span>${h.name}</span>
                        <span>${h.progress}%</span>
                    </div>
                    <div class="progress-bar-bg">
                        <div class="progress-fill" style="width: ${h.progress}%; background: ${h.progress === 100 ? 'var(--success)' : 'var(--primary)'}"></div>
                    </div>
                </div>
            </div>
        `).join('');
    }
}
