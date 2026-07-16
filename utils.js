/**
 * Global Utility Functions
 */

const Utils = {
    /**
     * Show a toast notification
     * @param {string} message 
     * @param {string} type - 'success', 'error', 'info'
     */
    showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast glass ${type}`;
        
        let icon = 'ph-info';
        if (type === 'success') icon = 'ph-check-circle';
        if (type === 'error') icon = 'ph-warning-circle';

        toast.innerHTML = `
            <i class="ph ${icon} text-lg"></i>
            <span>${message}</span>
        `;

        container.appendChild(toast);

        // Trigger animation
        setTimeout(() => toast.classList.add('show'), 10);

        // Remove toast
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    },

    /**
     * Save data to localStorage
     * @param {string} key 
     * @param {any} data 
     */
    /**
     * Save data to localStorage
     * @param {string} key 
     * @param {any} data 
     */
    saveData(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            // Trigger automatic sync for writes when authenticated
            if (this.getData('user')) {
                this.api.syncWrite(key, data);
            }
            return true;
        } catch (e) {
            console.error('Error saving data', e);
            return false;
        }
    },

    /**
     * Load data from localStorage
     * @param {string} key 
     * @param {any} defaultData 
     * @returns {any}
     */
    getData(key, defaultData = null) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : defaultData;
        } catch (e) {
            console.error('Error loading data', e);
            return defaultData;
        }
    },

    /**
     * Initialize simple tab switching
     * @param {string} containerSelector 
     */
    initTabs(containerSelector) {
        const container = document.querySelector(containerSelector);
        if (!container) return;

        const tabBtns = container.querySelectorAll('[data-tab]');
        const tabContents = container.querySelectorAll('.tab-content');

        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const target = btn.getAttribute('data-tab');
                
                // Remove active class from all
                tabBtns.forEach(b => b.classList.remove('active'));
                tabContents.forEach(c => c.classList.remove('active'));
                
                // Add active class to current
                btn.classList.add('active');
                document.getElementById(target)?.classList.add('active');
            });
        });
    },

    /**
     * REST API Layer
     */
    api: {
        baseUrl: 'http://localhost:5000/api',

        async request(endpoint, options = {}) {
            const token = localStorage.getItem('accessToken');
            const headers = {
                'Content-Type': 'application/json',
                ...options.headers
            };
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }

            try {
                const response = await fetch(`${this.baseUrl}${endpoint}`, {
                    ...options,
                    headers
                });

                const data = await response.json();
                if (!response.ok) {
                    throw new Error(data.error || 'Server error occurred');
                }
                return data;
            } catch (err) {
                console.error(`API Error on ${endpoint}:`, err);
                // Check if it's a network/connection error
                if (err instanceof TypeError && err.message === 'Failed to fetch') {
                    throw new Error('Could not connect to backend server (port 5000). Please ensure it is running: "npm run dev"');
                }
                throw err;
            }
        },

        // Auth endpoints
        async signup(name, email, password) {
            return this.request('/auth/signup', {
                method: 'POST',
                body: JSON.stringify({ name, email, password })
            });
        },

        async login(email, password) {
            return this.request('/auth/login', {
                method: 'POST',
                body: JSON.stringify({ email, password })
            });
        },

        async logout() {
            return this.request('/auth/logout', {
                method: 'POST'
            });
        },

        async getMe() {
            return this.request('/auth/me');
        },

        async updateProfile(profileData) {
            return this.request('/auth/profile', {
                method: 'PUT',
                body: JSON.stringify(profileData)
            });
        },

        // Mood endpoints
        async saveMood(moodLog) {
            const emojis = {
                amazing: '✨', happy: '😊', good: '🙂', okay: '😐', sad: '😢',
                anxious: '😰', stressed: '😫', exhausted: '🥱', angry: '😡'
            };
            return this.request('/mood', {
                method: 'POST',
                body: JSON.stringify({
                    mood: moodLog.mood,
                    intensity: parseInt(moodLog.intensity) || 5,
                    notes: moodLog.notes || '',
                    emoji: emojis[moodLog.mood] || '😐',
                    date: new Date()
                })
            });
        },

        async fetchMoods() {
            return this.request('/mood?limit=50');
        },

        // Journal endpoints
        async saveJournal(title, content) {
            return this.request('/journal', {
                method: 'POST',
                body: JSON.stringify({ title, content })
            });
        },

        async fetchJournals() {
            return this.request('/journal');
        },

        // Habit endpoints
        async saveHabit(habit) {
            return this.request('/habits', {
                method: 'POST',
                body: JSON.stringify({
                    name: habit.name,
                    icon: habit.icon || 'ph-check',
                    color: habit.color || '#3b82f6',
                    completed: habit.completed || false,
                    streak: habit.streak || 0,
                    frequency: 'daily'
                })
            });
        },

        async fetchHabits() {
            return this.request('/habits');
        },

        async updateHabit(id, fields) {
            return this.request(`/habits/${id}`, {
                method: 'PUT',
                body: JSON.stringify(fields)
            });
        },

        async deleteHabit(id) {
            return this.request(`/habits/${id}`, {
                method: 'DELETE'
            });
        },

        // Focus endpoints
        async logFocus(durationMinutes) {
            return this.request('/focus', {
                method: 'POST',
                body: JSON.stringify({ duration: durationMinutes })
            });
        },

        // Community endpoints
        async fetchPosts() {
            return this.request('/community');
        },

        async createPost(title, content, category = 'General') {
            return this.request('/community', {
                method: 'POST',
                body: JSON.stringify({ title, content, category, isAnonymous: true })
            });
        },

        // Write synchronizer to replicate localStorage edits to MongoDB Atlas
        async syncWrite(key, data) {
            try {
                if (key === 'preferences' || key === 'avatar' || key === 'needsOnboarding' || key === 'theme') {
                    await this.updateProfile({ [key]: data });
                } else if (key === 'focusMinutes') {
                    await this.updateProfile({ focusMinutes: data });
                } else if (key === 'garden_items') {
                    await this.updateProfile({ 'gameProgress.garden_items': data });
                }
            } catch (err) {
                console.warn('Sync write error (retrying next load):', err);
            }
        },

        // Server to Client Pull Synchronizer
        async syncWithServer() {
            if (!localStorage.getItem('accessToken')) return;
            try {
                // 1. Pull user profile & settings
                const me = await this.getMe();
                if (me && me.user) {
                    const user = me.user;
                    localStorage.setItem('user', JSON.stringify({
                        email: user.email,
                        name: user.name,
                        isAuthenticated: true,
                        needsOnboarding: user.needsOnboarding
                    }));
                    if (user.avatar) localStorage.setItem('avatar', JSON.stringify(user.avatar));
                    if (user.theme) {
                        localStorage.setItem('theme', user.theme);
                        document.body.className = user.theme;
                    }
                    if (user.preferences) localStorage.setItem('preferences', JSON.stringify(user.preferences));
                    if (user.gameProgress && user.gameProgress.garden_items) {
                        localStorage.setItem('garden_items', JSON.stringify(user.gameProgress.garden_items));
                    }
                    if (user.focusMinutes !== undefined) {
                        localStorage.setItem('focusMinutes', JSON.stringify(user.focusMinutes));
                    }
                }

                // 2. Pull habits
                try {
                    const habitsRes = await this.fetchHabits();
                    if (habitsRes && Array.isArray(habitsRes)) {
                        const clientHabits = habitsRes.map(h => ({
                            id: h._id,
                            name: h.name,
                            icon: h.icon,
                            color: h.color,
                            completed: h.completed,
                            streak: h.streak || 0
                        }));
                        localStorage.setItem('full_habits', JSON.stringify(clientHabits));
                    }
                } catch (e) {}

                // 3. Pull moods
                try {
                    const moodsRes = await this.fetchMoods();
                    if (moodsRes && Array.isArray(moodsRes.moods)) {
                        const clientMoods = moodsRes.moods.map(m => ({
                            id: m._id,
                            date: new Date(m.date).toLocaleDateString(),
                            time: new Date(m.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                            mood: m.mood,
                            intensity: m.intensity,
                            notes: m.notes
                        }));
                        localStorage.setItem('moodLogs', JSON.stringify(clientMoods));
                    }
                } catch (e) {}

                // 4. Pull journals
                try {
                    const journalsRes = await this.fetchJournals();
                    if (journalsRes && Array.isArray(journalsRes)) {
                        const clientJournals = journalsRes.map(j => ({
                            id: j._id,
                            date: new Date(j.createdAt).toLocaleDateString(),
                            title: j.title,
                            content: j.content,
                            preview: j.content.substring(0, 50) + (j.content.length > 50 ? '...' : '')
                        }));
                        localStorage.setItem('journals', JSON.stringify(clientJournals));
                    }
                } catch (e) {}

            } catch (err) {
                console.error('Data synchronization failed:', err);
            }
        }
    }
};

window.Utils = Utils;
