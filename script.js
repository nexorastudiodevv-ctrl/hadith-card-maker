const canvas = document.getElementById('cardCanvas');
const ctx = canvas.getContext('2d');
let cardPages = [[]];
let currentCardPage = 0;
let currentTextFontSize = 50;
let currentCardHeading = 'الحديث الشريف';
let currentCardOccasion = null;
let currentCardStyle = 'classic';
let editorHistory = [];
let editorHistoryTimer = null;
let toastTimer = null;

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
    red: { theme: 'ottoman', bg: '#4a0404', text: '#ffffff', accent: '#d4af37', font: "'Tajawal', sans-serif", size: 50 },
    editorial: { theme: 'andalusian', bg: '#f7f3df', text: '#111827', accent: '#5a5128', font: "'Amiri', serif", size: 50, style: 'editorial' },
    durar: { theme: 'emerald', bg: '#fdfbf2', text: '#174d2a', accent: '#bf9a3a', font: "'Amiri', serif", size: 48, style: 'durar' },
    ramadanPaper: { theme: 'andalusian', bg: '#f5f0df', text: '#1f3e32', accent: '#b39a48', font: "'Amiri', serif", size: 48, style: 'ramadanPaper' },
    wooden: { theme: 'andalusian', bg: '#fffaf0', text: '#2e1d14', accent: '#7a4a2d', font: "'Amiri', serif", size: 50, style: 'wooden' }
};

const occasionTemplates = {
    ramadan: { heading: 'رمضان كريم', theme: 'abbasid', bg: '#142b45', text: '#fff8e6', accent: '#e5c46b', font: "'Amiri', serif", size: 48, texture: 12 },
    friday: { heading: 'يوم الجمعة', theme: 'emerald', bg: '#064735', text: '#ffffff', accent: '#e1c16e', font: "'Amiri', serif", size: 50, texture: 18 },
    eid: { heading: 'عيد مبارك', theme: 'ottoman', bg: '#56345d', text: '#fffaf0', accent: '#f0d182', font: "'Amiri', serif", size: 48, texture: 10 },
    morning: { heading: 'أذكار الصباح', theme: 'andalusian', bg: '#f2e7c9', text: '#294e42', accent: '#b98b35', font: "'Cairo', sans-serif", size: 44, texture: 8 },
    evening: { heading: 'أذكار المساء', theme: 'abbasid', bg: '#252b4b', text: '#f8f2df', accent: '#d7bd75', font: "'Amiri', serif", size: 46, texture: 14 }
};

function applyFormat() {
    const selectedFormat = document.getElementById('formatSelect').value;
    const format = formats[selectedFormat];

    canvas.width = format.w;
    canvas.height = format.h;

    drawCanvas();
    recordEditorState();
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
    currentCardOccasion = null;
    currentCardStyle = preset.style || name;

    document.querySelectorAll('.design-preset').forEach((button) => {
        button.classList.toggle('active', button.dataset.preset === name);
    });
    document.querySelectorAll('.occasion-preset').forEach((button) => button.classList.remove('active'));

    drawCanvas();
    recordEditorState();
}

function applyOccasionTemplate(name) {
    const template = occasionTemplates[name];
    if (!template) return;

    document.getElementById('bgColor').value = template.bg;
    document.getElementById('textColor').value = template.text;
    document.getElementById('accentColor').value = template.accent;
    document.getElementById('fontFamily').value = template.font;
    document.getElementById('fontSize').value = template.size;
    document.getElementById('textureIntensity').value = template.texture;
    document.getElementById('themeSelect').value = template.theme;
    currentCardHeading = template.heading;
    currentCardOccasion = name;
    currentCardStyle = 'occasion';

    document.querySelectorAll('.occasion-preset').forEach((button) => {
        button.classList.toggle('active', button.dataset.occasion === name);
    });
    document.querySelectorAll('.design-preset').forEach((button) => button.classList.remove('active'));
    drawCanvas();
    recordEditorState();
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
        size: document.getElementById('fontSize').value,
        style: currentCardStyle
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

function readSavedProjects() {
    try {
        const projects = JSON.parse(localStorage.getItem('nabawi-projects') || '[]');
        return Array.isArray(projects) ? projects : [];
    } catch (error) {
        console.error('تعذر قراءة المشاريع المحفوظة.', error);
        return [];
    }
}

function refreshSavedProjects(selectedId = '') {
    const select = document.getElementById('savedProjects');
    const projects = readSavedProjects();
    select.replaceChildren(new Option('اختر مشروعًا', ''));
    projects.forEach((project) => {
        select.add(new Option(project.name, project.id));
    });
    select.value = selectedId;
}

function captureProjectState() {
    return {
        text: document.getElementById('cardText').value,
        source: document.getElementById('cardSource').value,
        heading: currentCardHeading,
        occasion: currentCardOccasion,
        style: currentCardStyle,
        theme: document.getElementById('themeSelect').value,
        format: document.getElementById('formatSelect').value,
        bg: document.getElementById('bgColor').value,
        textColor: document.getElementById('textColor').value,
        accent: document.getElementById('accentColor').value,
        font: document.getElementById('fontFamily').value,
        fontSize: document.getElementById('fontSize').value,
        texture: document.getElementById('textureIntensity').value,
        exportFormat: document.getElementById('exportFormat').value
    };
}

function saveProject() {
    const nameInput = document.getElementById('projectName');
    const name = nameInput.value.trim();
    if (!name) {
        showToast('اكتب اسمًا للمشروع أولًا.');
        nameInput.focus();
        return;
    }

    const projects = readSavedProjects();
    const project = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name,
        state: captureProjectState()
    };
    projects.unshift(project);

    try {
        localStorage.setItem('nabawi-projects', JSON.stringify(projects));
    } catch (error) {
        console.error('تعذر حفظ المشروع في مساحة التخزين المحلية.', error);
        showToast('لم يُحفظ المشروع. قد تكون مساحة التخزين ممتلئة.');
        return;
    }

    refreshSavedProjects(project.id);
    nameInput.value = '';
    showToast('تم حفظ المشروع على هذا الجهاز.');
}

function loadProject() {
    const project = readSavedProjects().find(
        (item) => item.id === document.getElementById('savedProjects').value
    );
    if (!project) {
        showToast('اختر مشروعًا محفوظًا لفتحه.');
        return;
    }

    clearTimeout(editorHistoryTimer);
    recordEditorState();
    restoreEditorState(project.state);
    recordEditorState();
    showToast(`تم فتح مشروع «${project.name}».`);
}

function deleteProject() {
    const select = document.getElementById('savedProjects');
    if (!select.value) {
        showToast('اختر مشروعًا محفوظًا لحذفه.');
        return;
    }
    const projects = readSavedProjects().filter((item) => item.id !== select.value);
    try {
        localStorage.setItem('nabawi-projects', JSON.stringify(projects));
    } catch (error) {
        console.error('تعذر تحديث قائمة المشاريع.', error);
        showToast('تعذر حذف المشروع المحفوظ.');
        return;
    }
    refreshSavedProjects();
    showToast('تم حذف المشروع.');
}

function showToast(message) {
    const toast = document.getElementById('appToast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 2600);
}

function updateUndoButton() {
    document.getElementById('undoBtn').disabled = editorHistory.length < 2;
}

function recordEditorState() {
    const snapshot = captureProjectState();
    const serialized = JSON.stringify(snapshot);
    const last = editorHistory[editorHistory.length - 1];
    if (last && JSON.stringify(last) === serialized) return;

    editorHistory.push(snapshot);
    if (editorHistory.length > 50) editorHistory.shift();
    updateUndoButton();
}

function queueEditorState() {
    clearTimeout(editorHistoryTimer);
    editorHistoryTimer = setTimeout(recordEditorState, 350);
}

function restoreEditorState(state) {
    document.getElementById('cardText').value = state.text;
    document.getElementById('cardSource').value = state.source;
    document.getElementById('themeSelect').value = state.theme;
    document.getElementById('formatSelect').value = state.format;
    document.getElementById('bgColor').value = state.bg;
    document.getElementById('textColor').value = state.textColor;
    document.getElementById('accentColor').value = state.accent;
    document.getElementById('fontFamily').value = state.font;
    document.getElementById('fontSize').value = state.fontSize;
    document.getElementById('textureIntensity').value = state.texture;
    document.getElementById('exportFormat').value = state.exportFormat || 'image/png';
    currentCardHeading = state.heading || 'الحديث الشريف';
    currentCardOccasion = state.occasion || null;
    currentCardStyle = state.style || 'classic';
    document.querySelectorAll('.occasion-preset').forEach((button) => {
        button.classList.toggle('active', button.dataset.occasion === currentCardOccasion);
    });
    document.querySelectorAll('.design-preset').forEach((button) => button.classList.remove('active'));
    const format = formats[state.format] || formats.square;
    canvas.width = format.w;
    canvas.height = format.h;
    drawCanvas();
}

function undoEditorChange() {
    clearTimeout(editorHistoryTimer);
    editorHistoryTimer = null;
    if (editorHistory.length < 2) return;

    const current = JSON.stringify(captureProjectState());
    if (JSON.stringify(editorHistory[editorHistory.length - 1]) === current) {
        editorHistory.pop();
    }
    const previous = editorHistory[editorHistory.length - 1];
    if (previous) {
        restoreEditorState(previous);
        updateUndoButton();
        showToast('تم التراجع عن آخر تعديل.');
    }
}

function loadPendingAdhkar() {
    let serialized;
    try {
        serialized = localStorage.getItem('nabawi-pending-adhkar');
    } catch (error) {
        console.error('تعذر قراءة الذكر المنقول إلى المصمم.', error);
        showToast('تعذر فتح الذكر المنقول.');
        return;
    }
    if (!serialized) return;

    let item;
    try {
        item = JSON.parse(serialized);
    } catch (error) {
        console.error('تعذر تحليل الذكر المنقول إلى المصمم.', error);
        showToast('تعذر قراءة الذكر المنقول.');
        return;
    }
    if (!item || typeof item.text !== 'string' || typeof item.footnote !== 'string') {
        console.error('بيانات الذكر المنقول غير صالحة.');
        showToast('بيانات الذكر المنقول غير صالحة.');
        return;
    }

    clearTimeout(editorHistoryTimer);
    recordEditorState();
    document.getElementById('cardText').value = item.footnote
        ? `${item.text}\n\nالتخريج: ${item.footnote}`
        : item.text;
    document.getElementById('cardSource').value =
        `حصن المسلم — ${item.source || 'أذكار الصباح والمساء'}`;
    drawCanvas();
    recordEditorState();

    let pendingAdhkarCleared = true;
    try {
        localStorage.removeItem('nabawi-pending-adhkar');
    } catch (error) {
        console.error('تعذر حذف نسخة الذكر المنقول بعد فتحها.', error);
        pendingAdhkarCleared = false;
    }

    showToast(pendingAdhkarCleared
        ? 'تم نقل الذكر وتخريجه إلى المصمم.'
        : 'تم نقل الذكر، لكن تعذر حذف النسخة المؤقتة.');
    document.querySelector('.main-content').scrollIntoView({ behavior: 'smooth' });
}

function loadPendingHadith() {
    let serialized;
    try {
        serialized = localStorage.getItem('nabawi-pending-hadith');
    } catch (error) {
        console.error('تعذر قراءة الحديث المنقول إلى المصمم.', error);
        showToast('تعذر فتح الحديث المنقول.');
        return;
    }
    if (!serialized) return;

    let item;
    try {
        item = JSON.parse(serialized);
    } catch (error) {
        console.error('تعذر تحليل الحديث المنقول إلى المصمم.', error);
        showToast('تعذر قراءة الحديث المنقول.');
        return;
    }
    if (!item || typeof item.text !== 'string' || typeof item.reference !== 'string' ||
        typeof item.source !== 'string') {
        console.error('بيانات الحديث المنقول غير صالحة.');
        showToast('بيانات الحديث المنقول غير صالحة.');
        return;
    }

    clearTimeout(editorHistoryTimer);
    recordEditorState();
    document.getElementById('cardText').value =
        `قال رسول الله ﷺ:\n${item.text}\n\nالتخريج: ${item.reference}`;
    document.getElementById('cardSource').value = item.source;
    drawCanvas();
    recordEditorState();

    let pendingHadithCleared = true;
    try {
        localStorage.removeItem('nabawi-pending-hadith');
    } catch (error) {
        console.error('تعذر حذف نسخة الحديث المنقول بعد فتحها.', error);
        pendingHadithCleared = false;
    }

    showToast(pendingHadithCleared
        ? 'تم نقل الحديث ومرجعه إلى المصمم.'
        : 'تم نقل الحديث، لكن تعذر حذف النسخة المؤقتة.');
    document.querySelector('.main-content').scrollIntoView({ behavior: 'smooth' });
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
    currentCardStyle = 'classic';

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
    const takhrijMatch = text.match(/(?:^|\n)\s*التخريج\s*:\s*([\s\S]*)$/);
    const takhrijText = takhrijMatch && takhrijMatch[1].trim()
        ? `التخريج: ${takhrijMatch[1].trim()}`
        : '';
    const cardText = takhrijText ? text.slice(0, takhrijMatch.index).trimEnd() : text;
    const source = document.getElementById('cardSource').value;
    const fontSize = Number(document.getElementById('fontSize').value);
    const fontFamily = document.getElementById('fontFamily').value;
    const color = document.getElementById('textColor').value;
    const accentColor = document.getElementById('accentColor').value;
    const textureIntensity = document.getElementById('textureIntensity').value / 100;
    const isSpecialStyle = [
        'editorial',
        'durar',
        'ramadanPaper',
        'wooden'
    ].includes(currentCardStyle);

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

    if (isSpecialStyle) {
        drawSpecialCardFrame(ctx, canvas.width, canvas.height, accentColor, currentCardStyle);
    }

    // إضافة ظل داخلي (Inner Shadow) لتعزيز إيحاء عمق الورق
    ctx.save();
    ctx.shadowBlur = 60; // مدى انتشار ونعومة الظل
    ctx.shadowColor = 'rgba(0, 0, 0, 0.4)'; // لون الظل (أسود بـ 40% شفافية)
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)'; // لون الخط المساعد
    ctx.lineWidth = 10;
    ctx.strokeRect(-10, -10, canvas.width + 20, canvas.height + 20);
    ctx.restore();

    if (!isSpecialStyle) {
        // 1. رسم محراب إسلامي (Arch) كإطار للمحتوى
        drawIslamicArch(ctx, canvas.width, canvas.height, accentColor);

        // 2. إضافة زخرفة هندسية خفيفة في الجوانب
        drawGeometricPattern(ctx, canvas.width, canvas.height, accentColor);

        // 3. رسم صورة ظلية للمسجد (Mosque Silhouette) بوضوح منخفض
        drawMosqueSilhouette(ctx, canvas.width, canvas.height);

        // 4. رسم أغصان نباتية ذهبية صغيرة في الزوايا
        drawBotanicalOrnaments(ctx, canvas.width, canvas.height, accentColor);
    }

    const sidePadding = isSpecialStyle ? (canvas.width < 1080 ? 140 : 170) : 300;
    const maxWidth = canvas.width - sidePadding;
    const textTop = isSpecialStyle ? Math.max(250, canvas.height * 0.25) : Math.max(230, canvas.height * 0.24);
    let takhrijLines = [];
    let takhrijFontSize = 24;
    if (takhrijText) {
        ctx.font = `${takhrijFontSize}px ${fontFamily}`;
        takhrijLines = wrapTextLines(ctx, takhrijText, maxWidth);
        while (takhrijLines.length > 5 && takhrijFontSize > 16) {
            takhrijFontSize -= 2;
            ctx.font = `${takhrijFontSize}px ${fontFamily}`;
            takhrijLines = wrapTextLines(ctx, takhrijText, maxWidth);
        }
    }
    const takhrijLineHeight = takhrijFontSize * 1.35;
    const takhrijBlockHeight = takhrijLines.length * takhrijLineHeight;
    const takhrijBottom = canvas.height - 210;
    const textBottom = takhrijLines.length
        ? takhrijBottom - takhrijBlockHeight - 24
        : (isSpecialStyle ? canvas.height - 220 : canvas.height - 190);
    const availableHeight = Math.max(180, textBottom - textTop);
    const preferredSize = fontSize;
    const minSize = Math.min(30, preferredSize);
    let textLayout = createTextLayout(
        ctx,
        cardText,
        maxWidth,
        availableHeight,
        fontFamily,
        preferredSize,
        minSize
    );
    currentTextFontSize = textLayout.fontSize;
    cardPages = textLayout.pages;
    currentCardPage = Math.min(currentCardPage, cardPages.length - 1);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = 'rtl';
    ctx.font = `bold 40px ${fontFamily}`;
    ctx.fillStyle = accentColor;
    ctx.fillText(currentCardHeading, canvas.width / 2, 180);

    // Keep every page at the same readable size and vertically center its text.
    const pageLines = cardPages[currentCardPage] || [];
    const lineHeight = currentTextFontSize * 1.45;
    const blockHeight = pageLines.length * lineHeight;
    const firstLineY = textTop + (availableHeight - blockHeight) / 2 + lineHeight / 2;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = 'rtl';
    ctx.font = `bold ${currentTextFontSize}px ${fontFamily}`;
    ctx.fillStyle = color;
    pageLines.forEach((line, index) => {
        ctx.fillText(line, canvas.width / 2, firstLineY + index * lineHeight);
    });

    if (cardPages.length > 1) {
        ctx.font = `bold 24px ${fontFamily}`;
        ctx.fillStyle = accentColor;
        ctx.fillText(
            `الجزء ${currentCardPage + 1} من ${cardPages.length}`,
            canvas.width / 2,
            textTop - 34
        );
    }

    if (takhrijLines.length) {
        ctx.font = `${takhrijFontSize}px ${fontFamily}`;
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.72;
        const firstTakhrijY = takhrijBottom - takhrijBlockHeight + takhrijLineHeight / 2;
        takhrijLines.forEach((line, index) => {
            ctx.fillText(line, canvas.width / 2, firstTakhrijY + index * takhrijLineHeight);
        });
        ctx.globalAlpha = 1;
    }

    if (source) {
        ctx.font = `italic ${Math.max(20, currentTextFontSize * 0.42)}px ${fontFamily}`;
        ctx.fillStyle = accentColor;
        ctx.fillText(source, canvas.width / 2, canvas.height - 145, canvas.width - 160);
    }

    drawWatermark(ctx, canvas.width, canvas.height, accentColor, fontFamily);
    updatePaginationControls();
    updateLayoutStatus(textLayout);
}

function drawWatermark(context, width, height, accentColor, fontFamily) {
    context.save();
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.globalAlpha = 1;
    context.fillStyle = accentColor;
    context.strokeStyle = 'rgba(0, 0, 0, 0.7)';
    context.shadowColor = 'rgba(0, 0, 0, 0.55)';
    context.shadowBlur = 5;
    context.lineJoin = 'round';
    context.font = `700 36px ${fontFamily}`;
    context.lineWidth = 3;
    context.strokeText('موقع المصمم النبوي', width / 2, height - 60);
    context.fillText('موقع المصمم النبوي', width / 2, height - 58);
    context.font = `700 24px ${fontFamily}`;
    context.lineWidth = 2;
    context.strokeText('hadith.nexorastudio-eg.com', width / 2, height - 28);
    context.fillText('hadith.nexorastudio-eg.com', width / 2, height - 28);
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

function drawSpecialCardFrame(ctx, w, h, accent, style) {
    ctx.save();

    if (style === 'editorial') {
        ctx.fillStyle = '#faf7e9';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#4d4a22';
        ctx.fillRect(0, 0, w, 70);
        ctx.fillRect(0, h - 70, w, 70);
        ctx.strokeStyle = '#151a2d';
        ctx.lineWidth = 18;
        ctx.strokeRect(34, 34, w - 68, h - 68);
        ctx.strokeStyle = accent;
        ctx.lineWidth = 5;
        ctx.strokeRect(58, 58, w - 116, h - 116);

        ctx.fillStyle = '#faf7e9';
        ctx.fillRect(w / 2 - 230, 86, 460, 118);
        ctx.strokeStyle = '#151a2d';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(w / 2 - 260, 145);
        ctx.lineTo(w / 2 - 230, 145);
        ctx.moveTo(w / 2 + 230, 145);
        ctx.lineTo(w / 2 + 260, 145);
        ctx.stroke();

        ctx.fillStyle = '#151a2d';
        ctx.beginPath();
        ctx.moveTo(w - 58, 58);
        ctx.lineTo(w - 58, 145);
        ctx.lineTo(w - 145, 58);
        ctx.closePath();
        ctx.fill();
    } else if (style === 'durar') {
        ctx.fillStyle = '#fdfbf2';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#1f7a3d';
        ctx.fillRect(0, 0, w, 88);
        ctx.fillRect(0, h - 88, w, 88);
        ctx.strokeStyle = '#bf9a3a';
        ctx.lineWidth = 10;
        ctx.strokeRect(42, 42, w - 84, h - 84);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.strokeRect(62, 62, w - 124, h - 124);

    } else if (style === 'ramadanPaper') {
        ctx.fillStyle = '#f5f0df';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#274b38';
        ctx.fillRect(0, 0, w, 48);
        ctx.fillRect(0, h - 48, w, 48);
        ctx.strokeStyle = '#b39a48';
        ctx.lineWidth = 9;
        ctx.strokeRect(34, 34, w - 68, h - 68);
        ctx.strokeStyle = '#d8d0aa';
        ctx.lineWidth = 3;
        ctx.strokeRect(58, 58, w - 116, h - 116);

        ctx.fillStyle = '#274b38';
        ctx.globalAlpha = 0.12;
        ctx.beginPath();
        ctx.arc(w - 150, 150, 110, 0, Math.PI * 2);
        ctx.arc(w - 120, 120, 82, 0, Math.PI * 2);
        ctx.fill('evenodd');
        ctx.globalAlpha = 1;

        ctx.fillStyle = '#b39a48';
        for (let i = 0; i < 5; i += 1) {
            ctx.save();
            ctx.translate(120 + i * 18, 122);
            ctx.rotate(i * 0.12);
            ctx.beginPath();
            ctx.arc(0, 0, 16, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    } else if (style === 'wooden') {
        ctx.fillStyle = '#fffaf0';
        ctx.fillRect(0, 0, w, h);

        ctx.fillStyle = '#6f4327';
        ctx.fillRect(0, 0, w, 48);
        ctx.fillRect(0, h - 48, w, 48);
        ctx.fillRect(0, 0, 48, h);
        ctx.fillRect(w - 48, 0, 48, h);

        ctx.strokeStyle = '#a66b3f';
        ctx.lineWidth = 18;
        ctx.strokeRect(48, 48, w - 96, h - 96);
        ctx.strokeStyle = '#d7bb8a';
        ctx.lineWidth = 5;
        ctx.strokeRect(74, 74, w - 148, h - 148);

        ctx.fillStyle = '#7a4a2d';
        ctx.globalAlpha = 0.16;
        for (let y = 70; y < h; y += 34) {
            ctx.beginPath();
            ctx.moveTo(48, y);
            ctx.bezierCurveTo(w * 0.3, y - 10, w * 0.7, y + 14, w - 48, y);
            ctx.stroke();
        }
        ctx.globalAlpha = 1;
    }

    ctx.restore();
}

function wrapTextLines(context, text, maxWidth) {
    const lines = [];
    const paragraphs = String(text || '').split(/\r?\n/);

    paragraphs.forEach((paragraph) => {
        const words = paragraph.trim().split(/\s+/).filter(Boolean);
        if (!words.length) {
            lines.push('');
            return;
        }

        let line = '';
        words.forEach((word) => {
            const candidate = line ? `${line} ${word}` : word;
            if (context.measureText(candidate).width <= maxWidth) {
                line = candidate;
                return;
            }

            if (line) lines.push(line);
            if (context.measureText(word).width <= maxWidth) {
                line = word;
                return;
            }

            let fragment = '';
            Array.from(word).forEach((character) => {
                const nextFragment = fragment + character;
                if (fragment && context.measureText(nextFragment).width > maxWidth) {
                    lines.push(fragment);
                    fragment = character;
                } else {
                    fragment = nextFragment;
                }
            });
            line = fragment;
        });
        if (line) lines.push(line);
    });

    return lines.length ? lines : [''];
}

function createTextLayout(context, text, maxWidth, availableHeight, fontFamily, preferredSize, minSize) {
    for (let size = preferredSize; size >= minSize; size -= 2) {
        context.font = `bold ${size}px ${fontFamily}`;
        const lines = wrapTextLines(context, text, maxWidth);
        const lineHeight = size * 1.45;
        if (lines.length * lineHeight <= availableHeight) {
            return { fontSize: size, pages: [lines], paginated: false };
        }
    }

    context.font = `bold ${minSize}px ${fontFamily}`;
    const lines = wrapTextLines(context, text, maxWidth);
    const maxLinesPerPage = Math.max(1, Math.floor(availableHeight / (minSize * 1.45)));
    const pages = [];
    for (let index = 0; index < lines.length; index += maxLinesPerPage) {
        pages.push(lines.slice(index, index + maxLinesPerPage));
    }
    return { fontSize: minSize, pages, paginated: pages.length > 1 };
}

function updatePaginationControls() {
    const controls = document.getElementById('previewControls');
    const downloadAllButton = document.getElementById('downloadAllCardsBtn');
    const indicator = document.getElementById('cardPageIndicator');
    const previousButton = document.getElementById('previousCardBtn');
    const nextButton = document.getElementById('nextCardBtn');
    const hasMultiplePages = cardPages.length > 1;

    controls.hidden = !hasMultiplePages;
    downloadAllButton.hidden = !hasMultiplePages;
    indicator.textContent = `البطاقة ${currentCardPage + 1} من ${cardPages.length}`;
    previousButton.disabled = currentCardPage === 0;
    nextButton.disabled = currentCardPage >= cardPages.length - 1;
}

function updateLayoutStatus(layout) {
    const status = document.getElementById('layoutStatus');
    if (layout.pages.length > 1) {
        status.textContent =
            `النص طويل؛ قُسّم تلقائيًا إلى ${layout.pages.length} بطاقات بحجم خط واضح (${layout.fontSize}px).`;
    } else if (layout.fontSize < Number(document.getElementById('fontSize').value)) {
        status.textContent = `ضُبط حجم الخط تلقائيًا إلى ${layout.fontSize}px لعرض النص كاملًا.`;
    } else {
        status.textContent = 'يتم تحديث المعاينة تلقائياً عند التعديل';
    }
}

function navigateCardPage(direction) {
    currentCardPage = Math.max(0, Math.min(cardPages.length - 1, currentCardPage + direction));
    drawCanvas();
}

function downloadCanvasImage(filename) {
    const format = document.getElementById('exportFormat').value;
    const extension = format === 'image/jpeg' ? 'jpg' : 'png';
    canvas.toBlob((blob) => {
        if (!blob) {
            showToast('تعذر تجهيز الصورة للتنزيل. حاول مرة أخرى.');
            return;
        }
        const link = document.createElement('a');
        const objectUrl = URL.createObjectURL(blob);
        link.download = `${filename}.${extension}`;
        link.href = objectUrl;
        link.click();
        setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
        showToast('تم تجهيز البطاقة للتنزيل.');
    }, format, format === 'image/jpeg' ? 0.94 : undefined);
}

function downloadCard() {
    const filename = cardPages.length > 1
        ? `hadith-card-${currentCardPage + 1}-of-${cardPages.length}`
        : 'hadith-card';
    downloadCanvasImage(filename);
}

async function downloadAllCards() {
    const originalPage = currentCardPage;
    let downloadSucceeded = true;
    for (let index = 0; index < cardPages.length; index += 1) {
        currentCardPage = index;
        drawCanvas();
        const pageDownloaded = await new Promise((resolve) => {
            const format = document.getElementById('exportFormat').value;
            const extension = format === 'image/jpeg' ? 'jpg' : 'png';
            canvas.toBlob((blob) => {
                if (!blob) {
                    resolve(false);
                    return;
                }
                const link = document.createElement('a');
                const objectUrl = URL.createObjectURL(blob);
                link.download = `hadith-card-${index + 1}-of-${cardPages.length}.${extension}`;
                link.href = objectUrl;
                link.click();
                setTimeout(() => {
                    URL.revokeObjectURL(objectUrl);
                    resolve(true);
                }, 350);
            }, format, format === 'image/jpeg' ? 0.94 : undefined);
        });
        if (!pageDownloaded) {
            downloadSucceeded = false;
            break;
        }
    }
    currentCardPage = originalPage;
    drawCanvas();
    showToast(downloadSucceeded
        ? `بدأ تنزيل ${cardPages.length} بطاقات.`
        : 'تعذر تجهيز إحدى البطاقات للتنزيل.');
}

let bukhariHadiths = [];
let bukhariSectionNames = {};
let filteredHadiths = [];
let visibleHadithCount = 40;
let libraryView = 'all';
let librarySource = 'bukhari';
let hisnMuslimData = null;
let hisnMuslimItems = [];
let hisnFavoriteIds = readLocalHadithList('hisn-favorites');
let hisnUsageHistory = readLocalHadithList('hisn-history');

function readLocalHadithList(key) {
    try {
        return JSON.parse(localStorage.getItem(key) || '[]');
    } catch (_) {
        return [];
    }
}

let favoriteHadithNumbers = readLocalHadithList('bukhari-favorites');
let hadithUsageHistory = readLocalHadithList('bukhari-history');

const hadithCollections = {
    muslim: { title: 'صحيح مسلم', file: 'data-muslim.json' },
    abudawud: { title: 'سنن أبي داود', file: 'data-abudawud.json' },
    tirmidhi: { title: 'جامع الترمذي', file: 'data-tirmidhi.json' },
    nasai: { title: 'سنن النسائي', file: 'data-nasai.json' }
};
const collectionHadiths = Object.fromEntries(
    Object.keys(hadithCollections).map((source) => [source, []])
);
const collectionFavoriteIds = Object.fromEntries(
    Object.keys(hadithCollections).map((source) => [source, readLocalHadithList(`${source}-favorites`)])
);
const collectionUsageHistory = Object.fromEntries(
    Object.keys(hadithCollections).map((source) => [source, readLocalHadithList(`${source}-history`)])
);

const bukhariArabicNames = window.NABAWI_BUKHARI_BOOK_NAMES;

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
        bukhariSectionNames = data.metadata?.sections || {};
        populateBukhariBookFilter();
        status.textContent = `تم تحميل ${bukhariHadiths.length.toLocaleString('ar-SA')} حديثاً من صحيح البخاري`;
        applyHadithFilters();
    } catch (error) {
        status.textContent = 'تعذر تحميل مجموعة الأحاديث. أعد المحاولة أو تحقق من اتصال الإنترنت.';
        console.error(error);
    }
}

function populateBukhariBookFilter() {
    const filter = document.getElementById('hadithBookFilter');
    filter.innerHTML = '<option value="all">جميع الكتب</option>';
    Object.entries(bukhariSectionNames).forEach(([number, name]) => {
        if (!number || number === '0') return;
        const option = document.createElement('option');
        option.value = number;
        option.textContent = `${number}. ${bukhariArabicNames[number] || name}`;
        filter.appendChild(option);
    });
}

async function loadHadithCollection(source) {
    const collection = hadithCollections[source];
    if (!collection) return;
    if (collectionHadiths[source].length) {
        populateCollectionBookFilter(source);
        applyHadithFilters();
        return;
    }

    const status = document.getElementById('libraryStatus');
    status.textContent = `جارٍ تحميل ${collection.title}...`;
    try {
        const response = await fetch(collection.file);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        if (!Array.isArray(data.hadiths)) {
            throw new Error(`Invalid Hadith data for ${source}`);
        }
        collectionHadiths[source] = data.hadiths;
        populateCollectionBookFilter(source);
        status.textContent =
            `تم تحميل ${data.hadiths.length.toLocaleString('ar-SA')} حديثاً من ${collection.title}`;
        applyHadithFilters();
    } catch (error) {
        status.textContent = `تعذر تحميل ${collection.title}. أعد المحاولة أو تحقق من اتصال الإنترنت.`;
        console.error(error);
    }
}

function populateCollectionBookFilter(source) {
    const filter = document.getElementById('hadithBookFilter');
    filter.innerHTML = '<option value="all">جميع الكتب</option>';
    const books = new Map();
    collectionHadiths[source].forEach((hadith) => {
        if (hadith.bookId && hadith.bookName) books.set(hadith.bookId, hadith.bookName);
    });
    books.forEach((name, id) => {
        const option = document.createElement('option');
        option.value = id;
        option.textContent = `${id}. ${name}`;
        filter.appendChild(option);
    });
}

async function loadHisnMuslimLibrary() {
    const status = document.getElementById('libraryStatus');
    if (hisnMuslimItems.length) {
        populateHisnBookFilter();
        applyHisnFilters();
        return;
    }

    status.textContent = 'جارٍ تحميل كتاب حصن المسلم...';
    let data;
    let loadedOffline = false;
    try {
        const response = await fetch(
            'https://raw.githubusercontent.com/rn0x/hisn_almuslim_json/main/hisn_almuslim.json'
        );
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        data = await response.json();
        try {
            localStorage.setItem('hisn-muslim-offline-data', JSON.stringify(data));
        } catch (storageError) {
            console.error('تعذر حفظ نسخة حصن المسلم للاستخدام دون اتصال.', storageError);
        }
    } catch (networkError) {
        try {
            const cachedData = localStorage.getItem('hisn-muslim-offline-data');
            if (!cachedData) throw networkError;
            data = JSON.parse(cachedData);
            loadedOffline = true;
        } catch (cacheError) {
            status.textContent = 'تعذر تحميل حصن المسلم ولا توجد نسخة محفوظة. اتصل بالإنترنت وحاول مرة أخرى.';
            console.error('تعذر تحميل حصن المسلم أو قراءة نسخته المحفوظة.', cacheError);
            return;
        }
    }

    hisnMuslimData = data;
    hisnMuslimItems = Object.entries(hisnMuslimData).flatMap(([category, categoryData]) => {
        if (!categoryData || !Array.isArray(categoryData.text)) return [];
        return categoryData.text.map((text, index) => ({
                category,
                text,
                number: index + 1,
                id: `${category}::${index + 1}`,
                footnote: Array.isArray(categoryData.footnote) ? categoryData.footnote[index] || '' : ''
            }));
    });

    populateHisnBookFilter();
    status.textContent = loadedOffline
        ? `نسخة دون اتصال: ${hisnMuslimItems.length.toLocaleString('ar-SA')} ذكرًا ودعاءً`
        : `${hisnMuslimItems.length.toLocaleString('ar-SA')} ذكر ودعاء في حصن المسلم — حُفظت نسخة للاستخدام دون اتصال`;
    applyHisnFilters();
}

function populateHisnBookFilter() {
    const filter = document.getElementById('hadithBookFilter');
    filter.innerHTML = '<option value="all">جميع الفئات</option>';
    Object.keys(hisnMuslimData || {}).forEach((category) => {
        if (!hisnMuslimData[category]?.text) return;
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        filter.appendChild(option);
    });
}

function loadActiveLibrarySource() {
    if (librarySource === 'hisn') return loadHisnMuslimLibrary();
    if (librarySource === 'bukhari') {
        populateBukhariBookFilter();
        if (bukhariHadiths.length) {
            applyHadithFilters();
            return Promise.resolve();
        }
        return loadBukhariLibrary();
    }
    return loadHadithCollection(librarySource);
}

function openBukhariLibrary() {
    const modal = document.getElementById('libraryModal');
    const panel = document.getElementById('libraryPanel');
    const dragHandle = document.getElementById('libraryDragHandle');
    panel.style.height = '';
    panel.classList.remove('is-dragging');
    dragHandle.setAttribute('aria-expanded', 'false');
    modal.style.display = 'flex';
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    loadActiveLibrarySource();
    setTimeout(() => document.getElementById('hadithSearch').focus(), 100);
}

function closeBukhariLibrary() {
    const modal = document.getElementById('libraryModal');
    modal.style.display = 'none';
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
}

function getLibraryViewportHeight() {
    return window.visualViewport ? window.visualViewport.height : window.innerHeight;
}

function setLibraryPanelHeight(height) {
    const viewportHeight = getLibraryViewportHeight();
    const minHeight = viewportHeight * 0.52;
    const maxHeight = viewportHeight * 0.94;
    const boundedHeight = Math.max(minHeight, Math.min(maxHeight, height));
    document.getElementById('libraryPanel').style.height = `${Math.round(boundedHeight)}px`;
}

function setLibraryPanelExpanded(expanded) {
    const viewportHeight = getLibraryViewportHeight();
    setLibraryPanelHeight(viewportHeight * (expanded ? 0.94 : 0.72));
    document.getElementById('libraryDragHandle')
        .setAttribute('aria-expanded', String(expanded));
}

function applyHadithFilters() {
    if (librarySource === 'hisn') {
        applyHisnFilters();
        return;
    }
    const isBukhari = librarySource === 'bukhari';
    const hadiths = isBukhari ? bukhariHadiths : (collectionHadiths[librarySource] || []);
    const favoriteIds = getActiveFavoriteIds();
    const historyIds = getActiveHistoryIds();
    const query = normalizeArabic(document.getElementById('hadithSearch').value);
    const narratorQuery = normalizeArabic(document.getElementById('hadithNarratorFilter').value);
    const book = document.getElementById('hadithBookFilter').value;

    filteredHadiths = hadiths.filter((hadith) => {
        const text = normalizeArabic(hadith.text);
        const narrator = normalizeArabic(extractNarrator(hadith.text));
        const referenceBook = String(isBukhari ? hadith.reference?.book || '' : hadith.bookId || '');
        const bookName = isBukhari
            ? bukhariArabicNames[referenceBook] || ''
            : hadith.bookName || '';
        const hadithId = isBukhari ? hadith.hadithnumber : hadith.id;
        const hadithNumber = isBukhari ? hadith.hadithnumber : hadith.number;
        const isFavorite = favoriteIds.includes(hadithId);
        const isUsed = historyIds.includes(hadithId);
        const matchesView =
            libraryView === 'all' ||
            (libraryView === 'favorites' && isFavorite) ||
            (libraryView === 'history' && isUsed);

        return matchesView &&
            (book === 'all' || referenceBook === book) &&
            (!query || text.includes(query) || normalizeArabic(bookName).includes(query) ||
                String(hadithNumber).includes(query)) &&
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
        (libraryView === 'all' ||
            (libraryView === 'favorites' && hisnFavoriteIds.includes(item.id)) ||
            (libraryView === 'history' && hisnUsageHistory.includes(item.id))) &&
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
        const isFavorite = hisnFavoriteIds.includes(item.id);
        card.innerHTML = `
            <div class="hadith-card-header">
                <strong>${item.category}</strong>
                <span>الذكر ${item.number} · حصن المسلم</span>
            </div>
            <p class="hadith-card-text"></p>
            <div class="hadith-actions">
                <button type="button" data-action="use">استخدام في المصمم</button>
                <button type="button" data-action="copy">نسخ النص</button>
                <button type="button" data-action="favorite" class="favorite-button ${isFavorite ? 'active' : ''}">
                    ${isFavorite ? 'مفضلة ★' : 'إضافة للمفضلة ☆'}
                </button>
            </div>
        `;
        card.querySelector('.hadith-card-text').textContent =
            item.text + (item.footnote ? `\n\nالمصدر: ${item.footnote}` : '');
        card.querySelector('[data-action="use"]').addEventListener('click', () =>
            useHisnInDesigner(item));
        card.querySelector('[data-action="copy"]').addEventListener('click', () =>
            copyHisnItem(item));
        card.querySelector('[data-action="favorite"]').addEventListener('click', (event) =>
            toggleHisnFavorite(item, event.currentTarget));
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

    const isBukhari = librarySource === 'bukhari';
    const collection = hadithCollections[librarySource];
    const collectionTitle = isBukhari ? 'صحيح البخاري' : collection.title;
    const favoriteIds = getActiveFavoriteIds();
    const visible = filteredHadiths.slice(0, visibleHadithCount);
    visible.forEach((hadith) => {
        const card = document.createElement('article');
        card.className = 'hadith-card';

        const bookNumber = isBukhari ? hadith.reference?.book : hadith.bookId;
        const hadithNumber = isBukhari ? hadith.hadithnumber : hadith.number;
        const bookName = isBukhari
            ? bukhariArabicNames[String(bookNumber)] || ''
            : hadith.bookName || '';
        const hadithId = isBukhari ? hadith.hadithnumber : hadith.id;
        const isFavorite = favoriteIds.includes(hadithId);
        card.innerHTML = `
            <div class="hadith-card-header">
                <strong></strong>
                <span></span>
            </div>
            <div class="hadith-reference"></div>
            <div class="hadith-narrator"></div>
            <p class="hadith-card-text"></p>
            <div class="hadith-actions">
                <button type="button" data-action="use">استخدام في المصمم</button>
                <button type="button" data-action="copy">نسخ النص</button>
                <button type="button" data-action="favorite" class="favorite-button ${isFavorite ? 'active' : ''}">
                    ${isFavorite ? 'مفضلة ★' : 'إضافة للمفضلة ☆'}
                </button>
            </div>
        `;
        card.querySelector('.hadith-card-header strong').textContent =
            `${collectionTitle} — حديث ${hadithNumber}`;
        card.querySelector('.hadith-card-header span').textContent =
            bookName || `الكتاب ${bookNumber || '-'}`;
        card.querySelector('.hadith-reference').textContent = isBukhari
            ? `المرجع: صحيح البخاري، الكتاب ${bookNumber || '-'}، رقم ${hadith.reference?.hadith || hadithNumber}`
            : `المرجع: ${collectionTitle}، الكتاب ${bookNumber || '-'}، رقم ${hadithNumber}`;
        const narrator = extractNarrator(hadith.text);
        const narratorElement = card.querySelector('.hadith-narrator');
        if (narrator) narratorElement.textContent = `الراوي: ${narrator}`;
        else narratorElement.remove();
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
    const isBukhari = librarySource === 'bukhari';
    const favoriteIds = getActiveFavoriteIds();
    const hadithId = isBukhari ? hadith.hadithnumber : hadith.id;
    const index = favoriteIds.indexOf(hadithId);
    if (index >= 0) {
        favoriteIds.splice(index, 1);
    } else {
        favoriteIds.unshift(hadithId);
    }
    saveLocalHadithList(`${librarySource}-favorites`, favoriteIds);
    button.classList.toggle('active', index < 0);
    button.textContent = index >= 0 ? 'إضافة للمفضلة ☆' : 'مفضلة ★';
    if (libraryView === 'favorites') applyHadithFilters();
}

function toggleHisnFavorite(item, button) {
    const index = hisnFavoriteIds.indexOf(item.id);
    if (index >= 0) {
        hisnFavoriteIds.splice(index, 1);
    } else {
        hisnFavoriteIds.unshift(item.id);
    }
    saveLocalHadithList('hisn-favorites', hisnFavoriteIds);
    button.classList.toggle('active', index < 0);
    button.textContent = index >= 0 ? 'إضافة للمفضلة ☆' : 'مفضلة ★';
    if (libraryView === 'favorites') applyHisnFilters();
}

function recordHisnUsage(itemId) {
    hisnUsageHistory = hisnUsageHistory.filter((id) => id !== itemId);
    hisnUsageHistory.unshift(itemId);
    hisnUsageHistory = hisnUsageHistory.slice(0, 200);
    saveLocalHadithList('hisn-history', hisnUsageHistory);
}

function recordHadithUsage(hadith) {
    const isBukhari = librarySource === 'bukhari';
    const history = getActiveHistoryIds();
    const hadithId = isBukhari ? hadith.hadithnumber : hadith.id;
    const updatedHistory = history.filter((item) => item !== hadithId);
    updatedHistory.unshift(hadithId);
    updatedHistory.length = Math.min(updatedHistory.length, 200);
    if (isBukhari) hadithUsageHistory = updatedHistory;
    else collectionUsageHistory[librarySource] = updatedHistory;
    saveLocalHadithList(`${librarySource}-history`, updatedHistory);
}

function selectRandomHadith() {
    const hadiths = getActiveHadiths();
    if (!hadiths.length) {
        loadActiveLibrarySource().then(() => {
            if (getActiveHadiths().length) selectRandomHadith();
        });
        return;
    }
    const pool = filteredHadiths.length ? filteredHadiths : hadiths;
    const hadith = pool[Math.floor(Math.random() * pool.length)];
    useActiveLibraryItem(hadith);
}

function selectDailyHadith() {
    const hadiths = getActiveHadiths();
    if (!hadiths.length) {
        loadActiveLibrarySource().then(() => {
            if (getActiveHadiths().length) selectDailyHadith();
        });
        return;
    }
    const today = new Date();
    const dayKey = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
    let seed = 0;
    for (const char of dayKey) seed = ((seed * 31) + char.charCodeAt(0)) >>> 0;
    const hadith = hadiths[seed % hadiths.length];
    useActiveLibraryItem(hadith);
}

function getActiveHadiths() {
    if (librarySource === 'hisn') return hisnMuslimItems;
    if (librarySource === 'bukhari') return bukhariHadiths;
    return collectionHadiths[librarySource] || [];
}

function getActiveFavoriteIds() {
    if (librarySource === 'hisn') return hisnFavoriteIds;
    if (librarySource === 'bukhari') return favoriteHadithNumbers;
    return collectionFavoriteIds[librarySource] || [];
}

function getActiveHistoryIds() {
    if (librarySource === 'hisn') return hisnUsageHistory;
    if (librarySource === 'bukhari') return hadithUsageHistory;
    return collectionUsageHistory[librarySource] || [];
}

function useActiveLibraryItem(item) {
    if (librarySource === 'hisn') useHisnInDesigner(item);
    else useHadithInDesigner(item);
}

function useHisnInDesigner(item) {
    recordEditorState();
    recordHisnUsage(item.id);
    document.getElementById('cardText').value = item.text;
    document.getElementById('cardSource').value = `حصن المسلم — ${item.category}`;
    closeBukhariLibrary();
    document.querySelector('.main-content').scrollIntoView({ behavior: 'smooth' });
    drawCanvas();
    recordEditorState();
}

async function copyHisnItem(item) {
    recordHisnUsage(item.id);
    const text = `${item.text}\n\n[حصن المسلم — ${item.category}]`;
    await copyTextToClipboard(text);
}

function useHadithInDesigner(hadith) {
    recordEditorState();
    recordHadithUsage(hadith);
    const isBukhari = librarySource === 'bukhari';
    const collectionTitle = isBukhari ? 'صحيح البخاري' : hadithCollections[librarySource].title;
    const hadithNumber = isBukhari ? hadith.hadithnumber : hadith.number;
    document.getElementById('cardText').value =
        `قال رسول الله ﷺ:\n${hadith.text}`;
    document.getElementById('cardSource').value =
        `${collectionTitle} — حديث رقم ${hadithNumber}`;
    closeBukhariLibrary();
    document.querySelector('.main-content').scrollIntoView({ behavior: 'smooth' });
    drawCanvas();
    recordEditorState();
}

async function copyHadith(hadith) {
    recordHadithUsage(hadith);
    const isBukhari = librarySource === 'bukhari';
    const collectionTitle = isBukhari ? 'صحيح البخاري' : hadithCollections[librarySource].title;
    const hadithNumber = isBukhari ? hadith.hadithnumber : hadith.number;
    const text = `${hadith.text}\n\n[${collectionTitle} — حديث رقم ${hadithNumber}]`;
    await copyTextToClipboard(text);
}

async function copyTextToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
        showToast('تم نسخ النص إلى الحافظة.');
    } catch (_) {
        const area = document.createElement('textarea');
        area.value = text;
        document.body.appendChild(area);
        area.select();
        const copied = document.execCommand('copy');
        area.remove();
        if (copied) {
            showToast('تم نسخ النص إلى الحافظة.');
        } else {
            showToast('تعذر نسخ النص. حاول تحديده ونسخه يدويًا.');
        }
    }
}

document.getElementById('openLibraryBtn')?.addEventListener('click', openBukhariLibrary);
document.getElementById('closeLibraryBtn')?.addEventListener('click', closeBukhariLibrary);
const libraryDragHandle = document.getElementById('libraryDragHandle');
let libraryDragStartY = 0;
let libraryDragStartHeight = 0;
let isDraggingLibraryPanel = false;

libraryDragHandle?.addEventListener('pointerdown', (event) => {
    if (!window.matchMedia('(max-width: 768px)').matches ||
        (event.pointerType === 'mouse' && event.button !== 0)) return;

    isDraggingLibraryPanel = true;
    libraryDragStartY = event.clientY;
    libraryDragStartHeight = document.getElementById('libraryPanel').getBoundingClientRect().height;
    document.getElementById('libraryPanel').classList.add('is-dragging');
    libraryDragHandle.setPointerCapture(event.pointerId);
    event.preventDefault();
});
libraryDragHandle?.addEventListener('pointermove', (event) => {
    if (!isDraggingLibraryPanel) return;
    setLibraryPanelHeight(libraryDragStartHeight + libraryDragStartY - event.clientY);
});
const finishLibraryPanelDrag = () => {
    if (!isDraggingLibraryPanel) return;
    isDraggingLibraryPanel = false;
    const panel = document.getElementById('libraryPanel');
    panel.classList.remove('is-dragging');
    const expanded = panel.getBoundingClientRect().height > getLibraryViewportHeight() * 0.82;
    setLibraryPanelExpanded(expanded);
};
libraryDragHandle?.addEventListener('pointerup', finishLibraryPanelDrag);
libraryDragHandle?.addEventListener('pointercancel', finishLibraryPanelDrag);
libraryDragHandle?.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowUp') {
        setLibraryPanelExpanded(true);
        event.preventDefault();
    } else if (event.key === 'ArrowDown') {
        setLibraryPanelExpanded(false);
        event.preventDefault();
    }
});
document.getElementById('libraryModal')?.addEventListener('click', (event) => {
    if (event.target.id === 'libraryModal') closeBukhariLibrary();
});
document.getElementById('hadithSearch')?.addEventListener('input', applyHadithFilters);
document.getElementById('hadithBookFilter')?.addEventListener('change', applyHadithFilters);
document.getElementById('hadithNarratorFilter')?.addEventListener('input', applyHadithFilters);
document.getElementById('randomHadithBtn')?.addEventListener('click', selectRandomHadith);
document.getElementById('dailyHadithBtn')?.addEventListener('click', selectDailyHadith);
document.getElementById('previousCardBtn')?.addEventListener('click', () => navigateCardPage(-1));
document.getElementById('nextCardBtn')?.addEventListener('click', () => navigateCardPage(1));
document.getElementById('undoBtn')?.addEventListener('click', undoEditorChange);
document.querySelectorAll('.design-preset').forEach((button) => {
    button.addEventListener('click', () => applyDesignPreset(button.dataset.preset));
});
document.getElementById('savePresetBtn')?.addEventListener('click', saveCustomDesignPreset);
document.getElementById('saveProjectBtn')?.addEventListener('click', saveProject);
document.getElementById('loadProjectBtn')?.addEventListener('click', loadProject);
document.getElementById('deleteProjectBtn')?.addEventListener('click', deleteProject);
document.querySelectorAll('.occasion-preset').forEach((button) => {
    button.addEventListener('click', () => applyOccasionTemplate(button.dataset.occasion));
});
document.querySelectorAll('.library-source').forEach((button) => {
    button.addEventListener('click', () => {
        if (button.dataset.source !== 'hisn') {
            window.location.href =
                `hadith-library.html?source=${encodeURIComponent(button.dataset.source)}`;
            return;
        }
        librarySource = button.dataset.source;
        document.querySelectorAll('.library-source').forEach((tab) => tab.classList.remove('active'));
        button.classList.add('active');
        filteredHadiths = [];
        visibleHadithCount = 40;
        document.getElementById('hadithList').innerHTML = '';
        document.getElementById('libraryTitle').textContent =
            librarySource === 'hisn'
                ? 'حصن المسلم'
                : librarySource === 'bukhari'
                    ? 'صحيح الإمام البخاري'
                    : hadithCollections[librarySource].title;
        document.getElementById('hadithNarratorFilter').style.display =
            librarySource === 'hisn' ? 'none' : '';
        document.querySelector('label[for="hadithNarratorFilter"]').style.display =
            librarySource === 'hisn' ? 'none' : '';
        document.querySelector('label[for="hadithBookFilter"]').textContent =
            librarySource === 'hisn' ? 'اختر فئة الذكر:' : 'اختر الكتاب:';
        loadActiveLibrarySource();
    });
});
loadCustomDesignPreset();
refreshSavedProjects();
editorHistory.push(captureProjectState());
updateUndoButton();
loadPendingAdhkar();
loadPendingHadith();
if (window.location.hash === '#library') openBukhariLibrary();
[
    'cardText', 'cardSource', 'themeSelect', 'formatSelect', 'bgColor',
    'textColor', 'accentColor', 'fontFamily', 'fontSize', 'textureIntensity', 'exportFormat'
].forEach((id) => {
    const control = document.getElementById(id);
    control.addEventListener('input', queueEditorState);
    control.addEventListener('change', queueEditorState);
});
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