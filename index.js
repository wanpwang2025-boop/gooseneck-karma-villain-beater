// 1. 籤詩數據庫 (3種風格 x 3首)
const FORTUNE_DATABASE = {
    zh: [
        { id: "zh-1", name: "媽祖籤 第一首", text: "東洋風靜波浪息，魚龍得水自安然。", desc: "【大吉】所求皆順，順水推舟，凡事不用強求。" },
        { id: "zh-2", name: "媽祖籤 第二首", text: "花開結子一半枯，可惜今年汝虛度。", desc: "【中平】時運未至，需等待百花齊放，保守為宜。" },
        { id: "zh-3", name: "媽祖籤 第三首", text: "枯木可惜未逢春，如今且守舊生涯。", desc: "【下下】暫時按兵不動，強行出擊恐有損失。" }
    ],
    jp: [
        { id: "jp-1", name: "御神籤 第一番", text: "青空満月、波静かにして千船進む。", desc: "【大吉】萬事亨通，如晴空明月，順風滿帆。" },
        { id: "jp-2", name: "御神籤 第二番", text: "霧深くして山路迷い、進むに退くに難し。", desc: "【吉】眼前雖有迷霧，然守得雲開見月明，切忌焦躁。" },
        { id: "jp-3", name: "御神籤 第三番", text: "枯れ葉散りて、冬の風骨に染みる。", desc: "【凶】正值嚴冬之考驗，充實自我，靜待春雷。" }
    ],
    eu: [
        { id: "eu-1", name: "星盤 太陽", text: "金色光芒普照，旅人踏上豐收之途。", desc: "【光明】充滿能量的起步，適合採取行動與實踐計畫。" },
        { id: "eu-2", name: "星盤 命運之輪", text: "齒輪交錯轉動，順逆皆是星軌之意。", desc: "【變革】好運與壞運正處於輪轉節點，保持平常心接受變化。" },
        { id: "eu-3", name: "星盤 隱者", text: "提燈照亮足下，孤影亦是智慧之路。", desc: "【沉思】此時適合內省，切勿聽信外界喧囂，尋找內心本質。" }
    ]
};

// 2. 筊杯外觀定義
const CUP_STYLES = {
    zh: { emoji: "☯️", name: "木雕筊杯" },
    jp: { emoji: "⛩️", name: "日式神社" },
    eu: { emoji: "🔮", name: "歐式星盤" }
};

let currentStyle = 'zh';
let isCasting = false;

// 3. 風格切換
function switchStyle(style) {
    if (isCasting) return;
    currentStyle = style;
    
    // 更新按鈕狀態
    document.getElementById('btn-zh').classList.toggle('active', style === 'zh');
    document.getElementById('btn-jp').classList.toggle('active', style === 'jp');
    document.getElementById('btn-eu').classList.toggle('active', style === 'eu');
    
    // 更新筊杯圖案
    const emoji = CUP_STYLES[style].emoji;
    document.getElementById('cup-left').textContent = emoji;
    document.getElementById('cup-right').textContent = emoji;
    
    logDebug(`已切換至風格：${CUP_STYLES[style].name}`);
}

// 4. 除錯面板記錄器
function logDebug(msg) {
    const el = document.getElementById('debug-log');
    if (el) el.textContent = `[Debug Log] ${msg}`;
}

// 宣告一個全域 AudioContext 來共用，防止重複創立導致記憶體爆炸或瀏覽器限制
let audioCtx = null;

// 在使用者第一次點擊網頁任何地方時，主動初始化並解鎖 AudioContext
function initAudio() {
    if (audioCtx) return;
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext) {
            audioCtx = new AudioContext();
            logDebug("AudioContext 成功初始化！");
            
            // 處理某些瀏覽器的 Suspended 狀態
            if (audioCtx.state === 'suspended') {
                audioCtx.resume().then(() => logDebug("AudioContext 成功解鎖恢復！"));
            }
        } else {
            logDebug("瀏覽器不支援 Web Audio API");
        }
    } catch (e) {
        logDebug(`初始化音效失敗: ${e.message}`);
    }
}

// 監聽網頁點擊解鎖音效
window.addEventListener('click', initAudio, { once: true });
window.addEventListener('touchstart', initAudio, { once: true });

// 5. 音效合成器
function playSound(type) {
    try {
        if (!audioCtx) {
            initAudio();
        }
        if (!audioCtx || audioCtx.state === 'suspended') {
            logDebug("警告：無法播放音效，AudioContext 尚未啟用或處於 suspended 狀態。請先點擊網頁任意處。");
            return;
        }

        const ctx = audioCtx;
        
        if (type === 'zh' || type === 'jp') {
            // 木雕/玉石撞擊聲 (低沉木質雙擊)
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
            logDebug("已觸發木質擲筊音效");
        } else if (type === 'eu') {
            // 金屬硬幣落地聲 (清脆高頻金屬音加餘音)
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
            logDebug("已觸發金屬擲筊音效");
        }
    } catch (e) {
        logDebug(`撥放音效出錯: ${e.message}`);
    }
}

// 6. 擲筊邏輯
function castCups() {
    if (isCasting) return;
    isCasting = true;
    logDebug("開始執行 castCups...");

    const cupLeft = document.getElementById('cup-left');
    const cupRight = document.getElementById('cup-right');
    const statusText = document.getElementById('status-text');

    try {
        // 清除舊動畫狀態與自訂旋轉變數
        cupLeft.classList.remove('spinning-left');
        cupRight.classList.remove('spinning-right');
        cupLeft.style.transform = '';
        cupRight.style.transform = '';

        // 強制瀏覽器重繪以重新觸發動畫
        void cupLeft.offsetWidth;

        // 計算隨機結果: 50% 聖筊, 25% 笑筊, 25% 無筊
        const rand = Math.random();
        let result = "";
        
        let rotL = 0;
        let rotR = 0;

        if (rand < 0.5) {
            result = "聖筊";
            rotL = Math.floor(Math.random() * 20) - 10;
            rotR = Math.floor(Math.random() * 20) + 170;
        } else if (rand < 0.75) {
            result = "笑筊";
            rotL = Math.floor(Math.random() * 20) - 10;
            rotR = Math.floor(Math.random() * 20) - 10;
        } else {
            result = "無筊";
            rotL = Math.floor(Math.random() * 20) + 170;
            rotR = Math.floor(Math.random() * 20) + 170;
        }

        // 將目標角度傳遞給 CSS keyframes 變數
        cupLeft.style.setProperty('--target-rot-l', `${rotL}deg`);
        cupRight.style.setProperty('--target-rot-r', `${rotR}deg`);

        // 啟動動畫
        cupLeft.classList.add('spinning-left');
        cupRight.classList.add('spinning-right');
        statusText.textContent = "筊杯在空中旋轉中...";

        // 動畫中途（接近落地瞬間）撥放音效 (約 0.6 秒處)
        setTimeout(() => {
            playSound(currentStyle);
        }, 600);

        setTimeout(() => {
            isCasting = false;

            if (result === "聖筊") {
                statusText.textContent = "【聖筊】神明應允了！賜籤詩一張。";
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

// 7. 顯示籤詩彈窗
function showFortune() {
    const list = FORTUNE_DATABASE[currentStyle];
    const randomIndex = Math.floor(Math.random() * list.length);
    const fortune = list[randomIndex];

    // 更新彈窗內容
    document.getElementById('fortune-title').textContent = fortune.name;
    document.getElementById('fortune-content').textContent = fortune.text;
    document.getElementById('fortune-desc').textContent = fortune.desc;

    // 顯示彈窗
    document.getElementById('fortune-result-section').classList.remove('hidden');

    // 記錄到解鎖進度
    unlockFortune(fortune.id);
}

// 8. 關閉籤詩彈窗
function closeFortune() {
    document.getElementById('fortune-result-section').classList.add('hidden');
    // 重置筊杯角度
    document.getElementById('cup-left').style.transform = "rotate(0deg)";
    document.getElementById('cup-right').style.transform = "rotate(0deg)";
}

// 9. 解鎖與儲存邏輯
function unlockFortune(id) {
    let unlocked = JSON.parse(localStorage.getItem('fortune_unlocked')) || [];
    if (!unlocked.includes(id)) {
        unlocked.push(id);
        localStorage.setItem('fortune_unlocked', JSON.stringify(unlocked));
    }
    loadGallery();
}

// 10. 載入圖鑑
function loadGallery() {
    const unlocked = JSON.parse(localStorage.getItem('fortune_unlocked')) || [];
    const grid = document.getElementById('gallery-grid');
    grid.innerHTML = "";

    let unlockedCount = 0;
    
    // 遍歷所有風格的籤詩
    const allStyles = ['zh', 'jp', 'eu'];
    allStyles.forEach(style => {
        FORTUNE_DATABASE[style].forEach(fortune => {
            const isUnlocked = unlocked.includes(fortune.id);
            const item = document.createElement('div');
            item.className = `gallery-item ${isUnlocked ? 'unlocked' : ''}`;
            
            if (isUnlocked) {
                unlockedCount++;
                item.innerHTML = `
                    <strong>${fortune.name}</strong><br>
                    <small>${fortune.text}</small>
                `;
            } else {
                item.innerHTML = `
                    <strong>🔒 未解鎖</strong><br>
                    <small>(${style === 'zh' ? '中式' : style === 'jp' ? '日式' : '歐式'})</small>
                `;
            }
            grid.appendChild(item);
        });
    });

    document.getElementById('collect-count').textContent = unlockedCount;
}

// 11. 重置進度
function resetGallery() {
    if (confirm("確定要清除所有已解鎖的籤詩紀錄嗎？")) {
        localStorage.removeItem('fortune_unlocked');
        loadGallery();
    }
}

// 12. 初始化載入
loadGallery();
