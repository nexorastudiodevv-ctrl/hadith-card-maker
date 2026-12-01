const seerahChapters = [
    {
        id: 'birth',
        title: 'المولد والنشأة',
        period: 'قبل البعثة',
        text: 'وُلد محمد بن عبد الله ﷺ في مكة، ونشأ يتيم الأب، ثم فقد أمه وهو صغير، فكفله جده عبد المطلب، وبعده عمه أبو طالب. عُرف بين قومه بالصدق والأمانة، وعمل في التجارة ورعى الغنم.',
        source: 'صحيح مسلم، حديث 1162 (مولده يوم الاثنين)؛ كتب السيرة النبوية.'
    },
    {
        id: 'revelation',
        title: 'بدء الوحي',
        period: 'نحو سنة 610م',
        text: 'كان رسول الله ﷺ يتحنث في غار حراء، حتى جاءه جبريل عليه السلام بأول الوحي: «اقرأ باسم ربك الذي خلق». رجع إلى خديجة رضي الله عنها، فطمأنته وذكرت من كريم خصاله. وكانت خديجة أول من آمن به.',
        source: 'القرآن الكريم: سورة العلق (1–5)؛ صحيح البخاري، حديث 3.'
    },
    {
        id: 'meccan-call',
        title: 'الدعوة في مكة',
        period: 'نحو 610–622م',
        text: 'دعا النبي ﷺ إلى توحيد الله وترك عبادة الأصنام، فآمن به نفر من أهل مكة، ثم جهر بالدعوة. لقي المؤمنون أذى واضطهادًا، فصبروا وثبتوا، وأذن النبي ﷺ لبعضهم بالهجرة إلى الحبشة. وبعد وفاة عمه أبي طالب وزوجته خديجة، واصل الدعوة وعرضها على القبائل.',
        source: 'القرآن الكريم: المدثر (1–7)، الحجر (94)؛ كتب السيرة.'
    },
    {
        id: 'hijrah',
        title: 'الهجرة إلى المدينة',
        period: '622م / 1هـ',
        text: 'لما اشتد أذى قريش، أذن الله لنبيه ﷺ بالهجرة إلى يثرب، فخرج مع أبي بكر الصديق رضي الله عنه، واختبآ في غار ثور. وصل النبي ﷺ إلى المدينة، فاستقبله أهلها، وأسس فيها مجتمعًا قائمًا على الإيمان والتكافل.',
        source: 'القرآن الكريم: التوبة (40)؛ صحيح البخاري، حديث 3905؛ كتب السيرة.'
    },
    {
        id: 'medina',
        title: 'بناء المجتمع والدفاع عنه',
        period: '1–6هـ',
        text: 'بنى رسول الله ﷺ المسجد، وآخى بين المهاجرين والأنصار، ونظم شؤون المجتمع في المدينة. واجه المسلمون اعتداء قريش في بدر، ثم أُحد، ثم الأحزاب، وتتابعت مواقف الصبر والوفاء والتشاور.',
        source: 'القرآن الكريم: آل عمران (123–127، 152–155)، الأحزاب (9–27)؛ كتب السيرة.'
    },
    {
        id: 'hudaybiyyah',
        title: 'الحديبية وانتشار الدعوة',
        period: '6–8هـ',
        text: 'خرج النبي ﷺ وأصحابه يريدون العمرة، فصالحوا قريشًا في الحديبية على هدنة. وكان الصلح بابًا لانتشار الدعوة، ثم أرسل النبي ﷺ رسائل إلى عدد من الملوك يدعوهم إلى الإسلام. وبعد نقض الحلفاء للهدنة، توجه المسلمون إلى مكة.',
        source: 'القرآن الكريم: الفتح (1–4، 18–27)؛ صحيح البخاري، كتاب الشروط؛ كتب السيرة.'
    },
    {
        id: 'conquest',
        title: 'فتح مكة',
        period: '8هـ',
        text: 'دخل النبي ﷺ مكة في العام الثامن للهجرة، وأعلن الأمان لمن دخل دار أبي سفيان، أو ألقى سلاحه، أو أغلق بابه. وطهّر الكعبة من الأصنام، وعفا عن كثير ممن آذوه، ثم عاد إلى المدينة.',
        source: 'صحيح مسلم، حديث 1780؛ كتب السيرة.'
    },
    {
        id: 'farewell',
        title: 'حجة الوداع والوفاة',
        period: '10–11هـ',
        text: 'حج النبي ﷺ بالمسلمين حجة الوداع، وعلّمهم مناسكهم وأوصاهم بحفظ الحقوق والتمسك بدين الله. وبعد عودته إلى المدينة، مرض وتوفي سنة 11هـ، وقد بلغ الرسالة وأدى الأمانة ونصح الأمة.',
        source: 'صحيح مسلم، كتاب الحج؛ صحيح البخاري، كتاب المغازي؛ كتب السيرة.'
    }
];

const seerahList = document.getElementById('seerahList');
const seerahContents = document.getElementById('seerahContents');
const seerahStatus = document.getElementById('seerahStatus');
const seerahSearch = document.getElementById('seerahSearch');
const designSeerahSeriesButton = document.getElementById('designSeerahSeries');

function renderSeerah() {
    const query = seerahSearch.value.trim().toLocaleLowerCase('ar');
    const visibleChapters = seerahChapters.filter((chapter) =>
        !query || `${chapter.title} ${chapter.period} ${chapter.text} ${chapter.source}`
            .toLocaleLowerCase('ar')
            .includes(query)
    );

    seerahContents.replaceChildren();
    seerahList.replaceChildren();

    visibleChapters.forEach((chapter) => {
        const link = document.createElement('a');
        link.href = `#${chapter.id}`;
        link.textContent = chapter.title;
        seerahContents.append(link);

        const card = document.createElement('article');
        card.className = 'seerah-card';
        card.id = chapter.id;

        const title = document.createElement('h3');
        title.textContent = chapter.title;
        const period = document.createElement('p');
        period.className = 'seerah-period';
        period.textContent = chapter.period;
        const text = document.createElement('p');
        text.className = 'seerah-text';
        text.textContent = chapter.text;
        const reference = document.createElement('p');
        reference.className = 'seerah-reference';
        reference.textContent = `للاستزادة: ${chapter.source}`;

        const actions = document.createElement('div');
        actions.className = 'seerah-actions';
        const copyButton = document.createElement('button');
        copyButton.type = 'button';
        copyButton.className = 'seerah-action';
        copyButton.textContent = 'نسخ الفصل';
        copyButton.addEventListener('click', () => copySeerahChapter(chapter, copyButton));
        const useButton = document.createElement('button');
        useButton.type = 'button';
        useButton.className = 'seerah-action';
        useButton.textContent = 'استخدام في المصمم';
        useButton.addEventListener('click', () => useSeerahChapter(chapter, useButton));
        actions.append(copyButton, useButton);
        card.append(title, period, text, reference, actions);
        seerahList.append(card);
    });

    seerahStatus.textContent = visibleChapters.length
        ? `${visibleChapters.length.toLocaleString('ar')} من ${seerahChapters.length.toLocaleString('ar')} فصول السيرة`
        : 'لا توجد فصول مطابقة للبحث.';
}

async function copySeerahChapter(chapter, button) {
    const chapterText = `${chapter.title}\n${chapter.text}\n\nللاستزادة: ${chapter.source}`;
    try {
        await navigator.clipboard.writeText(chapterText);
    } catch (error) {
        const textArea = document.createElement('textarea');
        textArea.value = chapterText;
        textArea.setAttribute('readonly', '');
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.append(textArea);
        textArea.select();
        const copied = document.execCommand('copy');
        textArea.remove();
        if (!copied) {
            console.error('تعذر نسخ فصل السيرة.', error);
            seerahStatus.textContent = 'تعذر النسخ. يمكنك تحديد النص ونسخه يدويًا.';
            return;
        }
    }

    button.textContent = 'تم النسخ ✓';
    setTimeout(() => {
        button.textContent = 'نسخ الفصل';
    }, 1400);
}

function useSeerahChapter(chapter, button) {
    transferSeerahToDesigner(
        chapter.title,
        `${chapter.text}\n\nالمصدر: ${chapter.source}`,
        button
    );
}

function useCompleteSeerah(button) {
    const completeText = seerahChapters.map((chapter) =>
        `${chapter.title}\n${chapter.text}\nالمصدر: ${chapter.source}`
    ).join('\n\n');
    transferSeerahToDesigner('السيرة النبوية', completeText, button);
}

function transferSeerahToDesigner(title, text, button) {
    try {
        localStorage.setItem('nabawi-pending-seerah', JSON.stringify({
            title,
            text
        }));
    } catch (error) {
        console.error('تعذر نقل فصل السيرة إلى المصمم.', error);
        seerahStatus.textContent = 'تعذر نقل النص. تحقق من مساحة التخزين في المتصفح.';
        return;
    }

    button.disabled = true;
    button.textContent = 'جارٍ فتح المصمم...';
    window.location.href = 'index.html';
}

designSeerahSeriesButton.addEventListener('click', () => useCompleteSeerah(designSeerahSeriesButton));
seerahSearch.addEventListener('input', renderSeerah);
renderSeerah();

if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch((error) => {
        console.error('تعذر تسجيل عامل الخدمة.', error);
    });
}
