const collectionSources = {
    bukhari: { title: 'صحيح الإمام البخاري', file: 'data-bukhari.json' },
    muslim: { title: 'صحيح مسلم', file: 'data-muslim.json' },
    abudawud: { title: 'سنن أبي داود', file: 'data-abudawud.json' },
    tirmidhi: { title: 'جامع الترمذي', file: 'data-tirmidhi.json' },
    nasai: { title: 'سنن النسائي', file: 'data-nasai.json' },
    hisn: {
        title: 'حصن المسلم',
        file: 'https://raw.githubusercontent.com/rn0x/hisn_almuslim_json/main/hisn_almuslim.json'
    }
};

const bukhariArabicBookNames = window.NABAWI_BUKHARI_BOOK_NAMES;

const source = new URLSearchParams(window.location.search).get('source');
const collection = collectionSources[source];
const collectionTitle = document.getElementById('collectionTitle');
const collectionDescription = document.getElementById('collectionDescription');
const readerHeading = document.getElementById('readerHeading');
const readerInstructions = document.getElementById('readerInstructions');
const hadithSearch = document.getElementById('hadithSearch');
const hadithSearchLabel = document.querySelector('label[for="hadithSearch"]');
const bookFilter = document.getElementById('hadithBookFilter');
const bookFilterLabel = document.querySelector('label[for="hadithBookFilter"]');
const narratorFilter = document.getElementById('hadithNarratorFilter');
const narratorFilterLabel = document.querySelector('label[for="hadithNarratorFilter"]');
const hadithStatus = document.getElementById('hadithStatus');
const hadithList = document.getElementById('hadithList');
const allItemsTab = document.querySelector('[data-view="all"]');
const randomItemButton = document.getElementById('randomHadithBtn');
const dailyItemButton = document.getElementById('dailyHadithBtn');

let hadiths = [];
let filteredHadiths = [];
let visibleHadithCount = 40;
let visibleStartIndex = 0;
let currentView = 'all';
let favoriteIds = [];
let historyIds = [];

function normalizeArabic(value) {
    return String(value || '')
        .replace(/[أإآٱ]/g, 'ا')
        .replace(/ى/g, 'ي')
        .replace(/ة/g, 'ه')
        .replace(/[ؤ]/g, 'و')
        .replace(/[ئ]/g, 'ي')
        .replace(/[ًٌٍَُِّْـ]/g, '')
        .toLowerCase();
}

function getHadithId(hadith) {
    return source === 'bukhari' ? hadith.hadithnumber : hadith.id;
}

function getHadithNumber(hadith) {
    return source === 'bukhari' ? hadith.hadithnumber : hadith.number;
}

function getBookId(hadith) {
    return String(source === 'bukhari' ? hadith.reference?.book || '' : hadith.bookId || '');
}

function getBookName(hadith) {
    const bookId = getBookId(hadith);
    return source === 'bukhari'
        ? bukhariArabicBookNames[bookId] || ''
        : hadith.bookName || '';
}

function getHadithText(hadith) {
    return hadith.text || hadith.arabic || '';
}

function getReference(hadith) {
    if (source === 'hisn') {
        const footnote = hadith.footnote ? `، التخريج: ${hadith.footnote}` : '';
        return `حصن المسلم، ${hadith.category}، الذكر رقم ${getHadithNumber(hadith)}${footnote}`;
    }
    const hadithNumber = source === 'bukhari'
        ? hadith.reference?.hadith || getHadithNumber(hadith)
        : getHadithNumber(hadith);
    const bookName = getBookName(hadith);
    return `${collection.title}، ${bookName ? `${bookName}، ` : ''}الحديث رقم ${hadithNumber}`;
}

function getGrade(hadith) {
    if (typeof hadith.grade === 'string') return hadith.grade;
    if (Array.isArray(hadith.grades)) {
        return hadith.grades
            .map((grade) => [grade.name, grade.grade].filter(Boolean).join(': '))
            .filter(Boolean)
            .join(' · ');
    }
    return '';
}

function readLocalList(key) {
    try {
        const values = JSON.parse(localStorage.getItem(key) || '[]');
        if (!Array.isArray(values)) throw new Error('Stored list is not an array');
        return values;
    } catch (error) {
        console.error(`تعذر قراءة القائمة المحفوظة (${key}).`, error);
        return [];
    }
}

function saveLocalList(key, values) {
    try {
        localStorage.setItem(key, JSON.stringify(values));
        return true;
    } catch (error) {
        console.error(`تعذر حفظ القائمة (${key}).`, error);
        hadithStatus.textContent = 'تعذر حفظ التغيير في هذا المتصفح.';
        return false;
    }
}

function extractNarrator(text) {
    const normalizedText = normalizeArabic(text);
    const match = normalizedText.match(/(?:حدثنا|حدثني|اخبرنا)\s+([^،؛.]+)/);
    return match ? match[1].trim() : '';
}

function populateBookFilter(metadata = {}) {
    const books = new Map();
    hadiths.forEach((hadith) => {
        const id = getBookId(hadith);
        if (!id) return;
        const name = getBookName(hadith) ||
            metadata.sections?.[id] ||
            `الكتاب ${id}`;
        books.set(id, name);
    });

    bookFilter.replaceChildren(new Option(source === 'hisn' ? 'جميع الفئات' : 'جميع الكتب', 'all'));
    [...books.entries()]
        .sort((left, right) => Number.parseInt(left[0], 10) - Number.parseInt(right[0], 10))
        .forEach(([id, name]) => {
            const label = source === 'hisn' ? name : `${id}. ${name}`;
            bookFilter.add(new Option(label, id));
        });
}

function applyFilters() {
    const query = normalizeArabic(hadithSearch.value.trim());
    const narratorQuery = normalizeArabic(narratorFilter.value.trim());
    filteredHadiths = hadiths.filter((hadith) => {
        const id = getHadithId(hadith);
        const text = normalizeArabic(getHadithText(hadith));
        const number = normalizeArabic(getHadithNumber(hadith));
        const bookName = normalizeArabic(getBookName(hadith));
        const matchesView = currentView === 'all' ||
            (currentView === 'favorites' && favoriteIds.includes(id)) ||
            (currentView === 'history' && historyIds.includes(id));

        return matchesView &&
            (bookFilter.value === 'all' || getBookId(hadith) === bookFilter.value) &&
            (!query || text.includes(query) || number.includes(query) || bookName.includes(query)) &&
            (!narratorQuery || normalizeArabic(extractNarrator(getHadithText(hadith))).includes(narratorQuery));
    });
    visibleHadithCount = 40;
    visibleStartIndex = 0;
    renderHadiths();
}

function makeAction(label, className, handler) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = className;
    button.textContent = label;
    button.addEventListener('click', handler);
    return button;
}

function createHadithCard(hadith) {
    const card = document.createElement('article');
    card.className = 'adhkar-card hadith-reader-card';

    const heading = document.createElement('div');
    heading.className = 'adhkar-card-heading';
    const title = document.createElement('strong');
    title.textContent = `${source === 'hisn' ? 'الذكر' : 'حديث'} ${getHadithNumber(hadith)}`;
    const bookName = document.createElement('span');
    bookName.textContent = getBookName(hadith) || collection.title;
    heading.append(title, bookName);

    const text = document.createElement('p');
    text.className = 'adhkar-text';
    text.textContent = getHadithText(hadith);
    card.append(heading, text);

    const reference = document.createElement('div');
    reference.className = 'hadith-reference';
    reference.textContent = `المرجع: ${getReference(hadith)}`;
    card.append(reference);

    const gradeText = getGrade(hadith);
    if (gradeText) {
        const grade = document.createElement('div');
        grade.className = 'hadith-grade';
        grade.textContent = `الدرجة حسب المصدر: ${gradeText}`;
        card.append(grade);
    }

    const actions = document.createElement('div');
    actions.className = 'adhkar-actions';
    actions.append(
        makeAction(source === 'hisn' ? 'نسخ الذكر' : 'نسخ الحديث', 'adhkar-copy-button', (event) =>
            copyHadith(hadith, event.currentTarget)),
        makeAction('استخدام في المصمم', 'adhkar-use-button', (event) => useInDesigner(hadith, event.currentTarget)),
        makeAction(
            favoriteIds.includes(getHadithId(hadith)) ? 'إزالة من المفضلة ★' : 'إضافة للمفضلة ☆',
            'adhkar-use-button',
            (event) => toggleFavorite(hadith, event.currentTarget)
        )
    );
    card.append(actions);
    return card;
}

function renderHadiths() {
    hadithList.replaceChildren();
    if (visibleStartIndex > 0) {
        const previous = makeAction('الأحاديث السابقة', 'hadith-load-more', () => {
            visibleStartIndex = Math.max(0, visibleStartIndex - 40);
            renderHadiths();
        });
        hadithList.append(previous);
    }

    const visibleHadiths = filteredHadiths.slice(
        visibleStartIndex,
        visibleStartIndex + visibleHadithCount
    );
    visibleHadiths.forEach((hadith) => hadithList.append(createHadithCard(hadith)));

    const itemLabel = source === 'hisn' ? 'ذكر' : 'حديث';
    hadithStatus.textContent = filteredHadiths.length
        ? `${filteredHadiths.length.toLocaleString('ar-SA')} ${itemLabel} في ${collection.title}`
        : source === 'hisn'
            ? 'لا توجد أذكار مطابقة للبحث أو هذه الفئة فارغة.'
            : 'لا توجد أحاديث مطابقة للبحث أو هذا القسم فارغ.';

    const nextStartIndex = visibleStartIndex + visibleHadithCount;
    if (nextStartIndex < filteredHadiths.length) {
        const remaining = filteredHadiths.length - nextStartIndex;
        const loadMore = makeAction(
            `عرض المزيد (${remaining.toLocaleString('ar-SA')})`,
            'hadith-load-more',
            () => {
                visibleHadithCount += 40;
                renderHadiths();
            }
        );
        hadithList.append(loadMore);
    }
}

function recordUsage(hadith) {
    const id = getHadithId(hadith);
    historyIds = historyIds.filter((item) => item !== id);
    historyIds.unshift(id);
    historyIds = historyIds.slice(0, 200);
    saveLocalList(`${source}-history`, historyIds);
}

function toggleFavorite(hadith, button) {
    const id = getHadithId(hadith);
    const index = favoriteIds.indexOf(id);
    if (index >= 0) favoriteIds.splice(index, 1);
    else favoriteIds.unshift(id);
    const saved = saveLocalList(`${source}-favorites`, favoriteIds);
    button.textContent = index >= 0 ? 'إضافة للمفضلة ☆' : 'إزالة من المفضلة ★';
    if (currentView === 'favorites') applyFilters();
    if (!saved) hadithStatus.textContent = 'تعذر حفظ المفضلة في هذا المتصفح.';
}

function useInDesigner(hadith, button) {
    const transfer = {
        text: getHadithText(hadith),
        reference: getReference(hadith),
        source: source === 'hisn'
            ? `${collection.title} — ${hadith.category}، الذكر رقم ${getHadithNumber(hadith)}`
            : `${collection.title} — حديث رقم ${getHadithNumber(hadith)}`
    };
    try {
        localStorage.setItem('nabawi-pending-hadith', JSON.stringify(transfer));
    } catch (error) {
        console.error('تعذر نقل الحديث إلى المصمم.', error);
        hadithStatus.textContent = 'تعذر نقل الحديث. قد تكون مساحة التخزين ممتلئة.';
        return;
    }

    recordUsage(hadith);
    button.disabled = true;
    button.textContent = 'جارٍ فتح المصمم...';
    window.location.href = 'index.html';
}

async function copyHadith(hadith, button) {
    const text = `${getHadithText(hadith)}\n\n[${getReference(hadith)}]`;
    try {
        await navigator.clipboard.writeText(text);
    } catch (error) {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.setAttribute('readonly', '');
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.append(textArea);
        textArea.select();
        const copied = document.execCommand('copy');
        textArea.remove();
        if (!copied) {
            console.error('تعذر نسخ الحديث.', error);
            hadithStatus.textContent = 'تعذر النسخ. يمكنك تحديد الحديث ونسخه يدويًا.';
            return;
        }
    }

    recordUsage(hadith);
    button.textContent = 'تم النسخ ✓';
    setTimeout(() => {
        if (button.isConnected) button.textContent = source === 'hisn' ? 'نسخ الذكر' : 'نسخ الحديث';
    }, 1400);
}

function selectRandomHadith() {
    const pool = filteredHadiths.length ? filteredHadiths : hadiths;
    if (!pool.length) return;
    const hadith = pool[Math.floor(Math.random() * pool.length)];
    if (!filteredHadiths.includes(hadith)) resetFiltersToAll();
    revealHadith(hadith);
}

function selectDailyHadith() {
    if (!hadiths.length) return;
    const today = new Date();
    const dayKey = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
    let seed = 0;
    for (const character of dayKey) seed = ((seed * 31) + character.charCodeAt(0)) >>> 0;
    const hadith = hadiths[seed % hadiths.length];
    if (!filteredHadiths.includes(hadith)) resetFiltersToAll();
    revealHadith(hadith);
}

function resetFiltersToAll() {
    hadithSearch.value = '';
    bookFilter.value = 'all';
    narratorFilter.value = '';
    currentView = 'all';
    document.querySelectorAll('[data-view]').forEach((tab) => {
        const selected = tab.dataset.view === 'all';
        tab.classList.toggle('active', selected);
        tab.setAttribute('aria-pressed', String(selected));
    });
    applyFilters();
}

function revealHadith(hadith) {
    const index = filteredHadiths.indexOf(hadith);
    if (index < 0) return;
    visibleStartIndex = Math.max(0, index - Math.floor(visibleHadithCount / 2));
    if (visibleStartIndex + visibleHadithCount > filteredHadiths.length) {
        visibleStartIndex = Math.max(0, filteredHadiths.length - visibleHadithCount);
    }
    renderHadiths();
    hadithList.querySelectorAll('.hadith-reader-card')[index - visibleStartIndex]
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function showLoadError() {
    hadithList.replaceChildren();
    const message = document.createElement('p');
    message.className = 'hadith-reader-error';
    message.textContent = 'تعذر تحميل الكتاب. تحقق من اتصال الإنترنت ثم أعد المحاولة.';
    const retry = makeAction('إعادة المحاولة', 'hadith-retry', loadCollection);
    hadithList.append(message, retry);
}

function configureReaderForSource() {
    const isHisn = source === 'hisn';
    collectionTitle.textContent = collection.title;
    document.title = `${collection.title} | المصمم النبوي`;
    readerHeading.textContent = isHisn ? 'الأذكار' : 'الأحاديث';
    collectionDescription.textContent = isHisn
        ? 'اقرأ الأذكار وابحث فيها واطلع على مصادرها واستخدمها في تصميم بطاقتك.'
        : 'اقرأ الأحاديث وابحث فيها واستخدمها في تصميم بطاقتك.';
    readerInstructions.textContent = isHisn
        ? 'اختر فئة الذكر أو ابحث في نصه ورقمه.'
        : 'اختر كتابًا فرعيًا أو ابحث في نص الحديث ورقمه وراويه.';
    bookFilterLabel.textContent = isHisn ? 'الفئة:' : 'الكتاب:';
    hadithSearchLabel.textContent = isHisn ? 'البحث في الأذكار' : 'البحث في الأحاديث';
    narratorFilter.hidden = isHisn;
    narratorFilterLabel.hidden = isHisn;
    hadithSearch.placeholder = isHisn
        ? 'ابحث في نص الذكر أو رقمه...'
        : 'ابحث في نص الحديث أو رقمه...';
    allItemsTab.textContent = isHisn ? 'كل الأذكار' : 'كل الأحاديث';
    randomItemButton.textContent = isHisn ? 'ذكر عشوائي 🎲' : 'حديث عشوائي 🎲';
    dailyItemButton.textContent = isHisn ? 'ذكر اليوم 📅' : 'حديث اليوم 📅';
}

async function loadCollection() {
    hadithList.replaceChildren();
    hadithStatus.textContent = `جارٍ تحميل ${collection.title}...`;
    try {
        let data;
        try {
            const response = await fetch(collection.file);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            data = await response.json();
        } catch (networkError) {
            if (source !== 'hisn') throw networkError;
            const cachedData = localStorage.getItem('hisn-muslim-offline-data');
            if (!cachedData) throw networkError;
            data = JSON.parse(cachedData);
        }

        if (source === 'hisn') {
            hadiths = Object.entries(data || {}).flatMap(([category, categoryData]) => {
                if (!Array.isArray(categoryData?.text)) return [];
                return categoryData.text.map((text, index) => ({
                    id: `${category}::${index + 1}`,
                    number: index + 1,
                    category,
                    bookId: category,
                    bookName: category,
                    text,
                    footnote: Array.isArray(categoryData.footnote)
                        ? categoryData.footnote[index] || ''
                        : ''
                }));
            });
            if (!hadiths.length) throw new Error('Invalid Hisn Al-Muslim data');
            try {
                localStorage.setItem('hisn-muslim-offline-data', JSON.stringify(data));
            } catch (error) {
                console.error('تعذر حفظ نسخة حصن المسلم للاستخدام دون اتصال.', error);
            }
        } else {
            if (!Array.isArray(data.hadiths)) throw new Error('Invalid Hadith collection data');
            hadiths = data.hadiths;
        }
        favoriteIds = readLocalList(`${source}-favorites`);
        historyIds = readLocalList(`${source}-history`);
        populateBookFilter(data.metadata || {});
        applyFilters();
    } catch (error) {
        console.error(`تعذر تحميل ${collection.title}.`, error);
        hadithStatus.textContent = '';
        showLoadError();
    }
}

function setCurrentView(view, selectedButton) {
    currentView = view;
    document.querySelectorAll('[data-view]').forEach((button) => {
        const selected = button === selectedButton;
        button.classList.toggle('active', selected);
        button.setAttribute('aria-pressed', String(selected));
    });
    applyFilters();
}

if (!collection) {
    collectionTitle.textContent = 'لم يتم اختيار كتاب';
    hadithStatus.textContent = 'ارجع إلى المكتبة الإسلامية واختر كتابًا للقراءة.';
    hadithList.replaceChildren();
} else {
    configureReaderForSource();
    favoriteIds = readLocalList(`${source}-favorites`);
    historyIds = readLocalList(`${source}-history`);
    const canonicalLink = document.querySelector('link[rel="canonical"]');
    if (canonicalLink) {
        canonicalLink.href =
            `${window.location.origin}${window.location.pathname}?source=${encodeURIComponent(source)}`;
    }
    document.querySelectorAll('[data-view]').forEach((button) => {
        button.setAttribute('aria-pressed', String(button.dataset.view === 'all'));
        button.addEventListener('click', () => setCurrentView(button.dataset.view, button));
    });
    hadithSearch.addEventListener('input', applyFilters);
    bookFilter.addEventListener('change', applyFilters);
    narratorFilter.addEventListener('input', applyFilters);
    document.getElementById('randomHadithBtn').addEventListener('click', selectRandomHadith);
    document.getElementById('dailyHadithBtn').addEventListener('click', selectDailyHadith);
    loadCollection();
}

if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch((error) => {
        console.error('تعذر تسجيل عامل الخدمة.', error);
    });
}
