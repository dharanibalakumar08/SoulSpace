/**
 * Settings Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    
    // Load current user
    const user = Utils.getData('user');
    if (user) {
        document.getElementById('setting-name').value = user.name;
        document.getElementById('setting-email').value = user.email;
    }

    // Theme selector
    const themeBtns = document.querySelectorAll('.theme-select-btn');
    const currentTheme = Utils.getData('theme', 'theme-calm-ocean');

    themeBtns.forEach(btn => {
        if (btn.getAttribute('data-theme') === currentTheme) {
            btn.style.border = '2px solid var(--primary)';
        } else {
            btn.style.border = 'none';
        }

        btn.addEventListener('click', () => {
            const newTheme = btn.getAttribute('data-theme');
            document.body.className = newTheme;
            Utils.saveData('theme', newTheme);
            
            themeBtns.forEach(b => b.style.border = 'none');
            btn.style.border = '2px solid var(--primary)';
        });
    });

    // Load saved preferences
    const preferences = Utils.getData('preferences', {
        sound: true,
        notifications: true,
        privacy: false
    });
    
    document.getElementById('toggle-sound').checked = preferences.sound;
    document.getElementById('toggle-notifications').checked = preferences.notifications;
    document.getElementById('toggle-privacy').checked = preferences.privacy;

    // Avatar Selection
    let selectedAvatar = Utils.getData('avatar', { type: 'icon', value: 'ph-dog' });
    const avatarCards = document.querySelectorAll('.avatar-card');

    avatarCards.forEach(card => {
        if (selectedAvatar.type === 'icon' && card.getAttribute('data-avatar') === selectedAvatar.value) {
            card.classList.add('active');
        }

        card.addEventListener('click', () => {
            avatarCards.forEach(c => c.classList.remove('active'));
            card.classList.add('active');
            selectedAvatar = { type: 'icon', value: card.getAttribute('data-avatar') };
        });
    });

    // Save Settings
    const saveBtn = document.getElementById('save-settings-btn');
    if (saveBtn) {
        saveBtn.addEventListener('click', async () => {
            const newName = document.getElementById('setting-name').value.trim();
            if (!newName) {
                Utils.showToast('Name cannot be empty', 'error');
                return;
            }

            const originalText = saveBtn.innerHTML;
            saveBtn.disabled = true;
            saveBtn.innerHTML = '<i class="ph ph-spinner-gap loading-spinner"></i> Saving settings...';

            const preferences = {
                sound: document.getElementById('toggle-sound').checked,
                notifications: document.getElementById('toggle-notifications').checked,
                privacy: document.getElementById('toggle-privacy').checked
            };

            try {
                // Asynchronously update MongoDB Atlas directly
                await Utils.api.updateProfile({
                    name: newName,
                    preferences: preferences,
                    avatar: selectedAvatar
                });

                // Update local storage cache
                if (user) {
                    user.name = newName;
                    Utils.saveData('user', user);
                }
                Utils.saveData('preferences', preferences);
                Utils.saveData('avatar', selectedAvatar);

                Utils.showToast('Settings saved successfully to your inner sanctuary!', 'success');
                
                // Reload page to reflect profile name and avatar in topbar
                setTimeout(() => window.location.reload(), 1000);
            } catch (err) {
                Utils.showToast(err.message || 'Failed to sync settings with server.', 'error');
                saveBtn.disabled = false;
                saveBtn.innerHTML = originalText;
            }
        });
    }

    // Advanced Actions
    const resetTutorialBtn = document.getElementById('reset-tutorial-btn');
    if (resetTutorialBtn) {
        resetTutorialBtn.addEventListener('click', () => {
            if (window.initTutorial) {
                window.initTutorial();
            }
        });
    }

    const resetSettingsBtn = document.getElementById('reset-settings-btn');
    if (resetSettingsBtn) {
        resetSettingsBtn.addEventListener('click', () => {
            if(confirm("Are you sure you want to reset all app data? This cannot be undone.")) {
                localStorage.clear();
                window.location.href = '../index.html';
            }
        });
    }
});
