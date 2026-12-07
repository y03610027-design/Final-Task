/* ================= 1. GATE CONSTELLATION CANVAS & WELCOME FLOW ================= */
(function initGate() {
    const gate = document.getElementById('welcomeGate');
    const gateCanvas = document.getElementById('gateCanvas');
    const ctx = gateCanvas.getContext('2d');
    let width = 0, height = 0;
    const mouse = { x: -999, y: -999 };
    const nodes = [];

    function resizeGate() {
        width = gateCanvas.width = window.innerWidth;
        height = gateCanvas.height = window.innerHeight;
    }
    resizeGate();
    window.addEventListener('resize', resizeGate);

    for (let i = 0; i < 42; i++) {
        nodes.push({
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            vx: (Math.random() - 0.5) * 0.45,
            vy: (Math.random() - 0.5) * 0.45,
            r: Math.random() * 2 + 1.2
        });
    }

    gate.addEventListener('mousemove', function (e) {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    function drawGate() {
        if (gate.classList.contains('dismissed')) return;
        ctx.clearRect(0, 0, width, height);
        for (let i = 0; i < nodes.length; i++) {
            const n = nodes[i];
            n.x += n.vx;
            n.y += n.vy;
            if (n.x < 0 || n.x > width) n.vx *= -1;
            if (n.y < 0 || n.y > height) n.vy *= -1;

            const dxM = n.x - mouse.x;
            const dyM = n.y - mouse.y;
            const distM = Math.hypot(dxM, dyM);
            const highlight = distM < 180 ? 1 - distM / 180 : 0;

            ctx.beginPath();
            ctx.arc(n.x, n.y, n.r + highlight * 2, 0, Math.PI * 2);
            ctx.fillStyle = highlight > 0.1 ? 'rgba(224, 122, 95, 0.85)' : 'rgba(86, 180, 211, 0.4)';
            ctx.fill();

            for (let j = i + 1; j < nodes.length; j++) {
                const m = nodes[j];
                const d = Math.hypot(n.x - m.x, n.y - m.y);
                if (d < 130) {
                    ctx.beginPath();
                    ctx.moveTo(n.x, n.y);
                    ctx.lineTo(m.x, m.y);
                    ctx.strokeStyle = 'rgba(86, 180, 211, ' + (0.16 * (1 - d / 130)) + ')';
                    ctx.stroke();
                }
            }
            if (distM < 170) {
                ctx.beginPath();
                ctx.moveTo(n.x, n.y);
                ctx.lineTo(mouse.x, mouse.y);
                ctx.strokeStyle = 'rgba(224, 122, 95, ' + (0.4 * (1 - distM / 170)) + ')';
                ctx.stroke();
            }
        }
        requestAnimationFrame(drawGate);
    }
    requestAnimationFrame(drawGate);

    const visitorInput = document.getElementById('visitorNameInput');
    const gateWelcomeBtn = document.getElementById('gateWelcomeBtn');
    const gateOutput = document.getElementById('gateWelcomeOutput');
    const gateText = document.getElementById('gateWelcomeText');
    const enterBtn = document.getElementById('enterMainSiteBtn');
    const inPageBox = document.getElementById('inPageWelcomeBox');

    function buildGreeting(name) {
        const clean = (name || '').trim();
        const prefix = clean ? ('أهلاً بك يا ' + clean + '!') : 'أهلاً بك في البحث الأكاديمي التفاعلي!';
        return prefix + ' يسعدنا زيارتك لمشروع مقرر تطبيقات الإنترنت والمنصات الإلكترونية: «الذكاء الاصطناعي للمطورين»، إعداد الطالبة دينا محمد محمود العزب (2502166) تحت إشراف د. مها زغلول.';
    }

    gateWelcomeBtn.addEventListener('click', function () {
        const msg = buildGreeting(visitorInput.value);
        gateText.textContent = msg;
        gateOutput.classList.add('visible');
        inPageBox.textContent = msg;
        inPageBox.classList.add('show');
    });

    enterBtn.addEventListener('click', function () {
        gate.classList.add('dismissed');
        document.body.classList.remove('gate-locked');
    });

    document.getElementById('inPageWelcomeBtn').addEventListener('click', function () {
        const msg = buildGreeting(visitorInput.value);
        inPageBox.textContent = msg;
        inPageBox.classList.add('show');
    });

    document.getElementById('reopenGateBtn').addEventListener('click', function () {
        gate.classList.remove('dismissed');
        document.body.classList.add('gate-locked');
        requestAnimationFrame(drawGate);
    });
})();

/* ================= 2. HERO MOUSE-REVEAL INTERACTIVE IMAGE ================= */
(function initHeroReveal() {
    const stage = document.getElementById('revealStage');
    const canvas = document.getElementById('heroRevealCanvas');
    const ctx = canvas.getContext('2d');
    const coordsLabel = document.getElementById('revealCoords');
    const fullBtn = document.getElementById('revealFullBtn');

    const img = new Image();
    img.src = 'ai-developer.jpg';

    let pointer = { x: 240, y: 180, active: false };
    let revealFull = false;
    let radius = 0;
    let targetRadius = 0;

    function drawReveal() {
        if (!img.complete) {
            requestAnimationFrame(drawReveal);
            return;
        }
        const w = canvas.width;
        const h = canvas.height;
        targetRadius = revealFull ? Math.max(w, h) : (pointer.active ? 115 : 48);
        radius += (targetRadius - radius) * 0.14;

        ctx.clearRect(0, 0, w, h);

        // Base blueprint / monochrome layer
        ctx.save();
        ctx.filter = 'grayscale(100%) contrast(1.15) brightness(0.32)';
        ctx.drawImage(img, 0, 0, w, h);
        ctx.restore();

        // Technical grid lines over dark base
        ctx.strokeStyle = 'rgba(86, 180, 211, 0.16)';
        ctx.lineWidth = 1;
        for (let gx = 0; gx < w; gx += 30) {
            ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
        }
        for (let gy = 0; gy < h; gy += 30) {
            ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
        }

        // Revealed full-color layer inside magnetic aperture
        ctx.save();
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, radius, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(img, 0, 0, w, h);
        ctx.restore();

        // Crisp aperture ring
        if (!revealFull) {
            ctx.beginPath();
            ctx.arc(pointer.x, pointer.y, radius, 0, Math.PI * 2);
            ctx.strokeStyle = '#E07A5F';
            ctx.lineWidth = 2;
            ctx.stroke();
        }

        requestAnimationFrame(drawReveal);
    }

    img.onload = function () {
        requestAnimationFrame(drawReveal);
    };

    function updatePointer(clientX, clientY) {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        pointer.x = (clientX - rect.left) * scaleX;
        pointer.y = (clientY - rect.top) * scaleY;
        pointer.active = true;

        // Subtle 3D tilt
        const tiltX = ((clientY - rect.top) / rect.height - 0.5) * -8;
        const tiltY = ((clientX - rect.left) / rect.width - 0.5) * 8;
        stage.style.transform = 'perspective(800px) rotateX(' + tiltX.toFixed(2) + 'deg) rotateY(' + tiltY.toFixed(2) + 'deg)';

        const pct = revealFull ? 100 : Math.min(99, Math.round((pointer.x / canvas.width) * 100));
        coordsLabel.textContent = 'X:' + Math.round(pointer.x) + ' Y:' + Math.round(pointer.y) + ' • ' + pct + '%';
    }

    stage.addEventListener('mousemove', function (e) { updatePointer(e.clientX, e.clientY); });
    stage.addEventListener('touchmove', function (e) {
        if (e.touches[0]) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    stage.addEventListener('mouseleave', function () {
        pointer.active = false;
        stage.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg)';
    });

    fullBtn.addEventListener('click', function () {
        revealFull = !revealFull;
        fullBtn.textContent = revealFull ? 'وضع العدسة' : 'إظهار كامل';
        coordsLabel.textContent = revealFull ? 'REVEAL: 100% COMPLETE' : 'حرك الماوس لاكتشاف الصورة';
    });
})();

/* ================= 3. SCROLL-SYNCHRONIZED 60FPS CANVAS VIDEO SCRUBBERS ================= */
(function initVideoScrubbers() {
    const configs = [
        {
            id: 'dev',
            src: 'sprites/ai-developer-sprite.webp'
        },
        {
            id: 'ent',
            src: 'sprites/ai-enterprise-sprite.webp'
        },
        {
            id: 'train',
            src: 'sprites/ai-training-sprite.webp'
        }
    ];

    const COLS = 6;
    const ROWS = 8;
    const TOTAL_FRAMES = 48;
    const FRAME_W = 480;
    const FRAME_H = 270;

    const scrubbers = configs.map(function (cfg) {
        const canvas = document.getElementById('canvas-' + cfg.id);
        const ctx = canvas.getContext('2d');
        const range = document.getElementById('range-' + cfg.id);
        const label = document.getElementById('frameLabel-' + cfg.id);
        const playBtn = document.querySelector('[data-play="' + cfg.id + '"]');
        const moduleEl = document.querySelector('[data-scrub-id="' + cfg.id + '"]');

        const img = new Image();
        img.src = cfg.src;

        const state = {
            id: cfg.id,
            img: img,
            ctx: ctx,
            canvas: canvas,
            range: range,
            label: label,
            playBtn: playBtn,
            moduleEl: moduleEl,
            current: 0,
            target: 0,
            playing: false,
            manualOverride: false
        };

        img.onload = function () {
            drawFrame(state, 0);
        };

        range.addEventListener('input', function () {
            state.playing = false;
            state.playBtn.textContent = 'تشغيل تلقائي';
            state.manualOverride = true;
            state.target = Number(range.value);
        });

        playBtn.addEventListener('click', function () {
            state.playing = !state.playing;
            state.manualOverride = state.playing;
            playBtn.textContent = state.playing ? 'إيقاف مؤقت' : 'تشغيل تلقائي';
        });

        return state;
    });

    function drawFrame(s, frameIdx) {
        if (!s.img.complete) return;
        const clamped = Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.round(frameIdx)));
        const col = clamped % COLS;
        const row = Math.floor(clamped / COLS);
        s.ctx.clearRect(0, 0, s.canvas.width, s.canvas.height);
        s.ctx.drawImage(
            s.img,
            col * FRAME_W, row * FRAME_H, FRAME_W, FRAME_H,
            0, 0, s.canvas.width, s.canvas.height
        );
        const numStr = (clamped + 1).toString().padStart(2, '0');
        s.label.textContent = 'FRAME ' + numStr + ' / 48';
        if (Number(s.range.value) !== clamped) {
            s.range.value = clamped;
        }
    }

    function updateScrollTargets() {
        const vh = window.innerHeight || 800;
        scrubbers.forEach(function (s) {
            if (s.playing) return;
            const rect = s.moduleEl.getBoundingClientRect();
            // Map element traversal through viewport [vh * 0.9 -> -rect.height * 0.2] to [0 -> 47]
            const start = vh * 0.88;
            const end = -rect.height * 0.15;
            const progress = (start - rect.top) / (start - end);
            if (progress >= 0 && progress <= 1) {
                s.manualOverride = false;
                s.target = progress * (TOTAL_FRAMES - 1);
            }
        });
    }

    window.addEventListener('scroll', updateScrollTargets, { passive: true });

    function tick() {
        scrubbers.forEach(function (s) {
            if (s.playing) {
                s.target = (s.target + 0.35) % TOTAL_FRAMES;
            }
            const diff = s.target - s.current;
            if (Math.abs(diff) > 0.05) {
                s.current += diff * 0.18;
                drawFrame(s, s.current);
            }
        });
        requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
})();

/* ================= 4. THEME, FONT SIZE, COLLAPSE, STATS & QUIZ ================= */
const themeToggleBtn = document.getElementById('themeToggleBtn');
themeToggleBtn.addEventListener('click', function () {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    themeToggleBtn.textContent = isDark ? 'الوضع النهاري' : 'الوضع الليلي';
});

let currentFontSize = 16;
document.getElementById('fontIncreaseBtn').addEventListener('click', function () {
    if (currentFontSize < 20) {
        currentFontSize += 1;
        document.documentElement.style.setProperty('--base-size', currentFontSize + 'px');
    }
});
document.getElementById('fontDecreaseBtn').addEventListener('click', function () {
    if (currentFontSize > 13) {
        currentFontSize -= 1;
        document.documentElement.style.setProperty('--base-size', currentFontSize + 'px');
    }
});

// Section collapse/expand
document.querySelectorAll('.collapse-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
        const target = document.getElementById(btn.dataset.target);
        if (!target) return;
        const collapsed = target.classList.toggle('collapsed');
        btn.textContent = collapsed ? 'إظهار القسم' : 'إخفاء القسم';
    });
});

// View switcher in Tables & Stats
document.querySelectorAll('.switch-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
        document.querySelectorAll('.switch-tab').forEach(function (t) { t.classList.remove('active'); });
        tab.classList.add('active');
        const view = tab.dataset.view;
        document.getElementById('interactiveBarsWrap').style.display = (view === 'tables') ? 'none' : 'block';
        document.getElementById('detailedTablesWrap').style.display = (view === 'bars') ? 'none' : 'block';
    });
});

// Animate stat bars on scroll into view
const statFills = document.querySelectorAll('.stat-fill');
const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
        if (entry.isIntersecting) {
            const el = entry.target;
            el.style.width = el.dataset.width;
            observer.unobserve(el);
        }
    });
}, { threshold: 0.25 });
statFills.forEach(function (el) { observer.observe(el); });

// Interactive Quiz
document.querySelectorAll('.quiz-card').forEach(function (card) {
    const correctIdx = Number(card.dataset.answer);
    const feedback = card.querySelector('.quiz-feedback');
    const buttons = card.querySelectorAll('.quiz-opt');
    buttons.forEach(function (btn) {
        btn.addEventListener('click', function () {
            const idx = Number(btn.dataset.idx);
            buttons.forEach(function (b) { b.classList.remove('correct', 'wrong'); });
            if (idx === correctIdx) {
                btn.classList.add('correct');
                feedback.textContent = 'إجابة صحيحة! موثقة وفق بيانات البحث.';
                feedback.style.color = '#16A34A';
            } else {
                btn.classList.add('wrong');
                feedback.textContent = 'إجابة غير دقيقة — حاول مراجعة القسم المذكور في البحث.';
                feedback.style.color = '#DC2626';
            }
        });
    });
});

// Reading progress bar & active nav link
window.addEventListener('scroll', function () {
    const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = height > 0 ? (winScroll / height) * 100 : 0;
    const bar = document.getElementById('readingProgress');
    if (bar) bar.style.width = scrolled + '%';
}, { passive: true });
