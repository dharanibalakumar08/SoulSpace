/**
 * Habits Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    
    // Default Habits if none exist
    let habits = Utils.getData('full_habits');
    if (!habits) {
        habits = [
            { id: 1, name: 'Drink Water', icon: 'ph-drop', color: '#3b82f6', completed: false, streak: 5 },
            { id: 2, name: 'Read a Book', icon: 'ph-book', color: '#8b5cf6', completed: true, streak: 12 },
            { id: 3, name: 'Meditate', icon: 'ph-flower-lotus', color: '#10b981', completed: false, streak: 2 },
            { id: 4, name: 'Exercise', icon: 'ph-barbell', color: '#ef4444', completed: false, streak: 0 }
        ];
        Utils.saveData('full_habits', habits);
    }

    // Render Habits
    function renderHabits() {
        const container = document.getElementById('habits-container');
        if (!container) return;

        const habitsData = Utils.getData('full_habits', []);
        
        if (habitsData.length === 0) {
            container.innerHTML = '<p class="text-secondary text-center">No habits added yet.</p>';
            return;
        }

        container.innerHTML = habitsData.map(h => `
            <div class="habit-card">
                <div class="habit-info">
                    <div class="habit-icon" style="background: ${h.color}">
                        <i class="ph ${h.icon}"></i>
                    </div>
                    <div>
                        <h4 style="margin: 0; font-size: 1.1rem; text-decoration: ${h.completed ? 'line-through' : 'none'}; opacity: ${h.completed ? 0.6 : 1}">${h.name}</h4>
                        <div class="streak-badge" style="margin-top: 0.25rem;">
                            <i class="ph ph-fire"></i> ${h.streak} Day Streak
                        </div>
                    </div>
                </div>
                <div class="habit-actions">
                    <button class="icon-btn toggle-habit-btn" data-id="${h.id}" style="color: ${h.completed ? 'var(--success)' : 'var(--text-secondary)'}; border: 2px solid ${h.completed ? 'var(--success)' : 'var(--glass-border)'};">
                        <i class="ph ph-check"></i>
                    </button>
                    <button class="icon-btn delete-habit-btn" data-id="${h.id}" style="color: var(--danger); font-size: 1rem;">
                        <i class="ph ph-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');

        // Attach listeners
        document.querySelectorAll('.toggle-habit-btn').forEach(btn => {
            btn.addEventListener('click', (e) => toggleHabit(e.currentTarget.getAttribute('data-id')));
        });

        document.querySelectorAll('.delete-habit-btn').forEach(btn => {
            btn.addEventListener('click', (e) => deleteHabit(e.currentTarget.getAttribute('data-id')));
        });
    }

    async function toggleHabit(id) {
        let currentHabits = Utils.getData('full_habits', []);
        const habit = currentHabits.find(h => h.id == id);
        if (habit) {
            if (!habit.completed) {
                habit.streak += 1;
                Utils.showToast(`${habit.name} completed! Keep the streak alive!`, 'success');
            } else {
                habit.streak = Math.max(0, habit.streak - 1);
            }
            habit.completed = !habit.completed;
            Utils.saveData('full_habits', currentHabits);
            
            // Sync with dashboard summary data
            syncDashboardHabits(currentHabits);
            renderHabits();

            // API Sync to MongoDB Atlas
            try {
                await Utils.api.updateHabit(id, { completed: habit.completed, streak: habit.streak });
            } catch (err) {
                console.warn('Server toggle failed, will auto-sync on next refresh:', err);
            }
        }
    }

    async function deleteHabit(id) {
        let currentHabits = Utils.getData('full_habits', []);
        currentHabits = currentHabits.filter(h => h.id != id);
        Utils.saveData('full_habits', currentHabits);
        syncDashboardHabits(currentHabits);
        renderHabits();

        // API Sync to MongoDB Atlas
        try {
            await Utils.api.deleteHabit(id);
            Utils.showToast('Habit removed successfully', 'success');
        } catch (err) {
            console.warn('Server delete failed, will auto-sync on next refresh:', err);
        }
    }

    function syncDashboardHabits(fullHabits) {
        // Map to simpler format for dashboard widget
        const simple = fullHabits.slice(0,3).map(h => ({
            name: h.name,
            progress: h.completed ? 100 : 0
        }));
        Utils.saveData('habits', simple);
    }

    // Modal Logic
    const modal = document.getElementById('habit-modal');
    const addBtn = document.getElementById('add-habit-btn');
    const saveBtn = document.getElementById('save-habit-btn');

    if (addBtn) addBtn.addEventListener('click', () => modal.style.display = 'flex');

    if (saveBtn) {
        saveBtn.addEventListener('click', async () => {
            const name = document.getElementById('new-habit-name').value.trim();
            const icon = document.getElementById('new-habit-icon').value;
            
            if (!name) {
                Utils.showToast('Please enter a habit name', 'error');
                return;
            }

            const currentHabits = Utils.getData('full_habits', []);
            const colors = ['#3b82f6', '#8b5cf6', '#10b981', '#ef4444', '#f59e0b'];
            
            const newHabit = {
                id: Date.now().toString(), // temporary string id
                name,
                icon,
                color: colors[Math.floor(Math.random() * colors.length)],
                completed: false,
                streak: 0
            };

            currentHabits.push(newHabit);
            Utils.saveData('full_habits', currentHabits);
            syncDashboardHabits(currentHabits);
            renderHabits();
            
            document.getElementById('new-habit-name').value = '';
            modal.style.display = 'none';

            // API Sync to MongoDB Atlas
            try {
                const res = await Utils.api.saveHabit(newHabit);
                if (res && res._id) {
                    // Update the local cache habit ID to match the server'sObjectID
                    const updated = Utils.getData('full_habits', []);
                    const match = updated.find(h => h.id == newHabit.id);
                    if (match) {
                        match.id = res._id;
                        Utils.saveData('full_habits', updated);
                        renderHabits();
                    }
                }
                Utils.showToast('Habit synchronized to cloud sanctuary!', 'success');
            } catch (err) {
                console.warn('Server save failed, will auto-sync on next refresh:', err);
                Utils.showToast('Habit saved locally!', 'info');
            }
        });
    }

    // Refresh UI list when background MongoDB sync completes
    document.addEventListener('syncComplete', () => {
        renderHabits();
    });

    renderHabits();
});
