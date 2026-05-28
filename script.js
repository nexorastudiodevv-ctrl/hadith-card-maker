const canvas = document.getElementById('cardCanvas');
const ctx = canvas.getContext('2d');

// إعداد ملمس الورق الرخامي (SVG Texture)
let deferredPrompt;
const installBtn = document.getElementById('installBtn');

const textureImg = new Image();
// نمط رخامي فركتلي ليعطي إيحاء الورق الطبيعي
textureImg.src = "data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.005' numOctaves='10' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.3'/%3E%3C/svg%3E";

// البداية
window.onload = () => {
    textureImg.onload = () => drawCanvas();
    showSalatModal();
    drawCanvas();
};

// منطق تثبيت التطبيق المخصص
window.addEventListener('beforeinstallprompt', (e) => {
    // منع المتصفح من إظهار المطالبة التلقائية
    e.preventDefault();
    // تخزين الحدث ليتم استدعاؤه لاحقاً
    deferredPrompt = e;
    // إظهار زر التثبيت المخصص
    if (installBtn) installBtn.style.display = 'flex';
});

if (installBtn) {
    installBtn.addEventListener('click', async () => {
        if (deferredPrompt) {
            // إظهار مطالبة التثبيت
            deferredPrompt.prompt();
            // انتظر استجابة المستخدم
            const { outcome } = await deferredPrompt.userChoice;
            // مسح العرض المؤجل
            deferredPrompt = null;
            // إخفاء الزر
            installBtn.style.display = 'none';
        }
    });
}

window.addEventListener('appinstalled', () => {
    if (installBtn) installBtn.style.display = 'none';
});

// تعريف الثيمات الجاهزة
const themes = {
    emerald: {
        bg: "#043927",
        text: "#ffffff",
        font: "'Amiri', serif",
        accent: "#d4af37"
    },
    abbasid: {
        bg: "#000000",
        text: "#d4af37",
        font: "'Amiri', serif",
        accent: "#d4af37"
    },
    andalusian: {
        bg: "#f5f5dc",
        text: "#043927",
        font: "'Cairo', sans-serif",
        accent: "#c5a059"
    },
    ottoman: {
        bg: "#4a0404",
        text: "#ffffff",
        font: "'Tajawal', sans-serif",
        accent: "#d4af37"
    }
};

// تعريف أحجام المنصات
const formats = {
    square: { w: 1080, h: 1080 },
    story: { w: 1080, h: 1920 },
    portrait: { w: 1080, h: 1350 }
};

function applyFormat() {
    const selectedFormat = document.getElementById('formatSelect').value;
    const format = formats[selectedFormat];

    canvas.width = format.w;
    canvas.height = format.h;

    drawCanvas();
}

function showSalatModal() {
    const modal = document.getElementById('salatModal');
    if (modal) modal.style.display = 'flex';
}

function closeSalatModal() {
    const modal = document.getElementById('salatModal');
    if (modal) modal.style.display = 'none';
}

function applyTheme() {
    const selectedTheme = document.getElementById('themeSelect').value;
    const theme = themes[selectedTheme];

    // تحديث قيم الحقول في الواجهة
    document.getElementById('bgColor').value = theme.bg;
    document.getElementById('textColor').value = theme.text;
    document.getElementById('accentColor').value = theme.accent;
    document.getElementById('fontFamily').value = theme.font;

    // إعادة الرسم بالقيم الجديدة
    drawCanvas();
}

function drawCanvas() {
    const bgColor = document.getElementById('bgColor').value;
    const text = document.getElementById('cardText').value;
    const source = document.getElementById('cardSource').value;
    const fontSize = document.getElementById('fontSize').value;
    const fontFamily = document.getElementById('fontFamily').value;
    const color = document.getElementById('textColor').value;
    const accentColor = document.getElementById('accentColor').value;
    const textureIntensity = document.getElementById('textureIntensity').value / 100;

    // رسم الخلفية الملونة
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // إضافة تأثير ملمس الورق الرخامي
    if (textureImg.complete) {
        ctx.save();
        const pattern = ctx.createPattern(textureImg, 'repeat');
        ctx.globalCompositeOperation = 'overlay'; // دمج الملمس مع اللون ليعطي تأثير الرخام
        ctx.globalAlpha = textureIntensity; // تحكم ديناميكي في قوة الملمس
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
    }

    // إضافة ظل داخلي (Inner Shadow) لتعزيز إيحاء عمق الورق
    ctx.save();
    ctx.shadowBlur = 60; // مدى انتشار ونعومة الظل
    ctx.shadowColor = 'rgba(0, 0, 0, 0.4)'; // لون الظل (أسود بـ 40% شفافية)
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)'; // لون الخط المساعد
    ctx.lineWidth = 10;
    ctx.strokeRect(-10, -10, canvas.width + 20, canvas.height + 20);
    ctx.restore();

    // 1. رسم محراب إسلامي (Arch) كإطار للمحتوى
    drawIslamicArch(ctx, canvas.width, canvas.height, accentColor);

    // 2. إضافة زخرفة هندسية خفيفة في الجوانب
    drawGeometricPattern(ctx, canvas.width, canvas.height, accentColor);

    // 3. رسم صورة ظلية للمسجد (Mosque Silhouette) بوضوح منخفض
    drawMosqueSilhouette(ctx, canvas.width, canvas.height);

    // 4. رسم أغصان نباتية ذهبية صغيرة في الزوايا
    drawBotanicalOrnaments(ctx, canvas.width, canvas.height, accentColor);

    // إعدادات الخط للنص الرئيسي
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `bold ${fontSize}px ${fontFamily}`;

    // رسم الحديث مع دعم تعدد الأسطر
    const maxWidth = canvas.width - 300;
    const lineHeight = parseInt(fontSize) * 1.4;

    // إضافة عنوان علوي ثابت "الحديث الشريف"
    ctx.font = `bold 40px ${fontFamily}`;
    ctx.fillStyle = accentColor;
    ctx.fillText('الحديث الشريف', canvas.width / 2, 180);

    // رسم النص الرئيسي
    ctx.font = `bold ${fontSize}px ${fontFamily}`;
    ctx.fillStyle = color;
    wrapText(ctx, text, canvas.width / 2, canvas.height / 2, maxWidth, lineHeight);

    // رسم المصدر في الأسفل بخط أصغر
    if (source) {
        ctx.font = `italic ${parseInt(fontSize) * 0.5}px ${fontFamily}`;
        ctx.fillStyle = accentColor;
        ctx.fillText(source, canvas.width / 2, canvas.height - 100);
    }
}

function drawIslamicArch(ctx, w, h, accent) {
    ctx.save();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 8;

    const m = 60; // margin
    ctx.beginPath();
    ctx.moveTo(m, h - m);
    ctx.lineTo(w - m, h - m);

    // جعل بداية انحناء القوس متناسبة مع طول البطاقة
    const archStartHeight = h * 0.35;
    ctx.lineTo(w - m, archStartHeight);
    // قمة القوس الإسلامي
    ctx.bezierCurveTo(w - m, h * 0.1, w / 2 + 100, 50, w / 2, 50);
    ctx.bezierCurveTo(w / 2 - 100, 50, m, h * 0.1, m, archStartHeight);
    ctx.closePath();
    ctx.stroke();

    // ظل داخلي للقوس (Glassmorphism effect)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.fill();
    ctx.restore();
}

function drawMosqueSilhouette(ctx, w, h) {
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';

    // رسم القبة الخضراء المميزة للمسجد النبوي
    ctx.beginPath();
    ctx.arc(w / 2, h - 80, 160, Math.PI, 0);
    ctx.fill();

    // رسم المآذن الفريدة (جسم مربع مع شرفات)
    const minaretBase = h - 80;
    const minaretPositions = [w / 2 - 400, w / 2 - 250, w / 2 + 210, w / 2 + 360];

    ctx.beginPath();
    minaretPositions.forEach(pos => {
        ctx.rect(pos, minaretBase - 350, 35, 350); // جسم المئذنة
        ctx.rect(pos - 10, minaretBase - 360, 55, 10); // الشرفة
        ctx.rect(pos + 10, minaretBase - 400, 15, 40); // القمة
    });

    ctx.fill();
    ctx.restore();
}

function drawGeometricPattern(ctx, w, h, accent) {
    ctx.save();
    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.1; // شفافية منخفضة للنمط الهندسي
    ctx.lineWidth = 1;
    for (let i = 0; i < w; i += 100) {
        ctx.beginPath();
        ctx.moveTo(i, 0); ctx.lineTo(i + 50, 50); ctx.lineTo(i, 100);
        ctx.stroke();
    }
    ctx.restore();
}

function drawBotanicalOrnaments(ctx, w, h, accent) {
    ctx.save();
    ctx.translate(w - 120, 120);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = accent;
    // رسم ورقة بسيطة
    for (let i = 0; i < 5; i++) {
        ctx.rotate(Math.PI / 8);
        ctx.beginPath();
        ctx.ellipse(0, i * 10, 5, 15, 0, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();
}

// دالة مساعدة لتقسيم النص الطويل إلى أسطر
function wrapText(context, text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let lines = [];

    for (let n = 0; n < words.length; n++) {
        let testLine = line + words[n] + ' ';
        let metrics = context.measureText(testLine);
        if (metrics.width > maxWidth && n > 0) {
            lines.push(line);
            line = words[n] + ' ';
        } else {
            line = testLine;
        }
    }
    lines.push(line);

    // ضبط البداية الرأسية ليكون النص ممركزاً
    let startY = y - (lines.length - 1) * lineHeight / 2;
    lines.forEach((l, i) => {
        context.fillText(l, x, startY + (i * lineHeight));
    });
}

function downloadCard() {
    const link = document.createElement('a');
    link.download = 'Islamic-Card.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
}