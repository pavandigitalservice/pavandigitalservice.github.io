/* ============================================================================
   Pavan Digital Service - Hindi / English Application & Affidavit Maker
   100% Client-Side | 10 Print-Ready Templates | Hindi & English | Word Export
   ============================================================================ */

(function () {
    'use strict';

    const STORAGE_KEY = 'pds_application_maker_v1';

    const ENCLOSURE_LABELS = {
        aadhaar: { hi: 'आधार कार्ड की स्व-प्रमाणित छायाप्रति', en: 'Self-attested copy of Aadhaar Card' },
        samagra: { hi: 'समग्र आईडी (Samagra ID) की छायाप्रति', en: 'Copy of Samagra ID / Family ID' },
        passbook: { hi: 'बैंक पासबुक के प्रथम पृष्ठ की छायाप्रति', en: 'Copy of Bank Passbook front page' },
        pan: { hi: 'पैन कार्ड (PAN Card) की छायाप्रति', en: 'Copy of PAN Card' },
        marksheet: { hi: 'अंकसूची (Marksheet) / छात्र पहचान पत्र की प्रति', en: 'Copy of Marksheet / Student ID Card' },
        bill: { hi: 'नवीनतम बिजली बिल की छायाप्रति', en: 'Copy of latest Electricity Bill' }
    };

    const TEMPLATES = [
        {
            id: 'bank-kyc',
            cat: 'bank',
            icon: 'fa-building-columns',
            titleHi: 'बैंक KYC / आधार-DBT लिंक',
            subHi: 'Re-KYC, मोबाइल व NPCI लिंक',
            titleEn: 'Bank KYC / Aadhaar-DBT Link',
            subEn: 'Re-KYC, Mobile & NPCI Seeding',
            defaultBorder: false,
            defaultEnclosures: ['aadhaar', 'passbook', 'pan'],
            fields: [
                { id: 'bankName', label: 'बैंक का नाम (Bank Name)', placeholder: 'उदा. भारतीय स्टेट बैंक (SBI)', full: false },
                { id: 'branchName', label: 'शाखा का नाम (Branch)', placeholder: 'उदा. मुख्य शाखा, भोपाल', full: false },
                { id: 'accountNo', label: 'बैंक खाता संख्या (Account No.)', placeholder: 'उदा. 3456XXXXXXXX', full: false },
                {
                    id: 'kycService',
                    label: 'आवेदन का उद्देश्य (Service)',
                    type: 'select',
                    options: [
                        { v: 'kyc_dbt', hi: 'खाते की e-KYC अपडेट एवं आधार-DBT (NPCI) लिंक', en: 'e-KYC Update & Aadhaar-DBT (NPCI) Seeding' },
                        { v: 'kyc_only', hi: 'बैंक खाते की पूर्ण KYC (Re-KYC) अपडेट', en: 'Bank Account Re-KYC Update' },
                        { v: 'mobile_link', hi: 'खाते में नया मोबाइल नंबर लिंक / अपडेट', en: 'New Mobile Number Registration / Update' },
                        { v: 'dormant', hi: 'बंद / निष्क्रिय (Inoperative) खाते को पुनः चालू करना', en: 'Reactivation of Inoperative / Dormant Account' }
                    ]
                }
            ]
        },
        {
            id: 'income-declaration',
            cat: 'affidavit',
            icon: 'fa-indian-rupee-sign',
            titleHi: 'आय स्व-घोषणा पत्र (Income)',
            subHi: 'लोक सेवा / छात्रवृत्ति हेतु मान्य',
            titleEn: 'Income Self-Declaration',
            subEn: 'For e-District / Scholarship',
            defaultBorder: true,
            defaultEnclosures: ['aadhaar', 'samagra'],
            fields: [
                { id: 'age', label: 'आयु (वर्षों में / Age)', placeholder: 'उदा. 42', full: false },
                { id: 'occupation', label: 'व्यवसाय (Occupation)', placeholder: 'उदा. कृषि / मजदूरी / निजी कार्य', full: false },
                { id: 'annualIncome', label: 'कुल वार्षिक आय (₹ में)', placeholder: 'उदा. 60,000', full: false },
                { id: 'purpose', label: 'प्रमाण पत्र का उद्देश्य (Purpose)', placeholder: 'उदा. छात्रवृत्ति / लोक सेवा केंद्र आवेदन', full: false }
            ]
        },
        {
            id: 'domicile-declaration',
            cat: 'affidavit',
            icon: 'fa-house-user',
            titleHi: 'मूल निवासी स्व-घोषणा पत्र',
            subHi: 'Domicile Self-Declaration Form',
            titleEn: 'Domicile Self-Declaration',
            subEn: 'Permanent Residence Affidavit',
            defaultBorder: true,
            defaultEnclosures: ['aadhaar', 'samagra'],
            fields: [
                { id: 'age', label: 'आयु (वर्षों में / Age)', placeholder: 'उदा. 24', full: false },
                { id: 'stateName', label: 'राज्य का नाम (State)', placeholder: 'उदा. मध्य प्रदेश', full: false },
                { id: 'residingYears', label: 'निवास की अवधि (वर्षों में)', placeholder: 'उदा. जन्म से / 15 वर्षों से', full: false },
                { id: 'purpose', label: 'उपयोग का उद्देश्य (Purpose)', placeholder: 'उदा. मूल निवासी प्रमाण पत्र आवेदन हेतु', full: false }
            ]
        },
        {
            id: 'school-tc',
            cat: 'school',
            icon: 'fa-graduation-cap',
            titleHi: 'स्कूल / कॉलेज TC आवेदन',
            subHi: 'स्थानांतरण व चरित्र प्रमाण पत्र',
            titleEn: 'School / College TC Letter',
            subEn: 'Transfer & Character Certificate',
            defaultBorder: false,
            defaultEnclosures: ['aadhaar', 'marksheet'],
            fields: [
                { id: 'schoolName', label: 'स्कूल / कॉलेज का नाम', placeholder: 'उदा. शासकीय उच्चतर माध्यमिक विद्यालय, भोपाल', full: true },
                { id: 'className', label: 'कक्षा व सत्र (Class & Session)', placeholder: 'उदा. कक्षा 12वीं (सत्र 2025-26)', full: false },
                { id: 'rollNo', label: 'रोल नंबर / स्कॉलर नं.', placeholder: 'उदा. 26104582', full: false },
                { id: 'tcReason', label: 'TC लेने का कारण', placeholder: 'उदा. उच्च शिक्षा हेतु कॉलेज में प्रवेश लेने के लिए', full: true }
            ]
        },
        {
            id: 'leave-app',
            cat: 'school',
            icon: 'fa-calendar-days',
            titleHi: 'अवकाश हेतु प्रार्थना पत्र',
            subHi: 'बीमारी या आवश्यक कार्य के लिए',
            titleEn: 'Leave Application',
            subEn: 'Sick / Urgent Work Leave',
            defaultBorder: false,
            defaultEnclosures: [],
            fields: [
                { id: 'schoolName', label: 'विद्यालय / कार्यालय का नाम', placeholder: 'उदा. शासकीय उत्कृष्ट विद्यालय, इंदौर', full: true },
                { id: 'className', label: 'कक्षा / पदनाम (Class / Role)', placeholder: 'उदा. कक्षा 10वीं (वर्ग अ)', full: false },
                { id: 'leaveDays', label: 'अवकाश के दिन (Days)', placeholder: 'उदा. 3 दिन', full: false },
                { id: 'leaveFrom', label: 'अवकाश कब से (From)', placeholder: 'उदा. 15/12/2026', full: false },
                { id: 'leaveTo', label: 'अवकाश कब तक (To)', placeholder: 'उदा. 17/12/2026', full: false },
                { id: 'leaveReason', label: 'अवकाश का कारण', placeholder: 'उदा. अचानक बुखार आ जाने / घर में आवश्यक कार्य होने के कारण', full: true }
            ]
        },
        {
            id: 'electricity-bill',
            cat: 'bank',
            icon: 'fa-bolt',
            titleHi: 'बिजली बिल सुधार / मीटर आवेदन',
            subHi: 'अधिक बिल या खराब मीटर शिकायत',
            titleEn: 'Electricity Bill Correction',
            subEn: 'Excess Bill / Faulty Meter',
            defaultBorder: false,
            defaultEnclosures: ['aadhaar', 'bill'],
            fields: [
                { id: 'discomName', label: 'विद्युत वितरण कंपनी / जोन', placeholder: 'उदा. म.प्र. मध्य क्षेत्र विद्युत वितरण कंपनी, जोन-2', full: true },
                { id: 'ivrsNo', label: 'उपभोक्ता / IVRS नंबर', placeholder: 'उदा. N2345678901', full: false },
                {
                    id: 'billIssue',
                    label: 'शिकायत का प्रकार',
                    type: 'select',
                    options: [
                        { v: 'excess_bill', hi: 'अत्यधिक / गलत बिजली बिल सुधारने हेतु', en: 'Correction of Excess / Wrong Electricity Bill' },
                        { v: 'faulty_meter', hi: 'खराब / बंद बिजली मीटर बदलवाने हेतु', en: 'Replacement of Faulty / Burnt Electric Meter' },
                        { v: 'name_change', hi: 'बिजली बिल में नाम सुधार / ट्रांसफर हेतु', en: 'Name Correction / Transfer in Electricity Bill' }
                    ]
                },
                { id: 'billDetail', label: 'बिल माह व राशि / विवरण', placeholder: 'उदा. माह नवम्बर 2026 का बिल सामान्य से अधिक ₹4,850 आया है', full: true }
            ]
        },
        {
            id: 'general-affidavit',
            cat: 'affidavit',
            icon: 'fa-stamp',
            titleHi: 'दस्तावेज़ / नाम सुधार स्व-घोषणा',
            subHi: 'समान व्यक्ति / दस्तावेज़ सत्यता',
            titleEn: 'General Self-Declaration',
            subEn: 'Document / Name Verification',
            defaultBorder: true,
            defaultEnclosures: ['aadhaar', 'marksheet'],
            fields: [
                { id: 'age', label: 'आयु (वर्षों में / Age)', placeholder: 'उदा. 22', full: false },
                { id: 'docTopic', label: 'घोषणा का विषय', placeholder: 'उदा. दस्तावेज़ों में नाम की वर्तनी / सत्यता घोषणा', full: false },
                { id: 'declarationText', label: 'मुख्य घोषणा विवरण', placeholder: 'उदा. मेरे आधार कार्ड एवं 10वीं की अंकसूची में अंकित नाम दोनों एक ही व्यक्ति (स्वयं मेरे) हैं तथा प्रस्तुत सभी दस्तावेज़ पूर्णतः सत्य हैं।', full: true }
            ]
        },
        {
            id: 'bank-service',
            cat: 'bank',
            icon: 'fa-credit-card',
            titleHi: 'बैंक ATM / पासबुक / खाता बंद',
            subHi: 'बैंक सेवा हेतु सामान्य आवेदन',
            titleEn: 'Bank ATM / Passbook / Closure',
            subEn: 'General Bank Service Request',
            defaultBorder: false,
            defaultEnclosures: ['aadhaar', 'passbook'],
            fields: [
                { id: 'bankName', label: 'बैंक का नाम (Bank Name)', placeholder: 'उदा. पंजाब नेशनल बैंक (PNB)', full: false },
                { id: 'branchName', label: 'शाखा का नाम (Branch)', placeholder: 'उदा. न्यू मार्केट शाखा', full: false },
                { id: 'accountNo', label: 'बैंक खाता संख्या (Account No.)', placeholder: 'उदा. 1098XXXXXXXX', full: false },
                {
                    id: 'bankAction',
                    label: 'आवश्यक सेवा चुनें',
                    type: 'select',
                    options: [
                        { v: 'new_atm', hi: 'नया ATM / डेबिट कार्ड जारी करने हेतु', en: 'Issuance of New ATM / Debit Card' },
                        { v: 'new_passbook', hi: 'नई बैंक पासबुक जारी करने हेतु', en: 'Issuance of Duplicate / New Passbook' },
                        { v: 'close_account', hi: 'बचत बैंक खाता बंद करवाने हेतु', en: 'Permanent Closure of Savings Bank Account' }
                    ]
                }
            ]
        },
        {
            id: 'fee-concession',
            cat: 'school',
            icon: 'fa-hand-holding-heart',
            titleHi: 'शुल्क मुक्ति / छात्रवृत्ति आवेदन',
            subHi: 'फीस माफ़ी व स्कॉलरशिप सत्यापन',
            titleEn: 'Fee Concession / Scholarship',
            subEn: 'Tuition Fee Waiver Request',
            defaultBorder: false,
            defaultEnclosures: ['aadhaar', 'marksheet', 'samagra'],
            fields: [
                { id: 'schoolName', label: 'विद्यालय / महाविद्यालय का नाम', placeholder: 'उदा. शासकीय महाविद्यालय, जबलपुर', full: true },
                { id: 'className', label: 'कक्षा / कोर्स (Class / Course)', placeholder: 'उदा. बी.ए. द्वितीय वर्ष', full: false },
                { id: 'annualIncome', label: 'परिवार की वार्षिक आय (₹)', placeholder: 'उदा. 55,000', full: false }
            ]
        },
        {
            id: 'lost-report',
            cat: 'govt',
            icon: 'fa-shield-halved',
            titleHi: 'गुमशुदगी रिपोर्ट (थाना आवेदन)',
            subHi: 'मोबाइल, मार्कशीट या दस्तावेज़ गुम',
            titleEn: 'Lost Document / Mobile Report',
            subEn: 'Police Station Application',
            defaultBorder: false,
            defaultEnclosures: ['aadhaar'],
            fields: [
                { id: 'policeStation', label: 'थाना का नाम व जिला', placeholder: 'उदा. थाना कोतवाली, जिला सागर (म.प्र.)', full: true },
                { id: 'lostItem', label: 'गुम हुई वस्तु / दस्तावेज़ का विवरण', placeholder: 'उदा. 10वीं की मूल अंकसूची (रोल नं. 123456) एवं पैन कार्ड', full: true },
                { id: 'lostWhenWhere', label: 'गुम होने की तारीख व स्थान', placeholder: 'उदा. 12/12/2026 को बस स्टैंड से मुख्य बाज़ार जाते समय', full: true }
            ]
        }
    ];

    const state = {
        lang: 'hi',
        cat: 'all',
        templateId: 'bank-kyc',
        fontSize: '14.5',
        border: false,
        directEdit: false,
        enclosures: ['aadhaar', 'passbook', 'pan'],
        values: {
            name: '',
            father: '',
            address: '',
            mobile: '',
            date: new Date().toISOString().slice(0, 10)
        }
    };

    // DOM Elements
    const elLangHi = document.getElementById('lang-hi-btn');
    const elLangEn = document.getElementById('lang-en-btn');
    const elTplGrid = document.getElementById('am-template-grid');
    const elCatBtns = document.querySelectorAll('.am-cat-btn');
    const elDynamicFields = document.getElementById('am-dynamic-fields');
    const elSheet = document.getElementById('am-a4-sheet');
    const elFontSize = document.getElementById('am-font-size');
    const elBorderToggle = document.getElementById('am-border-toggle');
    const elEditToggle = document.getElementById('am-edit-toggle');
    const elSyncBtn = document.getElementById('am-sync-btn');
    const elClearBtn = document.getElementById('am-clear-btn');
    const elPrintBtn = document.getElementById('am-print-btn');
    const elCopyBtn = document.getElementById('am-copy-btn');
    const elWordBtn = document.getElementById('am-word-btn');
    const elWaBtn = document.getElementById('am-wa-btn');
    const elStatus = document.getElementById('am-status');
    const elEnclosuresGrid = document.getElementById('am-enclosures-grid');

    const baseInputIds = ['name', 'father', 'address', 'mobile', 'date'];

    function esc(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function val(key, fallbackHi, fallbackEn) {
        const raw = (state.values[key] || '').trim();
        if (raw) return esc(raw);
        return esc(state.lang === 'hi' ? fallbackHi : fallbackEn);
    }

    function formatDisplayDate(iso) {
        if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
            const d = new Date();
            const dd = String(d.getDate()).padStart(2, '0');
            const mm = String(d.getMonth() + 1).padStart(2, '0');
            return `${dd}/${mm}/${d.getFullYear()}`;
        }
        const [y, m, d] = iso.split('-');
        return `${d}/${m}/${y}`;
    }

    function getTemplate() {
        return TEMPLATES.find((t) => t.id === state.templateId) || TEMPLATES[0];
    }

    function saveDraft() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify({
                name: state.values.name || '',
                father: state.values.father || '',
                address: state.values.address || '',
                mobile: state.values.mobile || ''
            }));
        } catch (_) {
            // Ignore private mode storage errors
        }
    }

    function loadDraft() {
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
            if (saved && typeof saved === 'object') {
                ['name', 'father', 'address', 'mobile'].forEach((k) => {
                    if (typeof saved[k] === 'string') state.values[k] = saved[k];
                });
            }
        } catch (_) {
            // Ignore corrupt storage
        }
    }

    function showStatus(msg) {
        elStatus.textContent = msg;
        clearTimeout(showStatus._t);
        showStatus._t = setTimeout(() => {
            elStatus.textContent = '';
        }, 4000);
    }

    function renderTemplateCards() {
        const list = state.cat === 'all' ? TEMPLATES : TEMPLATES.filter((t) => t.cat === state.cat);
        elTplGrid.innerHTML = list.map((tpl) => {
            const title = state.lang === 'hi' ? tpl.titleHi : tpl.titleEn;
            const sub = state.lang === 'hi' ? tpl.subHi : tpl.subEn;
            const active = tpl.id === state.templateId ? ' active' : '';
            return `
                <button type="button" class="am-tpl-btn${active}" data-tpl="${tpl.id}">
                    <span class="am-tpl-ico"><i class="fas ${tpl.icon}"></i></span>
                    <span class="am-tpl-meta">
                        <strong>${esc(title)}</strong>
                        <span>${esc(sub)}</span>
                    </span>
                </button>
            `;
        }).join('');

        elTplGrid.querySelectorAll('.am-tpl-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                selectTemplate(btn.getAttribute('data-tpl'));
            });
        });
    }

    function renderDynamicFields() {
        const tpl = getTemplate();
        const heading = state.lang === 'hi'
            ? `विशिष्ट विवरण (${tpl.titleHi})`
            : `Specific Details (${tpl.titleEn})`;

        const fieldsHtml = tpl.fields.map((f) => {
            const currentVal = state.values[f.id] || (f.type === 'select' ? f.options[0].v : '');
            if (f.type === 'select' && !state.values[f.id]) {
                state.values[f.id] = f.options[0].v;
            }
            const fullClass = f.full || f.type === 'select' ? ' full' : '';
            if (f.type === 'select') {
                const opts = f.options.map((o) => {
                    const label = state.lang === 'hi' ? o.hi : o.en;
                    const sel = currentVal === o.v ? ' selected' : '';
                    return `<option value="${esc(o.v)}"${sel}>${esc(label)}</option>`;
                }).join('');
                return `
                    <div class="am-field${fullClass}">
                        <label for="dyn-${f.id}">${esc(f.label)}</label>
                        <select id="dyn-${f.id}" data-key="${f.id}">${opts}</select>
                    </div>
                `;
            }
            return `
                <div class="am-field${fullClass}">
                    <label for="dyn-${f.id}">${esc(f.label)}</label>
                    <input type="text" id="dyn-${f.id}" data-key="${f.id}" value="${esc(currentVal)}" placeholder="${esc(f.placeholder || '')}">
                </div>
            `;
        }).join('');

        elDynamicFields.innerHTML = `
            <div class="am-section-title">${esc(heading)}</div>
            <div class="am-form-grid">${fieldsHtml}</div>
        `;

        elDynamicFields.querySelectorAll('input, select').forEach((input) => {
            const key = input.getAttribute('data-key');
            const handler = () => {
                state.values[key] = input.value;
                if (!state.directEdit) renderPreview();
            };
            input.addEventListener('input', handler);
            input.addEventListener('change', handler);
        });
    }

    function syncEnclosuresUI() {
        elEnclosuresGrid.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
            cb.checked = state.enclosures.includes(cb.value);
        });
    }

    function renderEnclosuresHtml() {
        if (!state.enclosures.length) return '';
        const isHi = state.lang === 'hi';
        const title = isHi ? 'संलग्नक (Enclosures):' : 'Enclosures:';
        const items = state.enclosures
            .filter((k) => ENCLOSURE_LABELS[k])
            .map((k, idx) => `${idx + 1}. ${esc(ENCLOSURE_LABELS[k][state.lang])}`)
            .join('<br>');
        return `<div class="am-doc-enclosures"><strong>${title}</strong><br>${items}</div>`;
    }

    function buildDocumentHtml() {
        const isHi = state.lang === 'hi';
        const dateStr = formatDisplayDate(state.values.date);
        const name = val('name', '[आवेदक का नाम]', '[Applicant Name]');
        const father = val('father', '[पिता / पति का नाम]', '[Father / Husband Name]');
        const address = val('address', '[पूरा पता - ग्राम/शहर, तहसील, जिला]', '[Full Residential Address]');
        const mobile = val('mobile', '[मोबाइल नंबर]', '[Mobile Number]');
        const enclosuresHtml = renderEnclosuresHtml();

        const signBlockLetter = isHi
            ? `
                <div class="am-doc-sign-grid">
                    <div class="am-doc-sign-box">
                        <div><strong>दिनांक:</strong> ${dateStr}</div>
                    </div>
                    <div class="am-doc-sign-box right">
                        <div>भवदीय / प्रार्थी,</div>
                        <div class="am-sign-line">${name}</div>
                        <div>पिता/पति: ${father}</div>
                        <div>पता: ${address}</div>
                        <div>मोबाइल: ${mobile}</div>
                    </div>
                </div>
            `
            : `
                <div class="am-doc-sign-grid">
                    <div class="am-doc-sign-box">
                        <div><strong>Date:</strong> ${dateStr}</div>
                    </div>
                    <div class="am-doc-sign-box right">
                        <div>Yours faithfully,</div>
                        <div class="am-sign-line">${name}</div>
                        <div>S/o / W/o: ${father}</div>
                        <div>Address: ${address}</div>
                        <div>Mobile: ${mobile}</div>
                    </div>
                </div>
            `;

        switch (state.templateId) {
            case 'bank-kyc': {
                const bank = val('bankName', 'भारतीय स्टेट बैंक', 'State Bank of India');
                const branch = val('branchName', '[शाखा का नाम]', '[Branch Name]');
                const acc = val('accountNo', '[खाता संख्या]', '[Account Number]');
                const svc = state.values.kycService || 'kyc_dbt';
                const mapHi = {
                    kyc_dbt: {
                        sub: 'बैंक खाते की e-KYC अपडेट करने एवं आधार-DBT (NPCI) लिंक करने के संबंध में।',
                        body: `सविनय निवेदन है कि मैं <strong>${name}</strong>, आपकी शाखा <strong>${branch}</strong> का खाताधारक हूँ, जिसकी बचत खाता संख्या <strong>${acc}</strong> है। सरकारी योजना / छात्रवृत्ति की राशि प्राप्त करने हेतु मुझे अपने बैंक खाते की पूर्ण e-KYC अपडेट करानी है तथा खाते में आधार कार्ड (NPCI / DBT मैपिंग) लिंक करवाना है।`
                    },
                    kyc_only: {
                        sub: 'बैंक खाते की पूर्ण KYC (Re-KYC) अपडेट करने के संबंध में।',
                        body: `सविनय निवेदन है कि मैं <strong>${name}</strong>, आपकी शाखा <strong>${branch}</strong> का खाताधारक हूँ, जिसकी खाता संख्या <strong>${acc}</strong> है। खाते का सुचारु संचालन बनाए रखने के लिए मैं अपने पहचान व पते के प्रमाण पत्रों के साथ Re-KYC अपडेट कराना चाहता/चाहती हूँ।`
                    },
                    mobile_link: {
                        sub: 'बैंक खाते में नया मोबाइल नंबर लिंक / अपडेट करने के संबंध में।',
                        body: `सविनय निवेदन है कि मेरा बचत खाता आपकी शाखा <strong>${branch}</strong> में संचालित है, जिसकी खाता संख्या <strong>${acc}</strong> है। लेन-देन के SMS अलर्ट व UPI/ऑनलाइन बैंकिंग सुविधा हेतु कृपया मेरे खाते में मेरा वर्तमान मोबाइल नंबर <strong>${mobile}</strong> पंजीकृत/अपडेट करने की कृपा करें।`
                    },
                    dormant: {
                        sub: 'निष्क्रिय (Inoperative / Dormant) बैंक खाते को पुनः चालू करने के संबंध में।',
                        body: `सविनय निवेदन है कि आपकी शाखा <strong>${branch}</strong> में मेरा बचत खाता संख्या <strong>${acc}</strong> है। विगत कुछ समय से लेन-देन न हो पाने के कारण मेरा खाता निष्क्रिय (Inoperative) हो गया है। मैं अपने KYC दस्तावेज़ संलग्न कर रहा/रही हूँ; कृपया मेरे खाते को पुनः सक्रिय (Activate) करने की कृपा करें।`
                    }
                };
                const mapEn = {
                    kyc_dbt: {
                        sub: 'Request for Bank Account e-KYC Update and Aadhaar-DBT (NPCI) Seeding.',
                        body: `I respectfully submit that I, <strong>${name}</strong>, hold a savings account (Account No. <strong>${acc}</strong>) at your <strong>${branch}</strong> branch. To receive government scholarship / welfare benefits seamlessly, I kindly request you to update my account KYC and link my Aadhaar with NPCI / DBT mapping.`
                    },
                    kyc_only: {
                        sub: 'Request for Bank Account Re-KYC Update.',
                        body: `I respectfully submit that I, <strong>${name}</strong>, hold a savings account (Account No. <strong>${acc}</strong>) at your <strong>${branch}</strong> branch. I am enclosing my latest identity and address proof documents and request you to kindly update my account KYC details.`
                    },
                    mobile_link: {
                        sub: 'Request for Registration / Update of Mobile Number in Bank Account.',
                        body: `I respectfully submit that I hold a savings account (Account No. <strong>${acc}</strong>) at your <strong>${branch}</strong> branch. Kindly register/update my current mobile number <strong>${mobile}</strong> in my account for SMS alerts and digital banking services.`
                    },
                    dormant: {
                        sub: 'Request for Reactivation of Inoperative / Dormant Savings Account.',
                        body: `I respectfully submit that my savings account (Account No. <strong>${acc}</strong>) at your <strong>${branch}</strong> branch has become inoperative due to lack of transactions. I am submitting my fresh KYC documents and request you to kindly reactivate my account.`
                    }
                };
                const d = isHi ? mapHi[svc] : mapEn[svc];
                return isHi
                    ? `
                        <div class="am-doc-date-row">दिनांक: ${dateStr}</div>
                        <p>सेवा में,<br>श्रीमान शाखा प्रबंधक महोदय,<br><strong>${bank}</strong>,<br>शाखा - ${branch}</p>
                        <p class="am-doc-subject">विषय: ${d.sub}</p>
                        <p>महोदय,</p>
                        <p class="am-doc-indent">${d.body}</p>
                        <p class="am-doc-indent">अतः श्रीमान जी से विनम्र निवेदन है कि मेरे खाते संख्या <strong>${acc}</strong> में उपरोक्त प्रक्रिया शीघ्र पूर्ण करने की कृपा करें। इसके लिए मैं सदैव आभारी रहूँगा/रहूँगी।</p>
                        ${enclosuresHtml}
                        ${signBlockLetter}
                    `
                    : `
                        <div class="am-doc-date-row">Date: ${dateStr}</div>
                        <p>To,<br>The Branch Manager,<br><strong>${bank}</strong>,<br>${branch}</p>
                        <p class="am-doc-subject">Subject: ${d.sub}</p>
                        <p>Respected Sir/Madam,</p>
                        <p class="am-doc-indent">${d.body}</p>
                        <p class="am-doc-indent">I therefore request you to kindly process my request for Account No. <strong>${acc}</strong> at the earliest. I shall be highly grateful to you for this assistance.</p>
                        ${enclosuresHtml}
                        ${signBlockLetter}
                    `;
            }

            case 'income-declaration': {
                const age = val('age', '[आयु]', '[Age]');
                const occ = val('occupation', 'कृषि / निजी कार्य', 'Agriculture / Private Work');
                const inc = val('annualIncome', '[वार्षिक आय]', '[Annual Income]');
                const purpose = val('purpose', 'आय प्रमाण पत्र / छात्रवृत्ति आवेदन', 'Income Certificate / Scholarship');
                return isHi
                    ? `
                        <div class="am-doc-header">
                            <h3>आय संबंधी स्व-प्रमाणित घोषणा पत्र</h3>
                            <small>(Self-Declaration Form for Income Certificate)</small>
                        </div>
                        <p class="am-doc-indent">मैं <strong>${name}</strong>, पिता/पति श्री <strong>${father}</strong>, आयु लगभग <strong>${age} वर्ष</strong>, निवासी <strong>${address}</strong>, मोबाइल नं. <strong>${mobile}</strong>, एतद्द्वारा सत्यनिष्ठा से यह स्व-घोषणा करता/करती हूँ कि:</p>
                        <ol class="am-doc-list">
                            <li>यह कि मैं उपरोक्त पते का/की स्थायी निवासी हूँ एवं मेरा मुख्य व्यवसाय <strong>${occ}</strong> है।</li>
                            <li>यह कि मेरे एवं मेरे संपूर्ण परिवार की समस्त स्रोतों से कुल वार्षिक आय लगभग <strong>₹ ${inc}/-</strong> है।</li>
                            <li>यह कि मैं आयकर दाता (Income Tax Payer) की श्रेणी में नहीं आता/आती हूँ।</li>
                            <li>यह कि यह स्व-घोषणा पत्र मेरे द्वारा <strong>${purpose}</strong> हेतु प्रस्तुत किया जा रहा है।</li>
                            <li>यह कि यदि भविष्य में उपरोक्त जानकारी असत्य या भ्रामक पाई जाती है, तो इसके लिए मैं स्वयं पूर्णतः उत्तरदायी रहूँगा/रहूँगी एवं नियमानुसार वैधानिक कार्यवाही का भागी बनूँगा/बनूँगी।</li>
                        </ol>
                        <div class="am-doc-verify">
                            <strong>सत्यापन (Verification):</strong><br>
                            मैं यह सत्यापित करता/करती हूँ कि ऊपर अंकित कंडिका 1 से 5 तक के सभी कथन मेरे सर्वोत्तम ज्ञान एवं विश्वास के अनुसार पूर्णतः सत्य हैं और इसमें कोई तथ्य छिपाया नहीं गया है।
                        </div>
                        ${enclosuresHtml}
                        <div class="am-doc-sign-grid">
                            <div class="am-doc-sign-box">
                                <div><strong>स्थान:</strong> ${address}</div>
                                <div><strong>दिनांक:</strong> ${dateStr}</div>
                            </div>
                            <div class="am-doc-sign-box right">
                                <div class="am-sign-line">हस्ताक्षर घोषणाकर्ता</div>
                                <div>नाम: ${name}</div>
                                <div>मोबाइल: ${mobile}</div>
                            </div>
                        </div>
                    `
                    : `
                        <div class="am-doc-header">
                            <h3>INCOME SELF-DECLARATION FORM</h3>
                            <small>(Self-Attested Declaration for Official / e-District Use)</small>
                        </div>
                        <p class="am-doc-indent">I, <strong>${name}</strong>, S/o / W/o <strong>${father}</strong>, aged about <strong>${age} years</strong>, resident of <strong>${address}</strong> (Mobile: <strong>${mobile}</strong>), do hereby solemnly declare and affirm as under:</p>
                        <ol class="am-doc-list">
                            <li>That I am a permanent resident of the above-mentioned address and my primary occupation is <strong>${occ}</strong>.</li>
                            <li>That the total annual income of my family from all sources is approximately <strong>Rs. ${inc}/-</strong>.</li>
                            <li>That neither I nor my family falls under the Income Tax payee category.</li>
                            <li>That this self-declaration is being submitted for the purpose of <strong>${purpose}</strong>.</li>
                            <li>That if any information stated above is found to be false or incorrect at any stage, I shall be solely responsible and liable for legal action as per rules.</li>
                        </ol>
                        <div class="am-doc-verify">
                            <strong>Verification:</strong><br>
                            I hereby verify that the contents of paragraphs 1 to 5 above are true and correct to the best of my knowledge and belief, and nothing material has been concealed therein.
                        </div>
                        ${enclosuresHtml}
                        <div class="am-doc-sign-grid">
                            <div class="am-doc-sign-box">
                                <div><strong>Place:</strong> ${address}</div>
                                <div><strong>Date:</strong> ${dateStr}</div>
                            </div>
                            <div class="am-doc-sign-box right">
                                <div class="am-sign-line">Signature of Declarant</div>
                                <div>Name: ${name}</div>
                                <div>Mobile: ${mobile}</div>
                            </div>
                        </div>
                    `;
            }

            case 'domicile-declaration': {
                const age = val('age', '[आयु]', '[Age]');
                const st = val('stateName', 'मध्य प्रदेश', 'Madhya Pradesh');
                const yrs = val('residingYears', 'जन्म से / 15 वर्षों से अधिक', 'by birth / more than 15 years');
                const purpose = val('purpose', 'मूल निवासी प्रमाण पत्र आवेदन', 'Domicile Certificate application');
                return isHi
                    ? `
                        <div class="am-doc-header">
                            <h3>स्थानीय / मूल निवासी स्व-प्रमाणित घोषणा पत्र</h3>
                            <small>(Self-Declaration Form for Domicile / Residence Certificate)</small>
                        </div>
                        <p class="am-doc-indent">मैं <strong>${name}</strong>, पिता/पति श्री <strong>${father}</strong>, आयु <strong>${age} वर्ष</strong>, निवासी <strong>${address}</strong>, एतद्द्वारा पूर्ण सत्यनिष्ठा के साथ घोषित करता/करती हूँ कि:</p>
                        <ol class="am-doc-list">
                            <li>यह कि मैं <strong>${st}</strong> राज्य का/की वास्तविक एवं स्थायी निवासी हूँ तथा उपरोक्त पते पर <strong>${yrs}</strong> से निवासरत हूँ।</li>
                            <li>यह कि मेरा एवं मेरे परिवार का निवास स्थान पूर्णतः वास्तविक है तथा मैंने किसी अन्य राज्य का मूल निवासी प्रमाण पत्र धारण नहीं किया है।</li>
                            <li>यह कि यह स्व-घोषणा पत्र <strong>${purpose}</strong> हेतु प्रस्तुत किया जा रहा है।</li>
                            <li>यह कि मेरे द्वारा दी गई उपरोक्त जानकारी असत्य पाए जाने पर मेरा प्रमाण पत्र निरस्त किया जा सकेगा एवं मेरे विरुद्ध वैधानिक कार्यवाही की जा सकेगी।</li>
                        </ol>
                        <div class="am-doc-verify">
                            <strong>सत्यापन (Verification):</strong><br>
                            मैं सत्यापित करता/करती हूँ कि ऊपर दी गई समस्त जानकारी मेरे व्यक्तिगत ज्ञान के अनुसार पूर्णतः सत्य व सही है।
                        </div>
                        ${enclosuresHtml}
                        <div class="am-doc-sign-grid">
                            <div class="am-doc-sign-box">
                                <div><strong>स्थान:</strong> ${address}</div>
                                <div><strong>दिनांक:</strong> ${dateStr}</div>
                            </div>
                            <div class="am-doc-sign-box right">
                                <div class="am-sign-line">हस्ताक्षर घोषणाकर्ता</div>
                                <div>नाम: ${name}</div>
                                <div>मोबाइल: ${mobile}</div>
                            </div>
                        </div>
                    `
                    : `
                        <div class="am-doc-header">
                            <h3>DOMICILE / RESIDENCE SELF-DECLARATION</h3>
                            <small>(Self-Attested Declaration for Local Resident Certificate)</small>
                        </div>
                        <p class="am-doc-indent">I, <strong>${name}</strong>, S/o / W/o <strong>${father}</strong>, aged <strong>${age} years</strong>, residing at <strong>${address}</strong>, do hereby solemnly declare and state as follows:</p>
                        <ol class="am-doc-list">
                            <li>That I am a bonafide permanent resident of the State of <strong>${st}</strong> and have been residing at the above address for <strong>${yrs}</strong>.</li>
                            <li>That I do not hold a domicile certificate of any other state.</li>
                            <li>That this self-declaration is submitted for the purpose of <strong>${purpose}</strong>.</li>
                            <li>That if the above declaration is found false at any time, my certificate shall be liable for cancellation along with applicable legal proceedings.</li>
                        </ol>
                        <div class="am-doc-verify">
                            <strong>Verification:</strong><br>
                            I verify that all the statements made above are true and correct to the best of my knowledge and belief.
                        </div>
                        ${enclosuresHtml}
                        <div class="am-doc-sign-grid">
                            <div class="am-doc-sign-box">
                                <div><strong>Place:</strong> ${address}</div>
                                <div><strong>Date:</strong> ${dateStr}</div>
                            </div>
                            <div class="am-doc-sign-box right">
                                <div class="am-sign-line">Signature of Declarant</div>
                                <div>Name: ${name}</div>
                                <div>Mobile: ${mobile}</div>
                            </div>
                        </div>
                    `;
            }

            case 'school-tc': {
                const school = val('schoolName', '[विद्यालय / महाविद्यालय का नाम]', '[School / College Name]');
                const cls = val('className', '[कक्षा व सत्र]', '[Class & Session]');
                const roll = val('rollNo', '[रोल नंबर]', '[Roll Number]');
                const reason = val('tcReason', 'आगे की उच्च शिक्षा हेतु दूसरे संस्थान में प्रवेश लेने के लिए', 'taking admission in another institution for higher studies');
                return isHi
                    ? `
                        <div class="am-doc-date-row">दिनांक: ${dateStr}</div>
                        <p>सेवा में,<br>श्रीमान प्राचार्य / प्रधानाध्यापक महोदय,<br><strong>${school}</strong></p>
                        <p class="am-doc-subject">विषय: स्थानांतरण प्रमाण पत्र (TC) एवं चरित्र प्रमाण पत्र प्रदान करने के संबंध में।</p>
                        <p>महोदय,</p>
                        <p class="am-doc-indent">सविनय निवेदन है कि मैं <strong>${name}</strong> (पिता श्री <strong>${father}</strong>) आपके विद्यालय/महाविद्यालय का/की नियमित छात्र/छात्रा रहा/रही हूँ। मैंने आपके संस्थान से <strong>${cls}</strong> (रोल नंबर: <strong>${roll}</strong>) सफलतापूर्वक उत्तीर्ण कर ली है।</p>
                        <p class="am-doc-indent">अब मुझे <strong>${reason}</strong> स्थानांतरण प्रमाण पत्र (Transfer Certificate) एवं चरित्र प्रमाण पत्र (Character Certificate) की अत्यंत आवश्यकता है। विद्यालय का कोई भी शुल्क या पुस्तकालय की पुस्तक मेरे पास बकाया नहीं है।</p>
                        <p class="am-doc-indent">अतः श्रीमान जी से विनम्र निवेदन है कि कृपया मुझे मेरा स्थानांतरण प्रमाण पत्र (TC) एवं चरित्र प्रमाण पत्र शीघ्र प्रदान करने की कृपा करें।</p>
                        ${enclosuresHtml}
                        <div class="am-doc-sign-grid">
                            <div class="am-doc-sign-box">
                                <div><strong>दिनांक:</strong> ${dateStr}</div>
                            </div>
                            <div class="am-doc-sign-box right">
                                <div>आपका आज्ञाकारी छात्र / छात्रा,</div>
                                <div class="am-sign-line">${name}</div>
                                <div>कक्षा: ${cls} | रोल नं.: ${roll}</div>
                                <div>पिता: ${father}</div>
                                <div>मोबाइल: ${mobile}</div>
                            </div>
                        </div>
                    `
                    : `
                        <div class="am-doc-date-row">Date: ${dateStr}</div>
                        <p>To,<br>The Principal,<br><strong>${school}</strong></p>
                        <p class="am-doc-subject">Subject: Application for Transfer Certificate (TC) and Character Certificate.</p>
                        <p>Respected Sir/Madam,</p>
                        <p class="am-doc-indent">With due respect, I state that I, <strong>${name}</strong> (S/o / D/o <strong>${father}</strong>), was a regular student of your institution in <strong>${cls}</strong> (Roll No.: <strong>${roll}</strong>).</p>
                        <p class="am-doc-indent">I urgently require my Transfer Certificate (TC) and Character Certificate for <strong>${reason}</strong>. I have cleared all school/college fees and library dues.</p>
                        <p class="am-doc-indent">Kindly issue my Transfer Certificate and Character Certificate at your earliest convenience. I shall remain deeply obliged to you.</p>
                        ${enclosuresHtml}
                        <div class="am-doc-sign-grid">
                            <div class="am-doc-sign-box">
                                <div><strong>Date:</strong> ${dateStr}</div>
                            </div>
                            <div class="am-doc-sign-box right">
                                <div>Yours obediently,</div>
                                <div class="am-sign-line">${name}</div>
                                <div>Class: ${cls} | Roll No.: ${roll}</div>
                                <div>Father's Name: ${father}</div>
                                <div>Mobile: ${mobile}</div>
                            </div>
                        </div>
                    `;
            }

            case 'leave-app': {
                const school = val('schoolName', '[विद्यालय / कार्यालय का नाम]', '[School / Office Name]');
                const cls = val('className', '[कक्षा / पदनाम]', '[Class / Designation]');
                const days = val('leaveDays', '2 दिन', '2 days');
                const fromD = val('leaveFrom', dateStr, dateStr);
                const toD = val('leaveTo', '[अंतिम दिनांक]', '[End Date]');
                const reason = val('leaveReason', 'अचानक अस्वस्थ (बुखार) हो जाने के कारण', 'sudden illness (fever)');
                return isHi
                    ? `
                        <div class="am-doc-date-row">दिनांक: ${dateStr}</div>
                        <p>सेवा में,<br>श्रीमान प्राचार्य / अधिकारी महोदय,<br><strong>${school}</strong></p>
                        <p class="am-doc-subject">विषय: ${days} के अवकाश हेतु प्रार्थना पत्र।</p>
                        <p>महोदय,</p>
                        <p class="am-doc-indent">सविनय निवेदन है कि मैं <strong>${name}</strong> (${cls}) हूँ। <strong>${reason}</strong> मैं दिनांक <strong>${fromD}</strong> से <strong>${toD}</strong> तक (कुल <strong>${days}</strong>) उपस्थित होने में असमर्थ हूँ।</p>
                        <p class="am-doc-indent">अतः आपसे विनम्र निवेदन है कि मुझे उपरोक्त अवधि का अवकाश प्रदान करने की कृपा करें। आपकी अति कृपा होगी।</p>
                        ${enclosuresHtml}
                        <div class="am-doc-sign-grid">
                            <div class="am-doc-sign-box">
                                <div><strong>दिनांक:</strong> ${dateStr}</div>
                            </div>
                            <div class="am-doc-sign-box right">
                                <div>आपका आज्ञाकारी / प्रार्थी,</div>
                                <div class="am-sign-line">${name}</div>
                                <div>कक्षा / पद: ${cls}</div>
                                <div>पिता: ${father} | मो.: ${mobile}</div>
                            </div>
                        </div>
                    `
                    : `
                        <div class="am-doc-date-row">Date: ${dateStr}</div>
                        <p>To,<br>The Principal / Head of Department,<br><strong>${school}</strong></p>
                        <p class="am-doc-subject">Subject: Application for Leave of ${days}.</p>
                        <p>Respected Sir/Madam,</p>
                        <p class="am-doc-indent">Respectfully, I wish to inform you that I, <strong>${name}</strong> (${cls}), am unable to attend from <strong>${fromD}</strong> to <strong>${toD}</strong> (total <strong>${days}</strong>) due to <strong>${reason}</strong>.</p>
                        <p class="am-doc-indent">I kindly request you to grant me leave for the above-mentioned period. I shall be highly thankful to you.</p>
                        ${enclosuresHtml}
                        <div class="am-doc-sign-grid">
                            <div class="am-doc-sign-box">
                                <div><strong>Date:</strong> ${dateStr}</div>
                            </div>
                            <div class="am-doc-sign-box right">
                                <div>Yours obediently / sincerely,</div>
                                <div class="am-sign-line">${name}</div>
                                <div>Class / Role: ${cls}</div>
                                <div>Mobile: ${mobile}</div>
                            </div>
                        </div>
                    `;
            }

            case 'electricity-bill': {
                const discom = val('discomName', 'मध्य प्रदेश विद्युत वितरण कंपनी लिमिटेड', 'Electricity Distribution Company');
                const ivrs = val('ivrsNo', '[उपभोक्ता / IVRS नंबर]', '[Consumer / IVRS No.]');
                const detail = val('billDetail', 'वर्तमान माह का बिजली बिल वास्तविक खपत से काफी अधिक आया है।', 'the current electricity bill is excessively higher than actual usage.');
                const issue = state.values.billIssue || 'excess_bill';
                const subHi = {
                    excess_bill: 'अत्यधिक / गलत बिजली बिल सुधारने के संबंध में।',
                    faulty_meter: 'खराब बिजली मीटर की जांच कर नया मीटर लगवाने के संबंध में।',
                    name_change: 'बिजली बिल में उपभोक्ता नाम सुधार / परिवर्तन के संबंध में।'
                }[issue];
                const subEn = {
                    excess_bill: 'Application for Correction of Excess / Wrong Electricity Bill.',
                    faulty_meter: 'Application for Inspection and Replacement of Faulty Electric Meter.',
                    name_change: 'Application for Name Correction / Transfer in Electricity Connection.'
                }[issue];
                return isHi
                    ? `
                        <div class="am-doc-date-row">दिनांक: ${dateStr}</div>
                        <p>सेवा में,<br>श्रीमान सहायक अभियंता / जोन अधिकारी महोदय,<br><strong>${discom}</strong></p>
                        <p class="am-doc-subject">विषय: ${subHi}</p>
                        <p>महोदय,</p>
                        <p class="am-doc-indent">सविनय निवेदन है कि मैं <strong>${name}</strong> (पिता/पति श्री <strong>${father}</strong>), निवासी <strong>${address}</strong>, आपके विद्युत वितरण क्षेत्र का नियमित उपभोक्ता हूँ। मेरा उपभोक्ता / IVRS क्रमांक <strong>${ivrs}</strong> है।</p>
                        <p class="am-doc-indent">मेरी समस्या का विवरण इस प्रकार है: <strong>${detail}</strong>। मैं नियमित रूप से अपने बिजली बिल का भुगतान करता/करती रहा/रही हूँ।</p>
                        <p class="am-doc-indent">अतः श्रीमान जी से विनम्र अनुरोध है कि कृपया मेरे कनेक्शन क्रमांक <strong>${ivrs}</strong> की जांच कर शीघ्र उचित सुधार / निराकरण करने की कृपा करें।</p>
                        ${enclosuresHtml}
                        ${signBlockLetter}
                    `
                    : `
                        <div class="am-doc-date-row">Date: ${dateStr}</div>
                        <p>To,<br>The Assistant Engineer / Zone Officer,<br><strong>${discom}</strong></p>
                        <p class="am-doc-subject">Subject: ${subEn}</p>
                        <p>Respected Sir/Madam,</p>
                        <p class="am-doc-indent">I respectfully submit that I, <strong>${name}</strong> (S/o / W/o <strong>${father}</strong>), resident of <strong>${address}</strong>, am a regular electricity consumer with Consumer / IVRS No. <strong>${ivrs}</strong>.</p>
                        <p class="am-doc-indent">Details of my complaint: <strong>${detail}</strong>. I have always paid my electricity bills regularly on time.</p>
                        <p class="am-doc-indent">Therefore, I kindly request you to inspect connection no. <strong>${ivrs}</strong> and resolve the issue at the earliest.</p>
                        ${enclosuresHtml}
                        ${signBlockLetter}
                    `;
            }

            case 'general-affidavit': {
                const age = val('age', '[आयु]', '[Age]');
                const topic = val('docTopic', 'दस्तावेज़ एवं नाम सत्यता स्व-घोषणा', 'Document & Name Verification');
                const bodyText = val('declarationText', 'मेरे द्वारा प्रस्तुत सभी दस्तावेज़ पूर्णतः सत्य व वास्तविक हैं तथा दस्तावेज़ों में अंकित नाम एक ही व्यक्ति (स्वयं मेरे) के हैं।', 'all documents submitted by me are true and genuine, and the name variations refer to one and the same person (myself).');
                return isHi
                    ? `
                        <div class="am-doc-header">
                            <h3>स्व-प्रमाणित घोषणा पत्र (Self-Declaration)</h3>
                            <small>विषय: ${topic}</small>
                        </div>
                        <p class="am-doc-indent">मैं <strong>${name}</strong>, पिता/पति श्री <strong>${father}</strong>, आयु <strong>${age} वर्ष</strong>, निवासी <strong>${address}</strong>, मोबाइल नं. <strong>${mobile}</strong>, एतद्द्वारा सत्यनिष्ठा से यह घोषणा करता/करती हूँ कि:</p>
                        <p class="am-doc-indent">${bodyText}</p>
                        <p class="am-doc-indent">यह कि उपरोक्त घोषणा मेरे द्वारा पूर्ण होशोहवास एवं बिना किसी दबाव के की गई है। यदि इसमें कोई तथ्य असत्य पाया जाता है, तो इसके समस्त विधिक परिणामों के लिए मैं स्वयं उत्तरदायी रहूँगा/रहूँगी।</p>
                        <div class="am-doc-verify">
                            <strong>सत्यापन (Verification):</strong><br>
                            मैं सत्यापित करता/करती हूँ कि ऊपर वर्णित समस्त विवरण मेरे ज्ञान एवं विश्वास के अनुसार पूर्णतः सत्य हैं।
                        </div>
                        ${enclosuresHtml}
                        <div class="am-doc-sign-grid">
                            <div class="am-doc-sign-box">
                                <div><strong>स्थान:</strong> ${address}</div>
                                <div><strong>दिनांक:</strong> ${dateStr}</div>
                            </div>
                            <div class="am-doc-sign-box right">
                                <div class="am-sign-line">हस्ताक्षर घोषणाकर्ता</div>
                                <div>नाम: ${name}</div>
                                <div>मोबाइल: ${mobile}</div>
                            </div>
                        </div>
                    `
                    : `
                        <div class="am-doc-header">
                            <h3>SELF-DECLARATION AFFIDAVIT</h3>
                            <small>Subject: ${topic}</small>
                        </div>
                        <p class="am-doc-indent">I, <strong>${name}</strong>, S/o / W/o <strong>${father}</strong>, aged <strong>${age} years</strong>, residing at <strong>${address}</strong> (Mobile: <strong>${mobile}</strong>), do hereby solemnly declare and affirm as follows:</p>
                        <p class="am-doc-indent">${bodyText}</p>
                        <p class="am-doc-indent">I make this declaration voluntarily and understand that if any part of this declaration is found to be false, I shall be solely liable for legal consequences.</p>
                        <div class="am-doc-verify">
                            <strong>Verification:</strong><br>
                            I verify that the contents of this self-declaration are true and correct to the best of my knowledge and belief.
                        </div>
                        ${enclosuresHtml}
                        <div class="am-doc-sign-grid">
                            <div class="am-doc-sign-box">
                                <div><strong>Place:</strong> ${address}</div>
                                <div><strong>Date:</strong> ${dateStr}</div>
                            </div>
                            <div class="am-doc-sign-box right">
                                <div class="am-sign-line">Signature of Declarant</div>
                                <div>Name: ${name}</div>
                                <div>Mobile: ${mobile}</div>
                            </div>
                        </div>
                    `;
            }

            case 'bank-service': {
                const bank = val('bankName', '[बैंक का नाम]', '[Bank Name]');
                const branch = val('branchName', '[शाखा का नाम]', '[Branch Name]');
                const acc = val('accountNo', '[खाता संख्या]', '[Account Number]');
                const act = state.values.bankAction || 'new_atm';
                const copyHi = {
                    new_atm: {
                        sub: 'नया ATM / डेबिट कार्ड जारी करने के संबंध में।',
                        body: `मेरा बचत खाता आपकी शाखा में संचालित है (खाता संख्या: <strong>${acc}</strong>)। दैनिक बैंकिंग एवं नकद आहरण की सुविधा हेतु मुझे एक नए ATM / डेबिट कार्ड की आवश्यकता है। कृपया मेरे खाते से जुड़ा नया ATM कार्ड जारी करने की कृपा करें।`
                    },
                    new_passbook: {
                        sub: 'नई बैंक पासबुक जारी करने के संबंध में।',
                        body: `मेरा बचत खाता आपकी शाखा में संचालित है (खाता संख्या: <strong>${acc}</strong>)। मेरी पुरानी पासबुक भर जाने / गुम हो जाने के कारण मुझे नई पासबुक की आवश्यकता है। कृपया मुझे अद्यतन (Updated) नई पासबुक जारी करने की कृपा करें।`
                    },
                    close_account: {
                        sub: 'बचत बैंक खाता बंद करने के संबंध में।',
                        body: `मेरा बचत खाता आपकी शाखा में संचालित है (खाता संख्या: <strong>${acc}</strong>)। निजी कारणों से मैं इस खाते को आगे संचालित करने में असमर्थ हूँ। कृपया मेरे खाते को स्थायी रूप से बंद कर शेष राशि मुझे नकद / अंतरण द्वारा प्रदान करने की कृपा करें।`
                    }
                }[act];
                const copyEn = {
                    new_atm: {
                        sub: 'Request for Issuance of New ATM / Debit Card.',
                        body: `I hold a savings account (Account No.: <strong>${acc}</strong>) at your branch. For convenient banking and cash withdrawal, I kindly request you to issue a new ATM / Debit Card linked to my account.`
                    },
                    new_passbook: {
                        sub: 'Request for Issuance of New Bank Passbook.',
                        body: `I hold a savings account (Account No.: <strong>${acc}</strong>) at your branch. As my previous passbook is completely filled / misplaced, I kindly request you to issue a new updated passbook.`
                    },
                    close_account: {
                        sub: 'Request for Permanent Closure of Savings Bank Account.',
                        body: `I hold a savings account (Account No.: <strong>${acc}</strong>) at your branch. Due to personal reasons, I am unable to continue operating this account. Kindly close my account permanently and disburse the remaining balance.`
                    }
                }[act];
                const c = isHi ? copyHi : copyEn;
                return isHi
                    ? `
                        <div class="am-doc-date-row">दिनांक: ${dateStr}</div>
                        <p>सेवा में,<br>श्रीमान शाखा प्रबंधक महोदय,<br><strong>${bank}</strong>,<br>शाखा - ${branch}</p>
                        <p class="am-doc-subject">विषय: ${c.sub}</p>
                        <p>महोदय,</p>
                        <p class="am-doc-indent">सविनय निवेदन है कि मैं <strong>${name}</strong>, ${c.body}</p>
                        <p class="am-doc-indent">इसके लिए मैं आपका सदैव आभारी रहूँगा/रहूँगी।</p>
                        ${enclosuresHtml}
                        ${signBlockLetter}
                    `
                    : `
                        <div class="am-doc-date-row">Date: ${dateStr}</div>
                        <p>To,<br>The Branch Manager,<br><strong>${bank}</strong>,<br>${branch}</p>
                        <p class="am-doc-subject">Subject: ${c.sub}</p>
                        <p>Respected Sir/Madam,</p>
                        <p class="am-doc-indent">With due respect, I, <strong>${name}</strong>, state that ${c.body}</p>
                        <p class="am-doc-indent">I shall be highly grateful for your prompt assistance.</p>
                        ${enclosuresHtml}
                        ${signBlockLetter}
                    `;
            }

            case 'fee-concession': {
                const school = val('schoolName', '[विद्यालय / महाविद्यालय का नाम]', '[School / College Name]');
                const cls = val('className', '[कक्षा / कोर्स]', '[Class / Course]');
                const inc = val('annualIncome', '[वार्षिक आय]', '[Annual Income]');
                return isHi
                    ? `
                        <div class="am-doc-date-row">दिनांक: ${dateStr}</div>
                        <p>सेवा में,<br>श्रीमान प्राचार्य महोदय,<br><strong>${school}</strong></p>
                        <p class="am-doc-subject">विषय: शुल्क मुक्ति (फीस माफ़ी) / छात्रवृत्ति सहायता हेतु प्रार्थना पत्र।</p>
                        <p>महोदय,</p>
                        <p class="am-doc-indent">सविनय निवेदन है कि मैं <strong>${name}</strong> (पिता श्री <strong>${father}</strong>) आपके संस्थान की कक्षा <strong>${cls}</strong> का/की नियमित व अध्ययनशील छात्र/छात्रा हूँ।</p>
                        <p class="am-doc-indent">मेरे परिवार की आर्थिक स्थिति अत्यंत कमजोर है एवं हमारे परिवार की कुल वार्षिक आय लगभग <strong>₹ ${inc}/-</strong> है। इस कारण मेरे पिताजी पूरा शैक्षणिक शुल्क जमा करने में असमर्थ हैं। मैं अपनी पढ़ाई निरंतर जारी रखना चाहता/चाहती हूँ।</p>
                        <p class="am-doc-indent">अतः आपसे विनम्र निवेदन है कि कृपया मुझे पूर्ण शुल्क मुक्ति (Fee Concession) / छात्रवृत्ति सहायता प्रदान करने की कृपा करें। मैं आपका सदैव आभारी रहूँगा/रहूँगी।</p>
                        ${enclosuresHtml}
                        <div class="am-doc-sign-grid">
                            <div class="am-doc-sign-box">
                                <div><strong>दिनांक:</strong> ${dateStr}</div>
                            </div>
                            <div class="am-doc-sign-box right">
                                <div>आपका आज्ञाकारी छात्र / छात्रा,</div>
                                <div class="am-sign-line">${name}</div>
                                <div>कक्षा: ${cls}</div>
                                <div>पिता: ${father} | मो.: ${mobile}</div>
                            </div>
                        </div>
                    `
                    : `
                        <div class="am-doc-date-row">Date: ${dateStr}</div>
                        <p>To,<br>The Principal,<br><strong>${school}</strong></p>
                        <p class="am-doc-subject">Subject: Application for Full Fee Concession / Scholarship Assistance.</p>
                        <p>Respected Sir/Madam,</p>
                        <p class="am-doc-indent">Respectfully, I state that I, <strong>${name}</strong> (S/o / D/o <strong>${father}</strong>), am a regular and sincere student of <strong>${cls}</strong> in your institution.</p>
                        <p class="am-doc-indent">My family's financial condition is weak, with a total annual income of approximately <strong>Rs. ${inc}/-</strong>, making it difficult to pay the full tuition fees. I am keen to continue my education with dedication.</p>
                        <p class="am-doc-indent">I humbly request you to kindly grant me full fee concession / scholarship support. I shall remain deeply grateful to you.</p>
                        ${enclosuresHtml}
                        <div class="am-doc-sign-grid">
                            <div class="am-doc-sign-box">
                                <div><strong>Date:</strong> ${dateStr}</div>
                            </div>
                            <div class="am-doc-sign-box right">
                                <div>Yours obediently,</div>
                                <div class="am-sign-line">${name}</div>
                                <div>Class: ${cls}</div>
                                <div>Mobile: ${mobile}</div>
                            </div>
                        </div>
                    `;
            }

            case 'lost-report': {
                const ps = val('policeStation', '[थाना का नाम व जिला]', '[Police Station & District]');
                const item = val('lostItem', '[गुम हुई वस्तु / दस्तावेज़ का विवरण]', '[Lost Document / Mobile Details]');
                const whenWhere = val('lostWhenWhere', '[दिनांक व स्थान]', '[Date & Place of Loss]');
                return isHi
                    ? `
                        <div class="am-doc-date-row">दिनांक: ${dateStr}</div>
                        <p>सेवा में,<br>श्रीमान थाना प्रभारी महोदय,<br><strong>${ps}</strong></p>
                        <p class="am-doc-subject">विषय: दस्तावेज़ / वस्तु गुम हो जाने की सूचना (गुमशुदगी रिपोर्ट) दर्ज करने के संबंध में।</p>
                        <p>महोदय,</p>
                        <p class="am-doc-indent">सविनय निवेदन है कि मैं <strong>${name}</strong> (पिता/पति श्री <strong>${father}</strong>), निवासी <strong>${address}</strong>, यह सूचित करना चाहता/चाहती हूँ कि मेरा <strong>${item}</strong> दिनांक/स्थान <strong>${whenWhere}</strong> कहीं गिरकर गुम हो गया है।</p>
                        <p class="am-doc-indent">मेरे द्वारा काफी तलाश करने के उपरांत भी वह नहीं मिल सका। भविष्य में किसी भी दुरुपयोग से बचने एवं डुप्लीकेट दस्तावेज़ बनवाने हेतु मुझे गुमशुदगी की पावती (Lost Report Receipt) की आवश्यकता है।</p>
                        <p class="am-doc-indent">अतः आपसे विनम्र अनुरोध है कि कृपया मेरी गुमशुदगी की रिपोर्ट दर्ज कर उसकी एक प्रति प्रदान करने की कृपा करें।</p>
                        ${enclosuresHtml}
                        ${signBlockLetter}
                    `
                    : `
                        <div class="am-doc-date-row">Date: ${dateStr}</div>
                        <p>To,<br>The Station House Officer (SHO),<br><strong>${ps}</strong></p>
                        <p class="am-doc-subject">Subject: Application for Lodging Lost Document / Article Report.</p>
                        <p>Respected Sir/Madam,</p>
                        <p class="am-doc-indent">I respectfully submit that I, <strong>${name}</strong> (S/o / W/o <strong>${father}</strong>), resident of <strong>${address}</strong>, lost my <strong>${item}</strong> at/around <strong>${whenWhere}</strong>.</p>
                        <p class="am-doc-indent">Despite my best efforts to search for it, the item could not be found. To prevent any misuse and to apply for a duplicate copy, I urgently need an official Lost Report acknowledgement.</p>
                        <p class="am-doc-indent">Kindly register my lost report and provide me with an acknowledgement copy at the earliest.</p>
                        ${enclosuresHtml}
                        ${signBlockLetter}
                    `;
            }

            default:
                return '';
        }
    }

    function updateWhatsAppHref() {
        const plain = (elSheet.innerText || '').trim();
        const header = 'Pavan Digital Service (pavandigitalservice.github.io/application-maker.html)\n\n';
        const text = encodeURIComponent(header + plain);
        elWaBtn.href = `https://wa.me/?text=${text}`;
    }

    function renderPreview() {
        elSheet.style.fontSize = `${state.fontSize}px`;
        elSheet.classList.toggle('with-border', state.border);
        elSheet.innerHTML = buildDocumentHtml();
        updateWhatsAppHref();
    }

    function selectTemplate(tplId) {
        const tpl = TEMPLATES.find((t) => t.id === tplId) || TEMPLATES[0];
        state.templateId = tpl.id;
        state.border = Boolean(tpl.defaultBorder);
        state.enclosures = [...tpl.defaultEnclosures];
        elBorderToggle.checked = state.border;

        if (state.directEdit) {
            state.directEdit = false;
            elEditToggle.checked = false;
            elSheet.contentEditable = 'false';
            elSheet.classList.remove('is-editing');
            elSyncBtn.style.display = 'none';
        }

        renderTemplateCards();
        renderDynamicFields();
        syncEnclosuresUI();
        renderPreview();
    }

    function downloadWordDoc() {
        const tpl = getTemplate();
        const safeName = `${tpl.id}-${state.lang}.doc`;
        const borderCss = state.border ? 'border: 2px solid #111827; padding: 24px;' : '';
        const htmlDoc = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="utf-8">
<title>${esc(state.lang === 'hi' ? tpl.titleHi : tpl.titleEn)}</title>
<style>
  body { font-family: 'Noto Sans Devanagari', 'Mangal', 'Times New Roman', serif; font-size: ${state.fontSize}px; line-height: 1.8; color: #111827; }
  .sheet { ${borderCss} }
  .am-doc-header { text-align: center; border-bottom: 2px solid #111827; padding-bottom: 8px; margin-bottom: 16px; }
  .am-doc-date-row { text-align: right; font-weight: bold; margin-bottom: 12px; }
  .am-doc-subject { font-weight: bold; text-decoration: underline; margin: 12px 0; }
  .am-doc-indent { text-indent: 32px; text-align: justify; }
  .am-doc-sign-grid { margin-top: 32px; }
  .am-doc-sign-box.right { text-align: right; margin-top: 24px; }
  .am-sign-line { font-weight: bold; margin-top: 28px; }
</style>
</head>
<body><div class="sheet">${elSheet.innerHTML}</div></body>
</html>`;

        const blob = new Blob(['\ufeff', htmlDoc], { type: 'application/msword;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = safeName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        showStatus(state.lang === 'hi'
            ? `Word फाइल (${safeName}) डाउनलोड हो गई!`
            : `Word document (${safeName}) downloaded!`);
    }

    // Event Listeners
    elLangHi.addEventListener('click', () => {
        state.lang = 'hi';
        elLangHi.classList.add('active');
        elLangEn.classList.remove('active');
        renderTemplateCards();
        renderDynamicFields();
        if (!state.directEdit) renderPreview();
    });

    elLangEn.addEventListener('click', () => {
        state.lang = 'en';
        elLangEn.classList.add('active');
        elLangHi.classList.remove('active');
        renderTemplateCards();
        renderDynamicFields();
        if (!state.directEdit) renderPreview();
    });

    elCatBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            elCatBtns.forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            state.cat = btn.getAttribute('data-cat');
            renderTemplateCards();
        });
    });

    baseInputIds.forEach((key) => {
        const el = document.getElementById(`f-${key}`);
        if (!el) return;
        const onUpdate = () => {
            state.values[key] = el.value;
            saveDraft();
            if (!state.directEdit) renderPreview();
        };
        el.addEventListener('input', onUpdate);
        el.addEventListener('change', onUpdate);
    });

    elEnclosuresGrid.addEventListener('change', () => {
        const selected = [];
        elEnclosuresGrid.querySelectorAll('input[type="checkbox"]:checked').forEach((cb) => {
            selected.push(cb.value);
        });
        state.enclosures = selected;
        if (!state.directEdit) renderPreview();
    });

    elFontSize.addEventListener('change', () => {
        state.fontSize = elFontSize.value;
        elSheet.style.fontSize = `${state.fontSize}px`;
    });

    elBorderToggle.addEventListener('change', () => {
        state.border = elBorderToggle.checked;
        elSheet.classList.toggle('with-border', state.border);
    });

    elEditToggle.addEventListener('change', () => {
        state.directEdit = elEditToggle.checked;
        elSheet.contentEditable = state.directEdit ? 'true' : 'false';
        elSheet.classList.toggle('is-editing', state.directEdit);
        elSyncBtn.style.display = state.directEdit ? 'inline-block' : 'none';
        if (state.directEdit) {
            elSheet.focus();
            showStatus(state.lang === 'hi'
                ? 'Direct Edit चालू है — आप सीधे A4 पेपर पर कुछ भी बदल सकते हैं।'
                : 'Direct Edit enabled — click anywhere on the A4 sheet to edit.');
        }
    });

    elSheet.addEventListener('input', () => {
        if (state.directEdit) updateWhatsAppHref();
    });

    elSyncBtn.addEventListener('click', () => {
        renderPreview();
        showStatus(state.lang === 'hi' ? 'टेम्पलेट पुनः लोड कर दिया गया।' : 'Template restored.');
    });

    elClearBtn.addEventListener('click', () => {
        ['name', 'father', 'address', 'mobile'].forEach((k) => {
            state.values[k] = '';
            const el = document.getElementById(`f-${k}`);
            if (el) el.value = '';
        });
        const tpl = getTemplate();
        tpl.fields.forEach((f) => {
            state.values[f.id] = f.type === 'select' ? f.options[0].v : '';
        });
        try {
            localStorage.removeItem(STORAGE_KEY);
        } catch (_) {}
        renderDynamicFields();
        renderPreview();
        showStatus(state.lang === 'hi' ? 'सभी विवरण साफ कर दिए गए।' : 'All fields cleared.');
    });

    elPrintBtn.addEventListener('click', () => {
        window.print();
    });

    elCopyBtn.addEventListener('click', async () => {
        const text = (elSheet.innerText || '').trim();
        try {
            await navigator.clipboard.writeText(text);
            showStatus(state.lang === 'hi' ? 'पूरा आवेदन पत्र कॉपी हो गया!' : 'Full application text copied!');
        } catch (_) {
            const ta = document.createElement('textarea');
            ta.value = text;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
            showStatus(state.lang === 'hi' ? 'पूरा आवेदन पत्र कॉपी हो गया!' : 'Full application text copied!');
        }
    });

    elWordBtn.addEventListener('click', downloadWordDoc);

    // Initialize
    loadDraft();
    baseInputIds.forEach((key) => {
        const el = document.getElementById(`f-${key}`);
        if (el && state.values[key]) el.value = state.values[key];
    });

    // Optional hash routing e.g. #income-declaration, #school-tc
    const hashId = (window.location.hash || '').replace('#', '').trim();
    if (hashId && TEMPLATES.some((t) => t.id === hashId)) {
        state.templateId = hashId;
    }

    selectTemplate(state.templateId);
})();
