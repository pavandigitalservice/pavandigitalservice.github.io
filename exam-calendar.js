/* ============================================================================
   Pavan Digital Service - Exam & Scholarship Dates Hub (2026-27)
   Monthly Planner | Category & Search Filter | Local Bookmarks | .ics Export
   ============================================================================ */

(function () {
    'use strict';

    const SAVED_KEY = 'pds_exam_calendar_saved_v1';

    const MONTHS = [
        { num: 1, hi: 'जनवरी', short: 'Jan' },
        { num: 2, hi: 'फरवरी', short: 'Feb' },
        { num: 3, hi: 'मार्च', short: 'Mar' },
        { num: 4, hi: 'अप्रैल', short: 'Apr' },
        { num: 5, hi: 'मई', short: 'May' },
        { num: 6, hi: 'जून', short: 'Jun' },
        { num: 7, hi: 'जुलाई', short: 'Jul' },
        { num: 8, hi: 'अगस्त', short: 'Aug' },
        { num: 9, hi: 'सितंबर', short: 'Sep' },
        { num: 10, hi: 'अक्टूबर', short: 'Oct' },
        { num: 11, hi: 'नवंबर', short: 'Nov' },
        { num: 12, hi: 'दिसंबर', short: 'Dec' }
    ];

    const EXAMS = [
        {
            id: 'mppsc-sse',
            cat: 'mppsc',
            org: 'MPPSC (मध्य प्रदेश लोक सेवा आयोग)',
            title: 'MPPSC राज्य सेवा परीक्षा (State Service Prelims)',
            formWindow: 'दिसंबर – जनवरी (वार्षिक चक्र)',
            examWindow: 'अप्रैल – मई (प्रारंभिक परीक्षा)',
            activeMonths: [12, 1, 2, 4, 5],
            reminderMonth: 12,
            qualification: 'किसी भी विषय में स्नातक (Graduation / Final Year)',
            ageLimit: '21–40 वर्ष (म.प्र. मूल निवासी; वर्दीधारी पद 21–33 वर्ष)',
            docs: 'MP रोजगार पंजीयन, आधार, 10वीं/12वीं/स्नातक मार्कशीट, जाति/मूल निवासी प्रमाण पत्र, पासपोर्ट फोटो (20–50KB)।',
            portalUrl: 'https://mppsc.mp.gov.in/',
            portalLabel: 'MPPSC Portal',
            tools: [
                { label: 'Age Check', href: 'exam-tools.html#age', icon: 'fa-calculator' },
                { label: 'Photo/Sign 20KB', href: 'exam-tools.html#resizer', icon: 'fa-image' },
                { label: 'Checklist', href: 'document-checklist.html', icon: 'fa-clipboard-check' }
            ]
        },
        {
            id: 'mppsc-forest',
            cat: 'mppsc',
            org: 'MPPSC (मध्य प्रदेश लोक सेवा आयोग)',
            title: 'MPPSC राज्य वन सेवा परीक्षा (State Forest Service)',
            formWindow: 'दिसंबर – जनवरी (संयुक्त अधिसूचना)',
            examWindow: 'अप्रैल – मई (संयुक्त प्रारंभिक परीक्षा)',
            activeMonths: [12, 1, 4, 5],
            reminderMonth: 12,
            qualification: 'विज्ञान / इंजीनियरिंग / कृषि स्नातक (B.Sc / B.E. / B.Tech)',
            ageLimit: '21–33 वर्ष (आरक्षित वर्गों को म.प्र. नियमानुसार छूट)',
            docs: 'MP रोजगार पंजीयन, विज्ञान/इंजीनियरिंग डिग्री, मूल निवासी व जाति प्रमाण पत्र, फोटो/साइन।',
            portalUrl: 'https://mppsc.mp.gov.in/',
            portalLabel: 'MPPSC Portal',
            tools: [
                { label: 'Age Check', href: 'exam-tools.html#age', icon: 'fa-calculator' },
                { label: 'PDF 200KB', href: 'pdf-tools.html', icon: 'fa-file-zipper' },
                { label: 'Checklist', href: 'document-checklist.html', icon: 'fa-clipboard-check' }
            ]
        },
        {
            id: 'mp-cpct',
            cat: 'cpct',
            org: 'MPSeDC (मध्य प्रदेश CPCT)',
            title: 'MP CPCT कंप्यूटर दक्षता व हिंदी/अंग्रेज़ी टाइपिंग परीक्षा',
            formWindow: 'हर 2 माह में (जनवरी, मार्च, मई, जुलाई, सितंबर, नवंबर)',
            examWindow: 'वर्ष में 6 बार (स्कोरकार्ड 7 वर्ष तक मान्य)',
            activeMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
            reminderMonth: 1,
            qualification: '12वीं उत्तीर्ण या पॉलिटेक्निक डिप्लोमा',
            ageLimit: 'न्यूनतम 18 वर्ष (अधिकतम सीमा नहीं)',
            docs: '10वीं/12वीं मार्कशीट, आधार कार्ड, पासपोर्ट फोटो व हस्ताक्षर (80KB से कम)।',
            portalUrl: 'https://cpct.mp.gov.in/',
            portalLabel: 'CPCT Portal',
            tools: [
                { label: 'Typing Test (WPM)', href: 'typing-calculator.html#typing', icon: 'fa-keyboard' },
                { label: 'CPCT 30 WPM Guide', href: 'blog-7.html', icon: 'fa-book-open' },
                { label: 'Photo Resizer', href: 'exam-tools.html#resizer', icon: 'fa-image' }
            ]
        },
        {
            id: 'ssc-cgl',
            cat: 'ssc',
            org: 'SSC (कर्मचारी चयन आयोग)',
            title: 'SSC CGL (Combined Graduate Level Examination)',
            formWindow: 'जून – जुलाई (अनुमानित वार्षिक चक्र)',
            examWindow: 'सितंबर – अक्टूबर (Tier-1 CBT)',
            activeMonths: [6, 7, 9, 10],
            reminderMonth: 6,
            qualification: 'मान्यता प्राप्त विश्वविद्यालय से स्नातक (Any Graduate)',
            ageLimit: '18–27 / 20–30 / 18–32 वर्ष (पदानुसार + आरक्षण छूट)',
            docs: 'SSC OTR पंजीयन, लाइव फोटो व सिग्नेचर (10–20KB), 10वीं/स्नातक विवरण, श्रेणी प्रमाण पत्र।',
            portalUrl: 'https://ssc.gov.in/',
            portalLabel: 'SSC Portal',
            tools: [
                { label: 'Age Check', href: 'exam-tools.html#age', icon: 'fa-calculator' },
                { label: 'Sign 10–20KB', href: 'exam-tools.html#resizer', icon: 'fa-image' },
                { label: 'Form Rejection Guide', href: 'blog-10.html', icon: 'fa-triangle-exclamation' }
            ]
        },
        {
            id: 'ssc-chsl',
            cat: 'ssc',
            org: 'SSC (कर्मचारी चयन आयोग)',
            title: 'SSC CHSL (10+2 LDC, JSA एवं DEO भर्ती)',
            formWindow: 'अप्रैल – मई (अनुमानित वार्षिक चक्र)',
            examWindow: 'जुलाई – अगस्त (Tier-1 CBT + टाइपिंग टेस्ट)',
            activeMonths: [4, 5, 7, 8],
            reminderMonth: 4,
            qualification: '12वीं (Higher Secondary) उत्तीर्ण',
            ageLimit: '18–27 वर्ष (OBC +3 वर्ष, SC/ST +5 वर्ष छूट)',
            docs: 'SSC OTR, 10वीं/12वीं रोल नंबर व प्रतिशत, आधार कार्ड, सिग्नेचर (10–20KB)।',
            portalUrl: 'https://ssc.gov.in/',
            portalLabel: 'SSC Portal',
            tools: [
                { label: 'Typing Test', href: 'typing-calculator.html#typing', icon: 'fa-keyboard' },
                { label: 'CGPA to %', href: 'typing-calculator.html#cgpa', icon: 'fa-percent' },
                { label: 'Age Check', href: 'exam-tools.html#age', icon: 'fa-calculator' }
            ]
        },
        {
            id: 'ssc-mts',
            cat: 'ssc',
            org: 'SSC (कर्मचारी चयन आयोग)',
            title: 'SSC MTS एवं हवलदार (CBIC / CBN) भर्ती',
            formWindow: 'मई – जून (अनुमानित वार्षिक चक्र)',
            examWindow: 'सितंबर – अक्टूबर (CBT परीक्षा)',
            activeMonths: [5, 6, 9, 10],
            reminderMonth: 5,
            qualification: 'केवल 10वीं (Matriculation) उत्तीर्ण',
            ageLimit: '18–25 वर्ष एवं कुछ पदों हेतु 18–27 वर्ष (+ आरक्षण छूट)',
            docs: 'SSC OTR प्रोफाइल, 10वीं मार्कशीट, आधार कार्ड, सिग्नेचर (10–20KB)।',
            portalUrl: 'https://ssc.gov.in/',
            portalLabel: 'SSC Portal',
            tools: [
                { label: 'Age Check', href: 'exam-tools.html#age', icon: 'fa-calculator' },
                { label: 'Sign Resizer', href: 'exam-tools.html#resizer', icon: 'fa-image' },
                { label: 'Checklist', href: 'document-checklist.html', icon: 'fa-clipboard-check' }
            ]
        },
        {
            id: 'ssc-gd',
            cat: 'ssc',
            org: 'SSC (कर्मचारी चयन आयोग)',
            title: 'SSC GD कॉन्स्टेबल (BSF, CISF, CRPF, ITBP, SSB, AR)',
            formWindow: 'सितंबर – अक्टूबर (अनुमानित वार्षिक चक्र)',
            examWindow: 'जनवरी – फरवरी (CBT परीक्षा + PET/PST)',
            activeMonths: [9, 10, 1, 2],
            reminderMonth: 9,
            qualification: '10वीं (Matriculation) उत्तीर्ण',
            ageLimit: '18–23 वर्ष (OBC +3 वर्ष, SC/ST +5 वर्ष छूट)',
            docs: 'SSC OTR, 10वीं मार्कशीट, मूल निवासी प्रमाण पत्र (Border/Naxal जिले के लिए अनिवार्य), जाति प्रमाण पत्र।',
            portalUrl: 'https://ssc.gov.in/',
            portalLabel: 'SSC Portal',
            tools: [
                { label: 'Age Check', href: 'exam-tools.html#age', icon: 'fa-calculator' },
                { label: 'Checklist', href: 'document-checklist.html', icon: 'fa-clipboard-check' },
                { label: 'Domicile Letter', href: 'application-maker.html#domicile-declaration', icon: 'fa-file-signature' }
            ]
        },
        {
            id: 'mpesb-police',
            cat: 'mpesb',
            org: 'MP ESB (म.प्र. कर्मचारी चयन मंडल / Vyapam)',
            title: 'MP पुलिस कॉन्स्टेबल एवं उप-निरीक्षक (SI) भर्ती',
            formWindow: 'ESB वार्षिक कैलेंडर के अनुसार (मध्य / उत्तरार्ध वर्ष)',
            examWindow: 'आवेदन के 2–3 माह बाद (CBT + शारीरिक दक्षता)',
            activeMonths: [6, 7, 8, 9, 10],
            reminderMonth: 7,
            qualification: 'कॉन्स्टेबल: 10वीं/12वीं | SI: स्नातक (Graduation)',
            ageLimit: '18–33 वर्ष (पुरुष अनारक्षित) / 38 वर्ष (महिला एवं आरक्षित वर्ग)',
            docs: 'ESB प्रोफाइल (आधार e-KYC), जीवित MP रोजगार पंजीयन, Template फोटो+साइन+हस्तलेखन।',
            portalUrl: 'https://esb.mp.gov.in/',
            portalLabel: 'MP ESB Portal',
            tools: [
                { label: 'Photo/Sign Resize', href: 'exam-tools.html#resizer', icon: 'fa-image' },
                { label: 'Checklist', href: 'document-checklist.html', icon: 'fa-clipboard-check' },
                { label: 'ESB Rejection Guide', href: 'blog-10.html', icon: 'fa-book-open' }
            ]
        },
        {
            id: 'mpesb-group4',
            cat: 'mpesb',
            org: 'MP ESB (म.प्र. कर्मचारी चयन मंडल)',
            title: 'MP ग्रुप-4 (सहायक ग्रेड-3, स्टेनो, डाटा एंट्री ऑपरेटर)',
            formWindow: 'जनवरी – मार्च / ESB वार्षिक कैलेंडर चक्र',
            examWindow: 'मई – जुलाई (संभावित CBT परीक्षा)',
            activeMonths: [1, 2, 3, 5, 6, 7],
            reminderMonth: 2,
            qualification: '12वीं + 1 वर्षीय कंप्यूटर डिप्लोमा (DCA/PGDCA) + CPCT',
            ageLimit: '18–40 वर्ष (+5 वर्ष म.प्र. आरक्षित वर्ग छूट)',
            docs: 'ESB प्रोफाइल, CPCT स्कोरकार्ड, DCA/PGDCA मार्कशीट, जीवित रोजगार पंजीयन, जाति/निवास।',
            portalUrl: 'https://esb.mp.gov.in/',
            portalLabel: 'MP ESB Portal',
            tools: [
                { label: 'CPCT Typing Test', href: 'typing-calculator.html#typing', icon: 'fa-keyboard' },
                { label: 'PDF 200KB', href: 'pdf-tools.html', icon: 'fa-file-zipper' },
                { label: 'Age Check', href: 'exam-tools.html#age', icon: 'fa-calculator' }
            ]
        },
        {
            id: 'mpesb-patwari',
            cat: 'mpesb',
            org: 'MP ESB (म.प्र. कर्मचारी चयन मंडल)',
            title: 'MP ग्रुप-2 सब ग्रुप-4 एवं पटवारी संयुक्त भर्ती',
            formWindow: 'ESB वार्षिक कैलेंडर अधिसूचना अनुसार',
            examWindow: 'अधिसूचना के 2–3 माह बाद (CBT परीक्षा)',
            activeMonths: [3, 4, 8, 9, 11],
            reminderMonth: 8,
            qualification: 'स्नातक (Graduation) + CPCT (चयन के बाद समय-सीमा नियमानुसार)',
            ageLimit: '18–40 वर्ष (म.प्र. आरक्षित वर्गों हेतु 45 वर्ष तक)',
            docs: 'ESB प्रोफाइल, स्नातक अंकसूची, रोजगार पंजीयन, समग्र आईडी, आधार व फोटो।',
            portalUrl: 'https://esb.mp.gov.in/',
            portalLabel: 'MP ESB Portal',
            tools: [
                { label: 'CGPA to %', href: 'typing-calculator.html#cgpa', icon: 'fa-percent' },
                { label: 'Checklist', href: 'document-checklist.html', icon: 'fa-clipboard-check' },
                { label: 'Photo Sheet', href: 'passport-sheet.html', icon: 'fa-id-badge' }
            ]
        },
        {
            id: 'mpesb-tet',
            cat: 'mpesb',
            org: 'MP ESB (म.प्र. शिक्षक पात्रता / चयन परीक्षा)',
            title: 'MP TET वर्ग-1, वर्ग-2 एवं वर्ग-3 (शिक्षक भर्ती)',
            formWindow: 'फरवरी – मार्च एवं अगस्त – सितंबर चक्र',
            examWindow: 'मई – जून एवं नवंबर – दिसंबर चक्र',
            activeMonths: [2, 3, 5, 6, 8, 9, 11, 12],
            reminderMonth: 2,
            qualification: 'वर्ग-3: 12वीं + D.El.Ed | वर्ग-2: स्नातक + B.Ed/D.El.Ed | वर्ग-1: PG + B.Ed',
            ageLimit: '21–40 वर्ष (अतिथि शिक्षक एवं आरक्षित वर्ग को विशेष छूट)',
            docs: 'ESB प्रोफाइल, B.Ed/D.El.Ed अंकसूची, अतिथि शिक्षक अनुभव प्रमाण पत्र (यदि लागू हो), रोजगार पंजीयन।',
            portalUrl: 'https://esb.mp.gov.in/',
            portalLabel: 'MP ESB Portal',
            tools: [
                { label: 'Age Check', href: 'exam-tools.html#age', icon: 'fa-calculator' },
                { label: 'PDF Merge/200KB', href: 'pdf-tools.html', icon: 'fa-file-zipper' },
                { label: 'Checklist', href: 'document-checklist.html', icon: 'fa-clipboard-check' }
            ]
        },
        {
            id: 'mptaas-scholarship',
            cat: 'scholarship',
            org: 'म.प्र. जनजातीय एवं पिछड़ा वर्ग कल्याण विभाग',
            title: 'MPTAAS पोस्ट-मैट्रिक छात्रवृत्ति (SC / ST / OBC — Fresh & Renewal)',
            formWindow: 'जुलाई – दिसंबर (अक्सर जनवरी–फरवरी तक तिथि विस्तार)',
            examWindow: 'KYC व कॉलेज वेरिफिकेशन के बाद सीधे DBT खाते में भुगतान',
            activeMonths: [7, 8, 9, 10, 11, 12, 1, 2],
            reminderMonth: 8,
            qualification: 'म.प्र. मूल निवासी SC/ST/OBC छात्र (11वीं, 12वीं, कॉलेज, ITI, डिप्लोमा)',
            ageLimit: 'आयु सीमा नहीं (आय सीमा वर्गानुसार नियमानुसार)',
            docs: 'MPTAAS प्रोफाइल, समग्र e-KYC, डिजिटल आय व जाति प्रमाण पत्र, एडमिशन रसीद, बैंक NPCI-DBT लिंक।',
            portalUrl: 'https://www.tribal.mp.gov.in/MPTAAS',
            portalLabel: 'MPTAAS Portal',
            tools: [
                { label: 'MPTAAS DBT Guide', href: 'blog-9.html', icon: 'fa-book-open' },
                { label: 'आय स्व-घोषणा पत्र', href: 'application-maker.html#income-declaration', icon: 'fa-file-signature' },
                { label: 'PDF 200KB', href: 'pdf-tools.html', icon: 'fa-file-zipper' }
            ]
        },
        {
            id: 'mp-gaon-ki-beti',
            cat: 'scholarship',
            org: 'म.प्र. उच्च शिक्षा विभाग (MP Scholarship 2.0)',
            title: 'गाँव की बेटी योजना एवं प्रतिभा किरण छात्रवृत्ति (MP)',
            formWindow: 'अगस्त – दिसंबर (कॉलेज प्रवेश सत्र अनुसार)',
            examWindow: 'कॉलेज सत्यापन के बाद ₹5,000 वार्षिक सहायता (DBT)',
            activeMonths: [8, 9, 10, 11, 12, 1],
            reminderMonth: 9,
            qualification: '12वीं प्रथम श्रेणी (60%+) से उत्तीर्ण म.प्र. की छात्राएं (कॉलेज में नियमित प्रवेश)',
            ageLimit: 'कॉलेज स्नातक पाठ्यक्रम में नियमित अध्ययनरत छात्राएं',
            docs: '12वीं मार्कशीट, गाँव की बेटी / BPL प्रमाण पत्र, समग्र आईडी, मूल निवासी, आधार-DBT बैंक खाता।',
            portalUrl: 'https://scholarshipportal.mp.nic.in/',
            portalLabel: 'MP Scholarship 2.0',
            tools: [
                { label: 'समग्र e-KYC Guide', href: 'blog-8.html', icon: 'fa-book-open' },
                { label: 'Bank KYC Letter', href: 'application-maker.html#bank-kyc', icon: 'fa-file-signature' },
                { label: 'Checklist', href: 'document-checklist.html', icon: 'fa-clipboard-check' }
            ]
        },
        {
            id: 'nsp-scholarship',
            cat: 'scholarship',
            org: 'भारत सरकार — National Scholarship Portal (NSP)',
            title: 'NSP केंद्रीय छात्रवृत्ति (Central Sector, NMMS, AICTE, Minority)',
            formWindow: 'जुलाई – नवंबर (OTR एवं Fresh/Renewal आवेदन)',
            examWindow: 'संस्थान व जिला स्तर सत्यापन के बाद PFMS से सीधे खाते में राशि',
            activeMonths: [7, 8, 9, 10, 11],
            reminderMonth: 8,
            qualification: 'कक्षा 9वीं से पोस्ट-ग्रेजुएशन व तकनीकी पाठ्यक्रम (योजनानुसार मेरिट/आय पात्रता)',
            ageLimit: 'योजना के अनुसार नियमित छात्र/छात्रा',
            docs: 'NSP OTR + Face Auth e-KYC, पिछले वर्ष की मार्कशीट, आय व बोनाफाइड प्रमाण पत्र, आधार सीडेड खाता।',
            portalUrl: 'https://scholarships.gov.in/',
            portalLabel: 'NSP Portal',
            tools: [
                { label: 'PDF 200KB', href: 'pdf-tools.html', icon: 'fa-file-zipper' },
                { label: 'आय स्व-घोषणा', href: 'application-maker.html#income-declaration', icon: 'fa-file-signature' },
                { label: 'Checklist', href: 'document-checklist.html', icon: 'fa-clipboard-check' }
            ]
        }
    ];

    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();

    const state = {
        cat: 'all',
        month: 0, // 0 = all months
        query: '',
        saved: []
    };

    // DOM Elements
    const elMonthGrid = document.getElementById('ec-month-grid');
    const elAllMonthsBtn = document.getElementById('ec-all-months-btn');
    const elThisMonthBtn = document.getElementById('ec-this-month-btn');
    const elCurMonthName = document.getElementById('ec-cur-month-name');
    const elCatBtns = document.querySelectorAll('.ec-cat-btn');
    const elSearch = document.getElementById('ec-search');
    const elGrid = document.getElementById('ec-grid');
    const elToast = document.getElementById('ec-toast');
    const elStatTotal = document.getElementById('stat-total');
    const elStatMonthActive = document.getElementById('stat-month-active');
    const elStatSaved = document.getElementById('stat-saved');
    const elSavedTabCount = document.getElementById('ec-saved-tab-count');

    function esc(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function loadSaved() {
        try {
            const raw = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]');
            if (Array.isArray(raw)) state.saved = raw.filter((id) => EXAMS.some((e) => e.id === id));
        } catch (_) {
            state.saved = [];
        }
    }

    function persistSaved() {
        try {
            localStorage.setItem(SAVED_KEY, JSON.stringify(state.saved));
        } catch (_) {}
    }

    function showToast(msg) {
        elToast.textContent = msg;
        clearTimeout(showToast._t);
        showToast._t = setTimeout(() => {
            elToast.textContent = '';
        }, 3800);
    }

    function updateStats() {
        const curActiveCount = EXAMS.filter((e) => e.activeMonths.includes(currentMonth)).length;
        elStatTotal.textContent = String(EXAMS.length);
        elStatMonthActive.textContent = String(curActiveCount);
        elStatSaved.textContent = String(state.saved.length);
        elSavedTabCount.textContent = String(state.saved.length);
    }

    function renderMonthStrip() {
        const curObj = MONTHS.find((m) => m.num === currentMonth) || MONTHS[0];
        elCurMonthName.textContent = curObj.hi;

        elMonthGrid.innerHTML = MONTHS.map((m) => {
            const count = EXAMS.filter((e) => e.activeMonths.includes(m.num)).length;
            const isCur = m.num === currentMonth ? ' is-current' : '';
            const isAct = state.month === m.num ? ' active' : '';
            return `
                <button type="button" class="ec-month-btn${isCur}${isAct}" data-month="${m.num}">
                    ${m.hi}
                    <small>${count} अपडेट</small>
                </button>
            `;
        }).join('');

        elAllMonthsBtn.classList.toggle('ec-btn-primary', state.month === 0);
        elThisMonthBtn.classList.toggle('ec-btn-primary', state.month === currentMonth);

        elMonthGrid.querySelectorAll('.ec-month-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                const m = Number(btn.getAttribute('data-month'));
                state.month = state.month === m ? 0 : m;
                renderMonthStrip();
                renderCards();
            });
        });
    }

    function downloadIcsReminder(exam) {
        const targetYear = exam.reminderMonth < currentMonth ? currentYear + 1 : currentYear;
        const mm = String(exam.reminderMonth).padStart(2, '0');
        const dtStart = `${targetYear}${mm}01`;
        const dtEnd = `${targetYear}${mm}02`;
        const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

        const desc = [
            `Organization: ${exam.org}`,
            `Expected Form Window: ${exam.formWindow}`,
            `Eligibility: ${exam.qualification}`,
            `Official Portal: ${exam.portalUrl}`,
            'Tools & Checklist: https://pavandigitalservice.github.io/exam-calendar.html'
        ].join('\\n');

        const ics = [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            'PRODID:-//Pavan Digital Service//Exam Calendar//HI',
            'BEGIN:VEVENT',
            `UID:${exam.id}-${targetYear}@pavandigitalservice.github.io`,
            `DTSTAMP:${stamp}`,
            `DTSTART;VALUE=DATE:${dtStart}`,
            `DTEND;VALUE=DATE:${dtEnd}`,
            `SUMMARY:${exam.title} — फॉर्म/परीक्षा रिमाइंडर`,
            `DESCRIPTION:${desc}`,
            `URL:${exam.portalUrl}`,
            'END:VEVENT',
            'END:VCALENDAR'
        ].join('\r\n');

        const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${exam.id}-reminder.ics`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        showToast(`"${exam.title}" का कैलेंडर रिमाइंडर (.ics) डाउनलोड हो गया!`);
    }

    function buildWhatsAppLink(exam) {
        const msg = [
            `📅 ${exam.title}`,
            `🏛️ ${exam.org}`,
            `• संभावित आवेदन माह: ${exam.formWindow}`,
            `• परीक्षा / भुगतान चक्र: ${exam.examWindow}`,
            `• शैक्षणिक योग्यता: ${exam.qualification}`,
            `• आयु सीमा: ${exam.ageLimit}`,
            `• ज़रूरी दस्तावेज़: ${exam.docs}`,
            `🔗 ऑफिशियल पोर्टल: ${exam.portalUrl}`,
            `🛠️ फ्री फॉर्म टूल्स व कैलेंडर: https://pavandigitalservice.github.io/exam-calendar.html`
        ].join('\n');
        return `https://wa.me/?text=${encodeURIComponent(msg)}`;
    }

    function renderCards() {
        const q = state.query.trim().toLowerCase();

        const filtered = EXAMS.filter((exam) => {
            if (state.cat === 'saved' && !state.saved.includes(exam.id)) return false;
            if (state.cat !== 'all' && state.cat !== 'saved' && exam.cat !== state.cat) return false;
            if (state.month > 0 && !exam.activeMonths.includes(state.month)) return false;
            if (q) {
                const hay = `${exam.title} ${exam.org} ${exam.qualification} ${exam.ageLimit} ${exam.docs} ${exam.formWindow}`.toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });

        if (!filtered.length) {
            elGrid.innerHTML = `
                <div class="ec-empty">
                    <p style="margin:0 0 12px 0; font-size:1rem; font-weight:600;">इस फ़िल्टर के लिए कोई परीक्षा या छात्रवृत्ति नहीं मिली।</p>
                    <button type="button" id="ec-reset-filters" class="ec-btn ec-btn-primary">सभी परीक्षाएं फिर से दिखाएं</button>
                </div>
            `;
            const resetBtn = document.getElementById('ec-reset-filters');
            if (resetBtn) {
                resetBtn.addEventListener('click', () => {
                    state.cat = 'all';
                    state.month = 0;
                    state.query = '';
                    elSearch.value = '';
                    elCatBtns.forEach((b) => b.classList.toggle('active', b.getAttribute('data-cat') === 'all'));
                    renderMonthStrip();
                    renderCards();
                });
            }
            return;
        }

        elGrid.innerHTML = filtered.map((exam) => {
            const isSaved = state.saved.includes(exam.id);
            const toolButtons = exam.tools.map((t) =>
                `<a href="${esc(t.href)}" class="ec-btn"><i class="fas ${esc(t.icon)}"></i> ${esc(t.label)}</a>`
            ).join('');

            return `
                <article class="ec-card">
                    <div>
                        <div class="ec-card-head">
                            <div>
                                <div class="ec-org">${esc(exam.org)}</div>
                                <h3>${esc(exam.title)}</h3>
                            </div>
                            <button type="button" class="ec-save-btn${isSaved ? ' saved' : ''}" data-save="${exam.id}" aria-label="टारगेट सेव करें" title="${isSaved ? 'टारगेट से हटाएं' : 'मेरा टारगेट सेव करें'}">
                                <i class="${isSaved ? 'fas' : 'far'} fa-bookmark"></i>
                            </button>
                        </div>

                        <table class="ec-meta-table" style="margin-top:10px;">
                            <tbody>
                                <tr>
                                    <th>आवेदन चक्र (Form):</th>
                                    <td class="ec-highlight-date">${esc(exam.formWindow)}</td>
                                </tr>
                                <tr>
                                    <th>परीक्षा / लाभ:</th>
                                    <td>${esc(exam.examWindow)}</td>
                                </tr>
                                <tr>
                                    <th>शैक्षणिक योग्यता:</th>
                                    <td>${esc(exam.qualification)}</td>
                                </tr>
                                <tr>
                                    <th>आयु सीमा:</th>
                                    <td>${esc(exam.ageLimit)}</td>
                                </tr>
                            </tbody>
                        </table>

                        <div class="ec-docs-note" style="margin-top:10px;">
                            <strong>ज़रूरी दस्तावेज़:</strong> ${esc(exam.docs)}
                        </div>
                    </div>

                    <div class="ec-card-links">
                        <a href="${esc(exam.portalUrl)}" target="_blank" rel="noopener noreferrer" class="ec-btn ec-btn-primary">
                            <i class="fas fa-arrow-up-right-from-square"></i> ${esc(exam.portalLabel)}
                        </a>
                        ${toolButtons}
                        <button type="button" class="ec-btn" data-ics="${exam.id}">
                            <i class="fas fa-bell"></i> Reminder (.ics)
                        </button>
                        <a href="${buildWhatsAppLink(exam)}" target="_blank" rel="noopener noreferrer" class="ec-btn" title="WhatsApp पर शेयर करें">
                            <i class="fab fa-whatsapp" style="color:#15803d;"></i> Share
                        </a>
                    </div>
                </article>
            `;
        }).join('');

        elGrid.querySelectorAll('[data-save]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-save');
                const idx = state.saved.indexOf(id);
                if (idx >= 0) {
                    state.saved.splice(idx, 1);
                    showToast('टारगेट सूची से हटाया गया।');
                } else {
                    state.saved.push(id);
                    showToast('मेरा टारगेट सूची में सेव किया गया!');
                }
                persistSaved();
                updateStats();
                renderCards();
            });
        });

        elGrid.querySelectorAll('[data-ics]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const exam = EXAMS.find((e) => e.id === btn.getAttribute('data-ics'));
                if (exam) downloadIcsReminder(exam);
            });
        });
    }

    // Event Listeners
    elAllMonthsBtn.addEventListener('click', () => {
        state.month = 0;
        renderMonthStrip();
        renderCards();
    });

    elThisMonthBtn.addEventListener('click', () => {
        state.month = currentMonth;
        renderMonthStrip();
        renderCards();
    });

    elCatBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            elCatBtns.forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            state.cat = btn.getAttribute('data-cat');
            renderCards();
        });
    });

    elSearch.addEventListener('input', () => {
        state.query = elSearch.value;
        renderCards();
    });

    // Optional hash category support e.g. #scholarship, #mpesb, #cpct
    const hashCat = (window.location.hash || '').replace('#', '').trim();
    if (['ssc', 'mppsc', 'mpesb', 'cpct', 'scholarship', 'saved'].includes(hashCat)) {
        state.cat = hashCat;
        elCatBtns.forEach((b) => b.classList.toggle('active', b.getAttribute('data-cat') === hashCat));
    }

    loadSaved();
    updateStats();
    renderMonthStrip();
    renderCards();
})();
