/**
 * Timer and Breathing Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    /* ---------------------------------
       Pomodoro Timer
    --------------------------------- */
    let timerInterval = null;
    let timeLeft = 25 * 60; // default 25 mins
    let isRunning = false;

    const display = document.getElementById('timer-display');
    const startBtn = document.getElementById('timer-start');
    const pauseBtn = document.getElementById('timer-pause');
    const resetBtn = document.getElementById('timer-reset');
    const modeBtns = document.querySelectorAll('.mode-btn');

    function updateDisplay() {
        if (!display) return;
        const minutes = Math.floor(timeLeft / 60);
        const seconds = timeLeft % 60;
        display.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    modeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            modeBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            timeLeft = parseInt(btn.getAttribute('data-time')) * 60;
            updateDisplay();
            if (isRunning) {
                clearInterval(timerInterval);
                isRunning = false;
                startBtn.textContent = 'Start';
            }
        });
    });

    if (startBtn) {
        startBtn.addEventListener('click', () => {
            if (isRunning) return;
            isRunning = true;
            timerInterval = setInterval(() => {
                if (timeLeft > 0) {
                    timeLeft--;
                    updateDisplay();
                } else {
                    clearInterval(timerInterval);
                    isRunning = false;
                    Utils.showToast('Timer Complete!', 'success');
                    
                    // Add focus minutes logic
                    const currentMode = document.querySelector('.mode-btn.active').getAttribute('data-time');
                    if (currentMode == '25') {
                        let totalFocus = Utils.getData('focusMinutes', 0);
                        Utils.saveData('focusMinutes', totalFocus + 25);

                        // Asynchronously log focus session record on MongoDB Atlas
                        Utils.api.logFocus(25).then(() => {
                            Utils.showToast('Focus session logged to cloud tracker!', 'success');
                        }).catch(err => console.warn('Local save successful. Server log failed:', err));
                    }
                }
            }, 1000);
        });
    }

    if (pauseBtn) {
        pauseBtn.addEventListener('click', () => {
            clearInterval(timerInterval);
            isRunning = false;
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            clearInterval(timerInterval);
            isRunning = false;
            const currentModeTime = parseInt(document.querySelector('.mode-btn.active').getAttribute('data-time'));
            timeLeft = currentModeTime * 60;
            updateDisplay();
        });
    }


    /* ---------------------------------
       Breathing Animation
    --------------------------------- */
    const circle = document.getElementById('breathing-circle');
    const bStartBtn = document.getElementById('breath-start');
    const bStopBtn = document.getElementById('breath-stop');
    let breathInterval = null;
    let breathState = 0; // 0: Inhale, 1: Hold, 2: Exhale, 3: Hold

    function breathingCycle() {
        if (!circle) return;
        if (breathState === 0) {
            circle.textContent = 'Inhale';
            circle.classList.add('inhale');
        } else if (breathState === 1) {
            circle.textContent = 'Hold';
        } else if (breathState === 2) {
            circle.textContent = 'Exhale';
            circle.classList.remove('inhale');
        } else if (breathState === 3) {
            circle.textContent = 'Hold';
        }
        breathState = (breathState + 1) % 4;
    }

    if (bStartBtn) {
        bStartBtn.addEventListener('click', () => {
            if (breathInterval) return; // Already running
            breathState = 0;
            breathingCycle();
            breathInterval = setInterval(breathingCycle, 4000); // 4s for each phase (Box breathing)
        });
    }

    if (bStopBtn) {
        bStopBtn.addEventListener('click', () => {
            clearInterval(breathInterval);
            breathInterval = null;
            if (circle) {
                circle.classList.remove('inhale');
                circle.textContent = 'Ready';
            }
        });
    }
});
