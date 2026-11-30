const ADHKAR_SOURCE_URL =
    'https://raw.githubusercontent.com/rn0x/hisn_almuslim_json/main/hisn_almuslim.json';
const ADHKAR_CATEGORY = 'أذكار الصباح والمساء';
const ADHKAR_STORAGE_KEY = 'hisn-muslim-offline-data';

const adhkarList = document.getElementById('adhkarList');
const adhkarStatus = document.getElementById('adhkarStatus');
const adhkarSearch = document.getElementById('adhkarSearch');
const adhkarTitle = document.getElementById('adhkarTitle');
const adhkarTabs = [...document.querySelectorAll('.adhkar-tab')];

let adhkarItems = [];
let selectedTime = 'morning';

function setSelectedTime(time) {
    selectedTime = time;
    const isMorning = time === 'morning';
    adhkarTitle.textContent = isMorning ? 'أذكار الصباح' : 'أذكار المساء';
    adhkarTabs.forEach((tab) => {
        const isSelected = tab.dataset.time === time;
        tab.classList.toggle('active', isSelected);
        tab.setAttribute('aria-selected', String(isSelected));
    });
    renderAdhkar();
}

function renderAdhkar() {
    const query = adhkarSearch.value.trim().toLocaleLowerCase('ar');
    const visibleItems = adhkarItems.filter((item) =>
        !query || item.text.toLocaleLowerCase('ar').includes(query)
    );

    adhkarList.replaceChildren();
    visibleItems.forEach((item, index) => {
        const card = document.createElement('article');
        card.className = 'adhkar-card';

        const heading = document.createElement('div');
        heading.className = 'adhkar-card-heading';
        const title = document.createElement('strong');
        title.textContent = `الذكر ${index + 1}`;
        const source = document.createElement('span');
        source.textContent = 'حصن المسلم';
        heading.append(title, source);

        const text = document.createElement('p');
        text.className = 'adhkar-text';
        text.textContent = item.text;
        card.append(heading, text);

        if (item.footnote) {
            const footnote = document.createElement('div');
            footnote.className = 'adhkar-footnote';
            footnote.textContent = `التخريج: ${item.footnote}`;
            card.append(footnote);
        }

        const actions = document.createElement('div');
        actions.className = 'adhkar-actions';

        const copyButton = document.createElement('button');
        copyButton.type = 'button';
        copyButton.className = 'adhkar-copy-button';
        copyButton.textContent = 'نسخ الذكر';
        copyButton.addEventListener('click', () => copyAdhkar(item.text, copyButton));

        const useButton = document.createElement('button');
        useButton.type = 'button';
        useButton.className = 'adhkar-use-button';
        useButton.textContent = 'استخدام في المصمم';
        useButton.addEventListener('click', () => useAdhkarInDesigner(item, useButton));
        actions.append(copyButton, useButton);
        card.append(actions);
        adhkarList.append(card);
    });

    adhkarStatus.textContent = visibleItems.length
        ? `${visibleItems.length.toLocaleString('ar-SA')} من أذكار حصن المسلم للصباح والمساء`
        : 'لا توجد أذكار مطابقة للبحث.';
}

function useAdhkarInDesigner(item, button) {
    try {
        localStorage.setItem('nabawi-pending-adhkar', JSON.stringify({
            text: item.text,
            footnote: item.footnote,
            source: ADHKAR_CATEGORY
        }));
    } catch (error) {
        console.error('تعذر نقل الذكر إلى المصمم.', error);
        adhkarStatus.textContent = 'تعذر نقل الذكر. قد تكون مساحة التخزين ممتلئة.';
        return;
    }

    button.disabled = true;
    button.textContent = 'جارٍ فتح المصمم...';
    window.location.href = 'index.html';
}

async function copyAdhkar(text, button) {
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
            console.error('تعذر نسخ الذكر.', error);
            adhkarStatus.textContent = 'تعذر النسخ. يمكنك تحديد الذكر ونسخه يدويًا.';
            return;
        }
    }

    button.textContent = 'تم النسخ ✓';
    setTimeout(() => {
        button.textContent = 'نسخ الذكر';
    }, 1400);
}

function showLoadError(errorMessage = 'تعذر تحميل الأذكار. تحقق من اتصال الإنترنت ثم أعد المحاولة.') {
    adhkarStatus.textContent = '';
    const message = document.createElement('p');
    message.textContent = errorMessage;
    const retryButton = document.createElement('button');
    retryButton.type = 'button';
    retryButton.className = 'adhkar-retry';
    retryButton.textContent = 'إعادة المحاولة';
    retryButton.addEventListener('click', loadAdhkar);
    adhkarList.replaceChildren(message, retryButton);
}

async function loadAdhkar() {
    adhkarList.replaceChildren();
    adhkarStatus.textContent = 'جارٍ تحميل الأذكار...';

    let data;
    try {
        const response = await fetch(ADHKAR_SOURCE_URL);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        data = await response.json();
        try {
            localStorage.setItem(ADHKAR_STORAGE_KEY, JSON.stringify(data));
        } catch (storageError) {
            console.error('تعذر حفظ نسخة الأذكار للاستخدام دون اتصال.', storageError);
        }
    } catch (networkError) {
        try {
            const cachedData = localStorage.getItem(ADHKAR_STORAGE_KEY);
            if (!cachedData) throw networkError;
            data = JSON.parse(cachedData);
        } catch (cacheError) {
            console.error('تعذر تحميل الأذكار أو قراءة النسخة المحفوظة.', cacheError);
            showLoadError();
            return;
        }
    }

    const category = data && typeof data === 'object' ? data[ADHKAR_CATEGORY] : null;
    if (!category || !Array.isArray(category.text)) {
        console.error(`لم يُعثر على فئة «${ADHKAR_CATEGORY}» في مصدر الأذكار.`);
        showLoadError('لم يتم العثور على قسم أذكار الصباح والمساء في مصدر الأذكار.');
        return;
    }

    adhkarItems = category.text.map((text, index) => ({
        text,
        footnote: Array.isArray(category.footnote) ? category.footnote[index] || '' : ''
    }));
    renderAdhkar();
}

adhkarTabs.forEach((tab) => {
    tab.addEventListener('click', () => setSelectedTime(tab.dataset.time));
});
adhkarSearch.addEventListener('input', renderAdhkar);

if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch((error) => {
        console.error('تعذر تسجيل عامل الخدمة.', error);
    });
}

loadAdhkar();
