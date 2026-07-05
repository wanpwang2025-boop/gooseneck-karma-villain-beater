// 確保頁面指定了 pageStyle，否則預設為 'zh'
const currentStyle = typeof pageStyle !== 'undefined' ? pageStyle : 'zh';
let isCasting = false;

// 4. 除錯面板記錄器
function logDebug(msg) {
    const el = document.getElementById('debug-log');
    if (el) el.textContent = `[Debug Log] ${msg}`;
}

// 宣告一個全域 AudioContext 來共用
let audioCtx = null;

// 初始化音效
function initAudio() {
    if (audioCtx) return;
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext) {
            audioCtx = new AudioContext();
            logDebug("AudioContext 成功初始化！");
            if (audioCtx.state === 'suspended') {
                audioCtx.resume().then(() => logDebug("AudioContext 成功解鎖恢復！"));
            }
        }
    } catch (e) {
        logDebug(`初始化音效失敗: ${e.message}`);
    }
}

window.addEventListener('click', initAudio, { once: true });
window.addEventListener('touchstart', initAudio, { once: true });

// 音效合成器
function playSound(type) {
    try {
        if (!audioCtx) {
            initAudio();
        }
        if (!audioCtx || audioCtx.state === 'suspended') {
            logDebug("提示：請先點擊網頁任意處以播放音效。");
            return;
        }

        const ctx = audioCtx;
        
        if (type === 'zh' || type === 'jp') {
            // 木雕/木質撞擊聲 (低沉木質雙擊)
            const playWoodClick = (delay, pitch, duration) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(pitch, ctx.currentTime + delay);
                osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + delay + duration);
                
                gain.gain.setValueAtTime(0.3, ctx.currentTime + delay);
                gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + delay + duration);
                
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(ctx.currentTime + delay);
                osc.stop(ctx.currentTime + delay + duration);
            };
            
            playWoodClick(0, 180, 0.12);
            playWoodClick(0.08, 150, 0.15);
            logDebug("已觸發擲筊音效");
        } else if (type === 'eu') {
            // 金屬硬幣落地聲 (清脆高頻金屬音)
            const playMetalClick = (delay, pitch, duration) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(pitch, ctx.currentTime + delay);
                osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + delay + duration);
                
                gain.gain.setValueAtTime(0.2, ctx.currentTime + delay);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
                
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(ctx.currentTime + delay);
                osc.stop(ctx.currentTime + delay + duration);
            };
            playMetalClick(0, 1200, 0.08);
            playMetalClick(0.06, 1400, 0.2);
            logDebug("已觸發金屬星盤音效");
        }
    } catch (e) {
        logDebug(`播放音效出錯: ${e.message}`);
    }
}

// 擲筊邏輯
function castCups() {
    if (isCasting) return;
    isCasting = true;
    logDebug("開始擲筊占卜...");

    const cupLeft = document.getElementById('cup-left');
    const cupRight = document.getElementById('cup-right');
    const statusText = document.getElementById('status-text');

    try {
        cupLeft.classList.remove('spinning-left');
        cupRight.classList.remove('spinning-right');
        cupLeft.style.transform = '';
        cupRight.style.transform = '';

        // 如果是中式，在丟出去前先重置為反面（凸面）朝上開始旋轉
        if (currentStyle === 'zh') {
            cupLeft.src = 'PIC/cup_left_convex.png';
            cupRight.src = 'PIC/cup_right_convex.png';
        }

        // 強制重繪
        void cupLeft.offsetWidth;

        const rand = Math.random();
        let result = "";
        let rotL = 0;
        let rotR = 0;

        // 計算筊杯結果與角度
        if (rand < 0.5) {
            result = "聖筊";
            // 聖筊為一平一凸
            rotL = Math.floor(Math.random() * 30) - 15;
            rotR = Math.floor(Math.random() * 30) - 15;
        } else if (rand < 0.75) {
            result = "笑筊";
            // 笑筊為雙平
            rotL = Math.floor(Math.random() * 30) - 15;
            rotR = Math.floor(Math.random() * 30) - 15;
        } else {
            result = "無筊";
            // 無筊為雙凸
            rotL = Math.floor(Math.random() * 30) - 15;
            rotR = Math.floor(Math.random() * 30) - 15;
        }

        cupLeft.style.setProperty('--target-rot-l', `${rotL}deg`);
        cupRight.style.setProperty('--target-rot-r', `${rotR}deg`);

        cupLeft.classList.add('spinning-left');
        cupRight.classList.add('spinning-right');
        
        const actionLabel = currentStyle === 'zh' ? '筊杯' : currentStyle === 'jp' ? '神籤' : '星盤';
        statusText.textContent = `${actionLabel}在空中旋轉中...`;

        // 0.6秒接近落地時撥放音效並切換正反面圖樣
        setTimeout(() => {
            playSound(currentStyle);
            if (currentStyle === 'zh') {
                if (result === "聖筊") {
                    cupLeft.src = 'PIC/cup_left_flat.png';
                    cupRight.src = 'PIC/cup_right_convex.png';
                } else if (result === "笑筊") {
                    cupLeft.src = 'PIC/cup_left_flat.png';
                    cupRight.src = 'PIC/cup_right_flat.png';
                } else {
                    cupLeft.src = 'PIC/cup_left_convex.png';
                    cupRight.src = 'PIC/cup_right_convex.png';
                }
            }
        }, 600);

        setTimeout(() => {
            isCasting = false;

            if (result === "聖筊") {
                statusText.textContent = `【聖筊】神明應允了！賜籤詩一張。`;
                showFortune();
            } else if (result === "笑筊") {
                statusText.textContent = "【笑筊】神明笑了，說法不清，請重新祈求。";
            } else {
                statusText.textContent = "【無筊】神明搖頭，請靜心再次祈求。";
            }
        }, 800);
    } catch (e) {
        logDebug(`執行擲筊時報錯: ${e.message}`);
        isCasting = false;
    }
}

// 顯示籤詩彈窗
function showFortune() {
    const list = FORTUNE_DATABASE[currentStyle];
    const randomIndex = Math.floor(Math.random() * list.length);
    const fortune = list[randomIndex];

    document.getElementById('fortune-title').textContent = fortune.name;
    document.getElementById('fortune-content').textContent = fortune.text;
    document.getElementById('fortune-desc').textContent = fortune.desc;

    document.getElementById('fortune-result-section').classList.remove('hidden');
    unlockFortune(fortune.id);
}

// 關閉籤詩彈窗
function closeFortune() {
    document.getElementById('fortune-result-section').classList.add('hidden');
    document.getElementById('cup-left').style.transform = "rotate(0deg)";
    document.getElementById('cup-right').style.transform = "rotate(0deg)";
}

// 解鎖與儲存
function unlockFortune(id) {
    let unlocked = JSON.parse(localStorage.getItem('fortune_unlocked')) || [];
    if (!unlocked.includes(id)) {
        unlocked.push(id);
        localStorage.setItem('fortune_unlocked', JSON.stringify(unlocked));
    }
    loadGallery();
}

// 載入當前風格的圖鑑
function loadGallery() {
    const unlocked = JSON.parse(localStorage.getItem('fortune_unlocked')) || [];
    const grid = document.getElementById('gallery-grid');
    if (!grid) return;
    grid.innerHTML = "";

    let unlockedCount = 0;
    const list = FORTUNE_DATABASE[currentStyle];

    list.forEach(fortune => {
        const isUnlocked = unlocked.includes(fortune.id);
        const item = document.createElement('div');
        item.className = `gallery-item ${isUnlocked ? 'unlocked' : ''}`;
        
        if (isUnlocked) {
            unlockedCount++;
            item.innerHTML = `
                <strong>${fortune.name}</strong><br>
                <span class="fortune-text-preview">${fortune.text}</span><br>
                <small class="fortune-desc-preview">${fortune.desc}</small>
            `;
        } else {
            item.innerHTML = `
                <div class="lock-icon">🔒</div>
                <strong>No. ${fortune.id.split('-')[1]}</strong><br>
                <small>未解鎖</small>
            `;
        }
        grid.appendChild(item);
    });

    const countEl = document.getElementById('collect-count');
    if (countEl) countEl.textContent = unlockedCount;
}

// 重置當前模式進度
function resetGallery() {
    const label = currentStyle === 'zh' ? '中式傳統' : currentStyle === 'jp' ? '日式神社' : '歐式星盤';
    if (confirm(`確定要清除【${label}】模式（共 60 首籤詩）的已解鎖紀錄嗎？`)) {
        let unlocked = JSON.parse(localStorage.getItem('fortune_unlocked')) || [];
        // 過濾掉當前風格的 ID
        unlocked = unlocked.filter(id => !id.startsWith(currentStyle + '-'));
        localStorage.setItem('fortune_unlocked', JSON.stringify(unlocked));
        loadGallery();
    }
}

// 初始化
window.addEventListener('DOMContentLoaded', loadGallery);
