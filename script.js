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

const designPresets = {
    classic: { theme: 'emerald', bg: '#043927', text: '#ffffff', accent: '#d4af37', font: "'Amiri', serif", size: 50 },
    royal: { theme: 'abbasid', bg: '#111111', text: '#f4df9b', accent: '#d4af37', font: "'Amiri', serif", size: 48 },
    modern: { theme: 'andalusian', bg: '#f4efe4', text: '#1f4d3d', accent: '#2f7860', font: "'Cairo', sans-serif", size: 46 },
    cream: { theme: 'andalusian', bg: '#f5f5dc', text: '#043927', accent: '#c5a059', font: "'Amiri', serif", size: 50 },
    daily: { theme: 'emerald', bg: '#e9efe9', text: '#17684f', accent: '#d4af37', font: "'Cairo', sans-serif", size: 44 },
    red: { theme: 'ottoman', bg: '#4a0404', text: '#ffffff', accent: '#d4af37', font: "'Tajawal', sans-serif", size: 50 }
};

function applyFormat() {
    const selectedFormat = document.getElementById('formatSelect').value;
    const format = formats[selectedFormat];

    canvas.width = format.w;
    canvas.height = format.h;

    drawCanvas();
}

function applyDesignPreset(name) {
    const preset = designPresets[name];
    if (!preset) return;

    document.getElementById('bgColor').value = preset.bg;
    document.getElementById('textColor').value = preset.text;
    document.getElementById('accentColor').value = preset.accent;
    document.getElementById('fontFamily').value = preset.font;
    document.getElementById('fontSize').value = preset.size;
    document.getElementById('themeSelect').value = preset.theme;

    document.querySelectorAll('.design-preset').forEach((button) => {
        button.classList.toggle('active', button.dataset.preset === name);
    });

    drawCanvas();
}

function loadCustomDesignPreset() {
    try {
        const saved = JSON.parse(localStorage.getItem('nabawi-custom-design'));
        if (!saved) return;
        designPresets.custom = saved;
        const customButton = document.getElementById('customPresetBtn');
        if (customButton) customButton.style.display = '';
    } catch (_) {
        // Ignore malformed saved settings and keep the built-in presets available.
    }
}

function saveCustomDesignPreset() {
    const preset = {
        theme: document.getElementById('themeSelect').value,
        bg: document.getElementById('bgColor').value,
        text: document.getElementById('textColor').value,
        accent: document.getElementById('accentColor').value,
        font: document.getElementById('fontFamily').value,
        size: document.getElementById('fontSize').value
    };

    try {
        localStorage.setItem('nabawi-custom-design', JSON.stringify(preset));
    } catch (_) {
        return;
    }

    designPresets.custom = preset;
    const customButton = document.getElementById('customPresetBtn');
    if (customButton) customButton.style.display = '';

    const saveButton = document.getElementById('savePresetBtn');
    if (saveButton) {
        saveButton.classList.add('saved');
        saveButton.textContent = 'تم حفظ التصميم ★';
        setTimeout(() => {
            saveButton.classList.remove('saved');
            saveButton.textContent = 'حفظ التصميم الحالي ☆';
        }, 1800);
    }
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

    drawWatermark(ctx, canvas.width, canvas.height, accentColor, fontFamily);
}

function drawWatermark(context, width, height, accentColor, fontFamily) {
    context.save();
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.globalAlpha = 0.88;
    context.fillStyle = accentColor;
    context.font = `700 30px ${fontFamily}`;
    context.fillText('المصمم النبوي', width / 2, height - 58);
    context.globalAlpha = 0.68;
    context.font = `700 20px ${fontFamily}`;
    context.fillText('nexorastudiodevv-ctrl.github.io/hadith-card-maker', width / 2, height - 28);
    context.restore();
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

let bukhariHadiths = [];
let filteredHadiths = [];
let visibleHadithCount = 40;
let libraryView = 'all';
let librarySource = 'bukhari';
let hisnMuslimData = null;
let hisnMuslimItems = [];

function readLocalHadithList(key) {
    try {
        return JSON.parse(localStorage.getItem(key) || '[]');
    } catch (_) {
        return [];
    }
}

let favoriteHadithNumbers = readLocalHadithList('bukhari-favorites');
let hadithUsageHistory = readLocalHadithList('bukhari-history');

const bukhariArabicNames = {
    '1': 'بدء الوحي', '2': 'الإيمان', '3': 'العلم', '4': 'الوضوء', '5': 'الغسل',
    '6': 'الحيض', '7': 'التيمم', '8': 'الصلاة', '9': 'مواقيت الصلاة', '10': 'الأذان',
    '11': 'الجمعة', '12': 'صلاة الخوف', '13': 'العيدان', '14': 'الوتر', '15': 'الاستسقاء',
    '16': 'الكسوف', '17': 'السجود عند تلاوة القرآن', '18': 'تقصير الصلاة', '19': 'صلاة الليل',
    '20': 'فضائل المسجد الحرام والمسجد النبوي', '21': 'الأعمال في الصلاة', '22': 'السهو في الصلاة',
    '23': 'الجنائز', '24': 'الزكاة', '25': 'الحج', '26': 'العمرة',
    '27': 'المحصرون عن الحج', '28': 'جزاء الصيد', '29': 'فضائل المدينة', '30': 'الصوم',
    '31': 'صلاة التراويح', '32': 'فضائل ليلة القدر', '33': 'الاعتكاف',
    '34': 'البيع والتجارة', '35': 'السلم', '36': 'الشفعة', '37': 'الإجارة',
    '38': 'الحوالة', '39': 'الكفالة', '40': 'الوكالة', '41': 'الحرث والمزارعة',
    '42': 'المساقاة', '43': 'القروض والإعسار والتفليس', '44': 'الخصومات', '45': 'اللقطة',
    '46': 'المظالم', '47': 'الشركة', '48': 'الرهن', '49': 'العتق', '50': 'المكاتب',
    '51': 'الهبة', '52': 'الشهادات', '53': 'الصلح', '54': 'الشروط', '55': 'الوصايا',
    '56': 'الجهاد', '57': 'الخمس', '58': 'الجزية والموادعة', '59': 'بدء الخلق',
    '60': 'الأنبياء', '61': 'فضائل النبي وصحابته', '62': 'صحابة النبي',
    '63': 'فضائل الأنصار', '64': 'المغازي', '65': 'التفسير', '66': 'فضائل القرآن',
    '67': 'النكاح', '68': 'الطلاق', '69': 'النفقات', '70': 'الطعام',
    '71': 'العقيقة', '72': 'الذبح والصيد', '73': 'الأضاحي', '74': 'الأشربة',
    '75': 'المرضى', '76': 'الطب', '77': 'اللباس', '78': 'الأدب',
    '79': 'الاستئذان', '80': 'الدعوات', '81': 'الرقاق', '82': 'القدر',
    '83': 'الأيمان والنذور', '84': 'الكفارات', '85': 'الفرائض', '86': 'الحدود',
    '87': 'الديات', '88': 'المرتدون', '89': 'الإكراه', '90': 'الحيل',
    '91': 'تعبير الرؤيا', '92': 'الفتن', '93': 'الأحكام', '94': 'التمني',
    '95': 'الأخبار الأحادية', '96': 'الاعتصام بالكتاب والسنة', '97': 'التوحيد'
};

const normalizeArabic = (value) => String(value || '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[ؤ]/g, 'و')
    .replace(/[ئ]/g, 'ي')
    .replace(/[ًٌٍَُِّْـ]/g, '')
    .toLowerCase();

async function loadBukhariLibrary() {
    const status = document.getElementById('libraryStatus');
    if (bukhariHadiths.length) return;

    try {
        const response = await fetch('data-bukhari.json');
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        bukhariHadiths = data.hadiths || [];

        const sectionNames = data.metadata?.sections || {};
        const filter = document.getElementById('hadithBookFilter');
        Object.entries(sectionNames).forEach(([number, name]) => {
            if (!number || number === '0') return;
            const option = document.createElement('option');
            option.value = number;
            option.textContent = `${number}. ${bukhariArabicNames[number] || name}`;
            filter.appendChild(option);
        });

        filteredHadiths = bukhariHadiths;
        status.textContent = `تم تحميل ${bukhariHadiths.length.toLocaleString('ar-SA')} حديثاً من صحيح البخاري`;
        renderHadiths();
    } catch (error) {
        status.textContent = 'تعذر تحميل مجموعة الأحاديث. أعد المحاولة أو تحقق من اتصال الإنترنت.';
        console.error(error);
    }
}

async function loadHisnMuslimLibrary() {
    const status = document.getElementById('libraryStatus');
    if (hisnMuslimItems.length) {
        applyHisnFilters();
        return;
    }

    status.textContent = 'جارٍ تحميل كتاب حصن المسلم...';
    try {
        const response = await fetch(
            'https://raw.githubusercontent.com/rn0x/hisn_almuslim_json/main/hisn_almuslim.json'
        );
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        hisnMuslimData = await response.json();
        hisnMuslimItems = Object.entries(hisnMuslimData).flatMap(([category, data]) => {
            if (!data || !Array.isArray(data.text)) return [];
            return data.text.map((text, index) => ({
                category,
                text,
                number: index + 1,
                footnote: Array.isArray(data.footnote) ? data.footnote[index] || '' : ''
            }));
        });

        const filter = document.getElementById('hadithBookFilter');
        filter.innerHTML = '<option value="all">جميع الفئات</option>';
        Object.keys(hisnMuslimData).forEach((category) => {
            if (!hisnMuslimData[category]?.text) return;
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            filter.appendChild(option);
        });

        status.textContent = `${hisnMuslimItems.length.toLocaleString('ar-SA')} ذكر ودعاء في حصن المسلم`;
        applyHisnFilters();
    } catch (error) {
        status.textContent = 'تعذر تحميل حصن المسلم. تحقق من الاتصال وحاول مرة أخرى.';
        console.error(error);
    }
}

function openBukhariLibrary() {
    const modal = document.getElementById('libraryModal');
    modal.style.display = 'flex';
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    loadBukhariLibrary();
    setTimeout(() => document.getElementById('hadithSearch').focus(), 100);
}

function closeBukhariLibrary() {
    const modal = document.getElementById('libraryModal');
    modal.style.display = 'none';
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
}

function applyHadithFilters() {
    if (librarySource === 'hisn') {
        applyHisnFilters();
        return;
    }
    const query = normalizeArabic(document.getElementById('hadithSearch').value);
    const narratorQuery = normalizeArabic(document.getElementById('hadithNarratorFilter').value);
    const book = document.getElementById('hadithBookFilter').value;

    filteredHadiths = bukhariHadiths.filter((hadith) => {
        const text = normalizeArabic(hadith.text);
        const narrator = normalizeArabic(extractNarrator(hadith.text));
        const referenceBook = String(hadith.reference?.book || '');
        const isFavorite = favoriteHadithNumbers.includes(hadith.hadithnumber);
        const isUsed = hadithUsageHistory.includes(hadith.hadithnumber);
        const matchesView =
            libraryView === 'all' ||
            (libraryView === 'favorites' && isFavorite) ||
            (libraryView === 'history' && isUsed);

        return matchesView &&
            (book === 'all' || referenceBook === book) &&
            (!query || text.includes(query) || String(hadith.hadithnumber).includes(query)) &&
            (!narratorQuery || narrator.includes(narratorQuery));
    });

    visibleHadithCount = 40;
    document.getElementById('libraryStatus').textContent =
        `${filteredHadiths.length.toLocaleString('ar-SA')} حديث مطابق`;
    renderHadiths();
}

function applyHisnFilters() {
    if (!hisnMuslimItems.length) return;
    const query = normalizeArabic(document.getElementById('hadithSearch').value);
    const category = document.getElementById('hadithBookFilter').value;
    filteredHadiths = hisnMuslimItems.filter((item) =>
        (category === 'all' || item.category === category) &&
        (!query || normalizeArabic(item.category).includes(query) ||
            normalizeArabic(item.text).includes(query))
    );
    visibleHadithCount = 40;
    document.getElementById('libraryStatus').textContent =
        `${filteredHadiths.length.toLocaleString('ar-SA')} ذكر ودعاء مطابق`;
    renderHisnItems();
}

function renderHisnItems() {
    const list = document.getElementById('hadithList');
    list.innerHTML = '';
    const visible = filteredHadiths.slice(0, visibleHadithCount);

    visible.forEach((item) => {
        const card = document.createElement('article');
        card.className = 'hadith-card';
        card.innerHTML = `
            <div class="hadith-card-header">
                <strong>${item.category}</strong>
                <span>حصن المسلم</span>
            </div>
            <p class="hadith-card-text"></p>
            <div class="hadith-actions">
                <button type="button" data-action="use">استخدام في المصمم</button>
                <button type="button" data-action="copy">نسخ النص</button>
            </div>
        `;
        card.querySelector('.hadith-card-text').textContent =
            item.text + (item.footnote ? `\n\nالمصدر: ${item.footnote}` : '');
        card.querySelector('[data-action="use"]').addEventListener('click', () =>
            useHisnInDesigner(item));
        card.querySelector('[data-action="copy"]').addEventListener('click', () =>
            copyHisnItem(item));
        list.appendChild(card);
    });

    if (visibleHadithCount < filteredHadiths.length) {
        const loadMore = document.createElement('button');
        loadMore.type = 'button';
        loadMore.className = 'load-more-button';
        loadMore.textContent = `عرض المزيد (${filteredHadiths.length - visibleHadithCount})`;
        loadMore.addEventListener('click', () => {
            visibleHadithCount += 40;
            renderHisnItems();
        });
        list.appendChild(loadMore);
    }
    if (!filteredHadiths.length) list.innerHTML = '<p>لا توجد أذكار مطابقة للبحث.</p>';
}

function extractNarrator(text) {
    const normalizedText = normalizeArabic(text);
    const match = normalizedText.match(/(?:حدثنا|حدثني|اخبرنا)\s+([^،؛.]+)/);
    return match ? match[1].trim() : '';
}

function renderHadiths() {
    const list = document.getElementById('hadithList');
    list.innerHTML = '';

    const visible = filteredHadiths.slice(0, visibleHadithCount);
    visible.forEach((hadith) => {
        const card = document.createElement('article');
        card.className = 'hadith-card';

        const bookNumber = hadith.reference?.book;
        const hadithNumber = hadith.hadithnumber;
        const bookName = bukhariArabicNames[String(bookNumber)] || '';
        const isFavorite = favoriteHadithNumbers.includes(hadithNumber);
        card.innerHTML = `
            <div class="hadith-card-header">
                <strong>صحيح البخاري — حديث ${hadithNumber}</strong>
                <span>${bookName || `الكتاب ${bookNumber || '-'}`}</span>
            </div>
            ${extractNarrator(hadith.text) ? `<div class="hadith-narrator">الراوي: ${extractNarrator(hadith.text)}</div>` : ''}
            <p class="hadith-card-text"></p>
            <div class="hadith-actions">
                <button type="button" data-action="use">استخدام في المصمم</button>
                <button type="button" data-action="copy">نسخ النص</button>
                <button type="button" data-action="favorite" class="favorite-button ${isFavorite ? 'active' : ''}">
                    ${isFavorite ? 'مفضلة ★' : 'إضافة للمفضلة ☆'}
                </button>
            </div>
        `;
        card.querySelector('.hadith-card-text').textContent = hadith.text;
        card.querySelector('[data-action="use"]').addEventListener('click', () => useHadithInDesigner(hadith));
        card.querySelector('[data-action="copy"]').addEventListener('click', () => copyHadith(hadith));
        card.querySelector('[data-action="favorite"]').addEventListener('click', (event) =>
            toggleFavorite(hadith, event.currentTarget));
        list.appendChild(card);
    });

    if (visibleHadithCount < filteredHadiths.length) {
        const loadMore = document.createElement('button');
        loadMore.type = 'button';
        loadMore.className = 'load-more-button';
        loadMore.textContent = `عرض المزيد (${filteredHadiths.length - visibleHadithCount})`;
        loadMore.addEventListener('click', () => {
            visibleHadithCount += 40;
            renderHadiths();
        });
        list.appendChild(loadMore);
    }

    if (!filteredHadiths.length) {
        list.innerHTML = '<p>لا توجد نتائج مطابقة للبحث.</p>';
    }
}

function saveLocalHadithList(key, values) {
    try {
        localStorage.setItem(key, JSON.stringify(values));
    } catch (_) {
        // The library remains usable when browser storage is unavailable.
    }
}

function toggleFavorite(hadith, button) {
    const number = hadith.hadithnumber;
    const index = favoriteHadithNumbers.indexOf(number);
    if (index >= 0) {
        favoriteHadithNumbers.splice(index, 1);
    } else {
        favoriteHadithNumbers.unshift(number);
    }
    saveLocalHadithList('bukhari-favorites', favoriteHadithNumbers);
    button.classList.toggle('active', index < 0);
    button.textContent = index >= 0 ? 'إضافة للمفضلة ☆' : 'مفضلة ★';
    if (libraryView === 'favorites') applyHadithFilters();
}

function recordHadithUsage(number) {
    hadithUsageHistory = hadithUsageHistory.filter((item) => item !== number);
    hadithUsageHistory.unshift(number);
    hadithUsageHistory = hadithUsageHistory.slice(0, 200);
    saveLocalHadithList('bukhari-history', hadithUsageHistory);
}

function selectRandomHadith() {
    if (!bukhariHadiths.length) {
        loadBukhariLibrary().then(selectRandomHadith);
        return;
    }
    const pool = filteredHadiths.length ? filteredHadiths : bukhariHadiths;
    const hadith = pool[Math.floor(Math.random() * pool.length)];
    useHadithInDesigner(hadith);
}

function selectDailyHadith() {
    if (!bukhariHadiths.length) {
        loadBukhariLibrary().then(selectDailyHadith);
        return;
    }
    const today = new Date();
    const dayKey = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
    let seed = 0;
    for (const char of dayKey) seed = ((seed * 31) + char.charCodeAt(0)) >>> 0;
    const hadith = bukhariHadiths[seed % bukhariHadiths.length];
    useHadithInDesigner(hadith);
}

function useHisnInDesigner(item) {
    document.getElementById('cardText').value = item.text;
    document.getElementById('cardSource').value = `حصن المسلم — ${item.category}`;
    closeBukhariLibrary();
    document.querySelector('.main-content').scrollIntoView({ behavior: 'smooth' });
    drawCanvas();
}

async function copyHisnItem(item) {
    const text = `${item.text}\n\n[حصن المسلم — ${item.category}]`;
    try {
        await navigator.clipboard.writeText(text);
    } catch (_) {
        const area = document.createElement('textarea');
        area.value = text;
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        area.remove();
    }
}

function useHadithInDesigner(hadith) {
    recordHadithUsage(hadith.hadithnumber);
    document.getElementById('cardText').value =
        `قال رسول الله ﷺ:\n${hadith.text}`;
    document.getElementById('cardSource').value =
        `صحيح البخاري — حديث رقم ${hadith.hadithnumber}`;
    closeBukhariLibrary();
    document.querySelector('.main-content').scrollIntoView({ behavior: 'smooth' });
    drawCanvas();
}

async function copyHadith(hadith) {
    recordHadithUsage(hadith.hadithnumber);
    const text = `${hadith.text}\n\n[صحيح البخاري — حديث رقم ${hadith.hadithnumber}]`;
    try {
        await navigator.clipboard.writeText(text);
    } catch (_) {
        const area = document.createElement('textarea');
        area.value = text;
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        area.remove();
    }
}

document.getElementById('openLibraryBtn')?.addEventListener('click', openBukhariLibrary);
document.getElementById('closeLibraryBtn')?.addEventListener('click', closeBukhariLibrary);
document.getElementById('libraryModal')?.addEventListener('click', (event) => {
    if (event.target.id === 'libraryModal') closeBukhariLibrary();
});
document.getElementById('hadithSearch')?.addEventListener('input', applyHadithFilters);
document.getElementById('hadithBookFilter')?.addEventListener('change', applyHadithFilters);
document.getElementById('hadithNarratorFilter')?.addEventListener('input', applyHadithFilters);
document.getElementById('randomHadithBtn')?.addEventListener('click', selectRandomHadith);
document.getElementById('dailyHadithBtn')?.addEventListener('click', selectDailyHadith);
document.querySelectorAll('.design-preset').forEach((button) => {
    button.addEventListener('click', () => applyDesignPreset(button.dataset.preset));
});
document.getElementById('savePresetBtn')?.addEventListener('click', saveCustomDesignPreset);
document.querySelectorAll('.library-source').forEach((button) => {
    button.addEventListener('click', () => {
        librarySource = button.dataset.source;
        document.querySelectorAll('.library-source').forEach((tab) => tab.classList.remove('active'));
        button.classList.add('active');
        document.getElementById('libraryTitle').textContent =
            librarySource === 'hisn' ? 'حصن المسلم' : 'صحيح الإمام البخاري';
        document.getElementById('hadithNarratorFilter').style.display =
            librarySource === 'hisn' ? 'none' : '';
        document.querySelector('label[for="hadithNarratorFilter"]').style.display =
            librarySource === 'hisn' ? 'none' : '';
        document.querySelector('label[for="hadithBookFilter"]').textContent =
            librarySource === 'hisn' ? 'اختر فئة الذكر:' : 'اختر الكتاب:';

        if (librarySource === 'hisn') {
            loadHisnMuslimLibrary();
        } else {
            const filter = document.getElementById('hadithBookFilter');
            filter.innerHTML = '<option value="all">جميع الكتب</option>';
            if (bukhariHadiths.length) {
                Object.entries(bukhariArabicNames).forEach(([number, name]) => {
                    const option = document.createElement('option');
                    option.value = number;
                    option.textContent = `${number}. ${name}`;
                    filter.appendChild(option);
                });
                applyHadithFilters();
            } else {
                loadBukhariLibrary();
            }
        }
    });
});
loadCustomDesignPreset();
document.querySelectorAll('.view-tab').forEach((button) => {
    button.addEventListener('click', () => {
        libraryView = button.dataset.view;
        document.querySelectorAll('.view-tab').forEach((tab) => tab.classList.remove('active'));
        button.classList.add('active');
        applyHadithFilters();
    });
});
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeBukhariLibrary();
});