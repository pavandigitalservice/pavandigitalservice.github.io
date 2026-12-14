/**
 * Typing Speed Test (English & Hindi Unicode WPM) + CGPA / Marks Percentage Calculator
 * Pavan Digital Service — 100% Client-Side Browser Utilities
 */
document.addEventListener('DOMContentLoaded', () => {
    // =========================================================
    // 1. TAB SWITCHER & HEADER WHATSAPP SHARE
    // =========================================================
    const tabBtns = document.querySelectorAll('.tc-tab-btn');
    const panels = document.querySelectorAll('.tc-panel');
    const headerWaShare = document.getElementById('tc-header-wa-share');

    function getBaseUrl() {
        return window.location.href.split('#')[0];
    }

    function buildWaUrl(text) {
        return `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    }

    function activateTab(panelId) {
        tabBtns.forEach(b => {
            const active = b.getAttribute('data-tc-tab') === panelId;
            b.classList.toggle('active', active);
            b.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        panels.forEach(p => p.classList.toggle('active', p.id === panelId));

        if (headerWaShare) {
            const hash = panelId === 'panel-cgpa' ? '#cgpa' : '#typing';
            const msg = panelId === 'panel-cgpa'
                ? `📊 CBSE, RGPV और 10th/12th मार्कशीट के लिए फ्री CGPA to Percentage व Marks Calculator इस्तेमाल करें:\n${getBaseUrl()}${hash}`
                : `⌨️ CPCT और SSC के लिए फ्री हिंदी व इंग्लिश Typing Speed Test (WPM + Accuracy) अभी दें:\n${getBaseUrl()}${hash}`;
            headerWaShare.setAttribute('href', buildWaUrl(msg));
        }
    }

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.getAttribute('data-tc-tab');
            if (target) activateTab(target);
        });
    });

    const initialHash = window.location.hash.replace('#', '').toLowerCase();
    if (initialHash === 'cgpa' || initialHash === 'percentage') {
        activateTab('panel-cgpa');
    } else {
        activateTab('panel-typing');
    }

    // =========================================================
    // 2. TYPING SPEED TEST ENGINE (ENGLISH & HINDI UNICODE)
    // =========================================================
    const PASSAGES = {
        en: [
            {
                title: 'Passage 1: Digital India & Online Services',
                text: 'Digital transformation in India has made everyday public services faster, simpler, and more transparent for students and citizens. From applying for government examinations online to verifying identity records and downloading official certificates, digital literacy now plays a vital role in rural and urban areas alike. Accurate typing speed helps office staff, clerks, and young professionals complete documentation work efficiently without errors. Consistent daily practice with proper finger placement builds both speed and confidence over time. Always focus on accuracy first because clean typing naturally improves your net words per minute score in competitive exams like CPCT and SSC.'
            },
            {
                title: 'Passage 2: Office Administration & Career Growth',
                text: 'Effective communication and timely record management are essential qualities in every modern office environment. Whether preparing an official letter, updating spreadsheet entries, or assisting visitors at a digital service center, attention to detail creates lasting trust. Fresh graduates who combine academic knowledge with practical computer proficiency stand out during interviews and skill tests. Learning shortcuts, maintaining good posture, and keeping your eyes on the screen rather than the keyboard will steadily increase your productivity. Regular evaluation of typing accuracy helps identify weak keys and convert hesitation into smooth rhythm.'
            },
            {
                title: 'Passage 3: Education, Skills & Self-Reliance',
                text: 'True education empowers young minds to solve real world problems with clarity, discipline, and creativity. Along with textbook subjects, practical skills such as data management, clear writing, and computer operation open doors to meaningful employment and entrepreneurship. Every student can achieve steady progress by setting small daily goals and measuring improvement honestly. Hard work combined with patience turns ordinary efforts into extraordinary results across school exams, college placements, and public sector recruitment tests throughout the country.'
            }
        ],
        hi: [
            {
                title: 'अभ्यास 1: डिजिटल भारत और ऑनलाइन सेवाएं',
                text: 'भारत में डिजिटल सेवाओं के विस्तार से छात्रों और आम नागरिकों के दैनिक कार्य पहले से कहीं अधिक सरल और पारदर्शी हो गए हैं। सरकारी परीक्षाओं के ऑनलाइन फॉर्म भरने से लेकर प्रमाण पत्र प्राप्त करने तक आज कंप्यूटर और इंटरनेट की भूमिका अत्यंत महत्वपूर्ण है। यदि आप नियमित रूप से शुद्धता के साथ हिंदी टाइपिंग का अभ्यास करते हैं तो सीपीसीटी और अन्य प्रतियोगी परीक्षाओं में आसानी से सफलता प्राप्त की जा सकती है। सही गति बनाने के लिए पहले मात्राओं और शब्दों की शुद्धता पर ध्यान देना आवश्यक होता है क्योंकि त्रुटि रहित लेखन से ही आपकी वास्तविक गति बढ़ती है।'
            },
            {
                title: 'अभ्यास 2: शिक्षा, कौशल और आत्मनिर्भर युवा',
                text: 'आज के आधुनिक युग में केवल किताबी डिग्री प्राप्त करना पर्याप्त नहीं है बल्कि व्यावहारिक कौशल और तकनीकी दक्षता का होना भी उतना ही जरूरी है। जो विद्यार्थी पढ़ाई के साथ कंप्यूटर संचालन, हिंदी व अंग्रेजी टाइपिंग और समय प्रबंधन सीखते हैं उन्हें रोजगार के बेहतर अवसर मिलते हैं। निरंतर अभ्यास और अनुशासन किसी भी कठिन लक्ष्य को सरल बना देता है। प्रतिदिन पंद्रह मिनट ध्यान केंद्रित करके अभ्यास करने से उंगलियों का संतुलन मजबूत होता है और परीक्षा के दौरान आत्मविश्वास बना रहता है।'
            },
            {
                title: 'अभ्यास 3: कार्यालय कार्य और समय का महत्व',
                text: 'किसी भी सरकारी या निजी कार्यालय में समय पर और सटीक दस्तावेज तैयार करना एक कुशल कर्मचारी की पहचान होती है। स्पष्ट भाषा, सही वर्तनी और व्यवस्थित कार्यशैली से कार्य की गुणवत्ता बढ़ती है तथा नागरिकों को भी बेहतर सुविधा मिलती है। समय अमूल्य है और इसका सदुपयोग करने वाला व्यक्ति जीवन के हर क्षेत्र में आगे बढ़ता है। इसलिए अपने लक्ष्य को स्पष्ट रखें, नियमित अभ्यास जारी रखें और हर दिन पिछले दिन से बेहतर प्रदर्शन करने का प्रयास करें।'
            }
        ]
    };

    const langBtns = document.querySelectorAll('[data-lang]');
    const timeBtns = document.querySelectorAll('[data-time]');
    const passageSelect = document.getElementById('tt-passage-select');
    const passageBox = document.getElementById('tt-passage-box');
    const ttInput = document.getElementById('tt-input');
    const ttTimerEl = document.getElementById('tt-timer');
    const ttNetWpmEl = document.getElementById('tt-net-wpm');
    const ttGrossWpmEl = document.getElementById('tt-gross-wpm');
    const ttAccEl = document.getElementById('tt-accuracy');
    const ttBestEl = document.getElementById('tt-best-wpm');
    const ttErrorsEl = document.getElementById('tt-errors');
    const ttModeTip = document.getElementById('tt-mode-tip');
    const ttRestartBtn = document.getElementById('tt-restart-btn');
    const ttFinishBtn = document.getElementById('tt-finish-btn');
    const ttTryAgainBtn = document.getElementById('tt-try-again-btn');
    const ttResultCard = document.getElementById('tt-result-card');
    const ttResultTitle = document.getElementById('tt-result-title');
    const ttVerdictBadge = document.getElementById('tt-verdict-badge');
    const resNetWpm = document.getElementById('res-net-wpm');
    const resAcc = document.getElementById('res-accuracy');
    const resCorrect = document.getElementById('res-correct');
    const resWrong = document.getElementById('res-wrong');
    const ttResultSummary = document.getElementById('tt-result-summary');
    const ttWaResultShare = document.getElementById('tt-wa-result-share');

    let currentLang = 'en';
    let durationSec = 60;
    let timeLeft = 60;
    let passageIndex = 0;
    let words = [];
    let currentWordIdx = 0;
    let correctWords = 0;
    let wrongWords = 0;
    let correctChars = 0;
    let totalTypedChars = 0;
    let isStarted = false;
    let isFinished = false;
    let timerInterval = null;
    let startTimestamp = null;

    function formatTime(sec) {
        const m = Math.floor(sec / 60);
        const s = sec % 60;
        return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }

    function getBestKey(lang) {
        return `pds_typing_best_${lang}`;
    }

    function loadBestWpm() {
        const best = parseInt(localStorage.getItem(getBestKey(currentLang)) || '0', 10);
        if (ttBestEl) ttBestEl.textContent = String(best);
        return best;
    }

    function populatePassageOptions() {
        if (!passageSelect) return;
        passageSelect.innerHTML = '';
        PASSAGES[currentLang].forEach((p, idx) => {
            const opt = document.createElement('option');
            opt.value = String(idx);
            opt.textContent = p.title;
            passageSelect.appendChild(opt);
        });
        passageSelect.value = String(passageIndex);
    }

    function renderPassageWords() {
        if (!passageBox) return;
        passageBox.classList.toggle('hindi-mode', currentLang === 'hi');
        passageBox.innerHTML = '';

        // Repeat passage cleanly if user selected 5/15 min so they never run out of words
        const baseWords = PASSAGES[currentLang][passageIndex].text.trim().split(/\s+/);
        words = [];
        const repeats = durationSec >= 300 ? 4 : 2;
        for (let r = 0; r < repeats; r++) {
            words.push(...baseWords);
        }

        const frag = document.createDocumentFragment();
        words.forEach((word, i) => {
            const span = document.createElement('span');
            span.className = i === 0 ? 'tt-word current' : 'tt-word';
            span.textContent = word;
            span.dataset.idx = String(i);
            frag.appendChild(span);
            frag.appendChild(document.createTextNode(' '));
        });
        passageBox.appendChild(frag);
        passageBox.scrollTop = 0;
    }

    function updateModeTip() {
        if (!ttModeTip) return;
        if (currentLang === 'hi') {
            ttModeTip.innerHTML = '<i class="fas fa-circle-info" style="color: var(--tc-accent);"></i> <strong>Spacebar</strong> दबाकर शब्द सबमिट करें। CPCT Hindi पास मानक: <strong>20+ WPM</strong> | SSC Hindi: <strong>30+ WPM</strong> (Mangal/Unicode कीबोर्ड चालू रखें)।';
        } else {
            ttModeTip.innerHTML = '<i class="fas fa-circle-info" style="color: var(--tc-accent);"></i> <strong>Spacebar</strong> दबाकर हर शब्द सबमिट करें। CPCT English पास मानक: <strong>30+ WPM</strong> | SSC CHSL: <strong>35+ WPM</strong>।';
        }
    }

    function computeMetrics() {
        const elapsedSec = startTimestamp ? Math.max(1, (Date.now() - startTimestamp) / 1000) : (durationSec - timeLeft);
        const minutes = Math.max(elapsedSec / 60, 1 / 60);
        const totalAttemptedWords = correctWords + wrongWords;

        // Standard typing formula: 1 word = 5 keystrokes (or direct word count for Hindi Unicode)
        let grossWpm;
        let netWpm;
        if (currentLang === 'hi') {
            grossWpm = Math.round(totalAttemptedWords / minutes);
            netWpm = Math.max(0, Math.round(correctWords / minutes));
        } else {
            grossWpm = Math.round((totalTypedChars / 5) / minutes);
            netWpm = Math.max(0, Math.round((correctChars / 5) / minutes));
        }

        const accuracy = totalAttemptedWords > 0
            ? Math.round((correctWords / totalAttemptedWords) * 100)
            : 100;

        return { grossWpm, netWpm, accuracy, totalAttemptedWords, elapsedSec };
    }

    function updateLiveStats() {
        const { grossWpm, netWpm, accuracy } = computeMetrics();
        if (ttNetWpmEl) ttNetWpmEl.textContent = String(netWpm);
        if (ttGrossWpmEl) ttGrossWpmEl.textContent = String(grossWpm);
        if (ttAccEl) ttAccEl.textContent = `${accuracy}%`;
        if (ttErrorsEl) ttErrorsEl.textContent = String(wrongWords);
    }

    function resetTypingTest() {
        clearInterval(timerInterval);
        timerInterval = null;
        timeLeft = durationSec;
        currentWordIdx = 0;
        correctWords = 0;
        wrongWords = 0;
        correctChars = 0;
        totalTypedChars = 0;
        isStarted = false;
        isFinished = false;
        startTimestamp = null;

        if (ttTimerEl) ttTimerEl.textContent = formatTime(timeLeft);
        if (ttNetWpmEl) ttNetWpmEl.textContent = '0';
        if (ttGrossWpmEl) ttGrossWpmEl.textContent = '0';
        if (ttAccEl) ttAccEl.textContent = '100%';
        if (ttErrorsEl) ttErrorsEl.textContent = '0';
        if (ttInput) {
            ttInput.value = '';
            ttInput.disabled = false;
            ttInput.classList.remove('has-error');
        }
        if (ttResultCard) ttResultCard.classList.remove('visible');

        loadBestWpm();
        updateModeTip();
        renderPassageWords();
    }

    function startTimerIfNeeded() {
        if (isStarted || isFinished) return;
        isStarted = true;
        startTimestamp = Date.now();
        timerInterval = setInterval(() => {
            timeLeft--;
            if (ttTimerEl) ttTimerEl.textContent = formatTime(Math.max(0, timeLeft));
            updateLiveStats();
            if (timeLeft <= 0) {
                finishTypingTest();
            }
        }, 1000);
    }

    function scrollActiveWordIntoView(wordEl) {
        if (!wordEl || !passageBox) return;
        const topOffset = wordEl.offsetTop - passageBox.offsetTop;
        if (topOffset > passageBox.scrollTop + passageBox.clientHeight - 54 || topOffset < passageBox.scrollTop) {
            passageBox.scrollTo({ top: Math.max(0, topOffset - 36), behavior: 'smooth' });
        }
    }

    function submitCurrentWord(typedRaw) {
        const typed = typedRaw.trim();
        if (!typed || currentWordIdx >= words.length) return;

        const expected = words[currentWordIdx];
        const wordSpans = passageBox.querySelectorAll('.tt-word');
        const currentSpan = wordSpans[currentWordIdx];

        totalTypedChars += typed.length + 1;
        if (typed === expected) {
            correctWords++;
            correctChars += expected.length + 1;
            if (currentSpan) {
                currentSpan.classList.remove('current');
                currentSpan.classList.add('correct');
            }
        } else {
            wrongWords++;
            if (currentSpan) {
                currentSpan.classList.remove('current');
                currentSpan.classList.add('wrong');
            }
        }

        currentWordIdx++;
        if (currentWordIdx >= words.length) {
            finishTypingTest();
            return;
        }

        const nextSpan = wordSpans[currentWordIdx];
        if (nextSpan) {
            nextSpan.classList.add('current');
            scrollActiveWordIntoView(nextSpan);
        }
        updateLiveStats();
    }

    function finishTypingTest() {
        if (isFinished) return;
        isFinished = true;
        clearInterval(timerInterval);
        timerInterval = null;

        // Score any partial word currently typed in box if non-empty
        if (ttInput && ttInput.value.trim().length > 0 && currentWordIdx < words.length) {
            submitCurrentWord(ttInput.value);
            ttInput.value = '';
        }

        if (ttInput) {
            ttInput.disabled = true;
            ttInput.classList.remove('has-error');
        }

        const { netWpm, grossWpm, accuracy } = computeMetrics();
        const prevBest = loadBestWpm();
        const isNewBest = netWpm > prevBest;
        if (isNewBest) {
            localStorage.setItem(getBestKey(currentLang), String(netWpm));
            if (ttBestEl) ttBestEl.textContent = String(netWpm);
        }

        // Exam qualification thresholds
        const cpctTarget = currentLang === 'hi' ? 20 : 30;
        const sscTarget = currentLang === 'hi' ? 30 : 35;
        let verdictText = 'अभ्यास जारी रखें (Keep Practicing)';
        let qualified = false;

        if (netWpm >= sscTarget && accuracy >= 90) {
            verdictText = '🏆 SSC & CPCT दोनों के लिए बेहतरीन!';
            qualified = true;
        } else if (netWpm >= cpctTarget && accuracy >= 85) {
            verdictText = '✅ CPCT Exam Qualified Level!';
            qualified = true;
        } else if (netWpm >= cpctTarget) {
            verdictText = '⚠️ स्पीड अच्छी है — Accuracy 85%+ करें';
        }

        if (ttResultTitle) {
            ttResultTitle.textContent = isNewBest ? '🎉 नया पर्सनल रिकॉर्ड! Typing Test पूरा हुआ' : 'Typing Test रिजल्ट तैयार है';
        }
        if (ttVerdictBadge) {
            ttVerdictBadge.textContent = verdictText;
            ttVerdictBadge.classList.toggle('needs-practice', !qualified);
        }
        if (resNetWpm) resNetWpm.textContent = `${netWpm} WPM`;
        if (resAcc) resAcc.textContent = `${accuracy}%`;
        if (resCorrect) resCorrect.textContent = String(correctWords);
        if (resWrong) resWrong.textContent = String(wrongWords);
        if (ttResultSummary) {
            const langLabel = currentLang === 'hi' ? 'Hindi (Unicode)' : 'English';
            ttResultSummary.textContent = `${langLabel} टेस्ट में आपकी Net Speed ${netWpm} WPM (Gross ${grossWpm} WPM) और शुद्धता ${accuracy}% रही। CPCT मानक (${cpctTarget}+ WPM) और SSC मानक (${sscTarget}+ WPM) के लिए नियमित 15 मिनट अभ्यास करें।`;
        }

        if (ttWaResultShare) {
            const langName = currentLang === 'hi' ? 'Hindi Typing' : 'English Typing';
            const shareMsg = `⌨️ मैंने अभी ${langName} Test में ${netWpm} WPM स्पीड और ${accuracy}% Accuracy स्कोर की! क्या आप मुझसे तेज़ टाइप कर सकते हैं? अभी फ्री टेस्ट दें:\n${getBaseUrl()}#typing`;
            ttWaResultShare.setAttribute('href', buildWaUrl(shareMsg));
        }

        if (ttResultCard) ttResultCard.classList.add('visible');
    }

    ttInput?.addEventListener('input', () => {
        if (isFinished) return;
        const val = ttInput.value;
        if (val.length > 0) startTimerIfNeeded();

        // Spacebar submits current word (works smoothly on both desktop & mobile Hindi/English keyboards)
        if (/\s$/.test(val)) {
            if (val.trim().length > 0) {
                submitCurrentWord(val);
            }
            ttInput.value = '';
            ttInput.classList.remove('has-error');
            return;
        }

        // Live mismatch indicator for current prefix
        const expected = words[currentWordIdx] || '';
        const trimmed = val.trim();
        const prefixMismatch = trimmed.length > 0 && !expected.startsWith(trimmed);
        ttInput.classList.toggle('has-error', prefixMismatch);
    });

    langBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            currentLang = btn.getAttribute('data-lang') || 'en';
            passageIndex = 0;
            langBtns.forEach(b => b.classList.toggle('active', b === btn));
            populatePassageOptions();
            resetTypingTest();
            ttInput?.focus();
        });
    });

    timeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            durationSec = parseInt(btn.getAttribute('data-time') || '60', 10);
            timeBtns.forEach(b => b.classList.toggle('active', b === btn));
            resetTypingTest();
            ttInput?.focus();
        });
    });

    passageSelect?.addEventListener('change', () => {
        passageIndex = parseInt(passageSelect.value || '0', 10);
        resetTypingTest();
        ttInput?.focus();
    });

    ttRestartBtn?.addEventListener('click', () => {
        resetTypingTest();
        ttInput?.focus();
    });

    ttTryAgainBtn?.addEventListener('click', () => {
        resetTypingTest();
        ttInput?.focus();
    });

    ttFinishBtn?.addEventListener('click', () => {
        if (!isStarted && currentWordIdx === 0 && (!ttInput || ttInput.value.trim() === '')) {
            ttInput?.focus();
            return;
        }
        finishTypingTest();
    });

    populatePassageOptions();
    resetTypingTest();

    // =========================================================
    // 3. CGPA & MARKS PERCENTAGE CALCULATOR ENGINE
    // =========================================================
    const cgpaFormula = document.getElementById('cgpa-formula');
    const cgpaCustomWrap = document.getElementById('cgpa-custom-wrap');
    const cgpaCustomMult = document.getElementById('cgpa-custom-mult');
    const cgpaInput = document.getElementById('cgpa-input');
    const cgpaPctOut = document.getElementById('cgpa-pct-out');
    const cgpaDivOut = document.getElementById('cgpa-div-out');
    const copyCgpaBtn = document.getElementById('btn-copy-cgpa');

    const pctFormula = document.getElementById('pct-formula');
    const pctInput = document.getElementById('pct-input');
    const pctCgpaOut = document.getElementById('pct-cgpa-out');
    const pctDivOut = document.getElementById('pct-div-out');
    const copyPctBtn = document.getElementById('btn-copy-pct');

    function getDivisionLabel(pct) {
        if (pct >= 75) return 'First Division with Distinction (प्रथम श्रेणी - विशेष योग्यता)';
        if (pct >= 60) return 'First Division (प्रथम श्रेणी)';
        if (pct >= 45) return 'Second Division (द्वितीय श्रेणी)';
        if (pct >= 33) return 'Third Division / Pass (तृतीय श्रेणी)';
        return 'Needs Improvement / Below 33%';
    }

    function calculateCgpaToPct() {
        const rule = cgpaFormula ? cgpaFormula.value : '9.5';
        if (cgpaCustomWrap) cgpaCustomWrap.style.display = rule === 'custom' ? 'flex' : 'none';

        const raw = parseFloat(cgpaInput?.value || '0');
        if (Number.isNaN(raw) || raw < 0 || raw > 10) {
            if (cgpaPctOut) cgpaPctOut.textContent = '--';
            if (cgpaDivOut) cgpaDivOut.textContent = 'कृपया 0 से 10 के बीच मान्य CGPA दर्ज करें';
            return;
        }

        let pct = 0;
        if (rule === '9.5') pct = raw * 9.5;
        else if (rule === '10') pct = raw * 10;
        else if (rule === 'aicte') pct = Math.max(0, (raw - 0.5) * 10);
        else if (rule === 'vtu') pct = Math.max(0, (raw - 0.75) * 10);
        else {
            const mult = parseFloat(cgpaCustomMult?.value || '9.5') || 9.5;
            pct = raw * mult;
        }

        pct = Math.min(100, Math.max(0, pct));
        if (cgpaPctOut) cgpaPctOut.textContent = `${pct.toFixed(2)}%`;
        if (cgpaDivOut) cgpaDivOut.textContent = `श्रेणी: ${getDivisionLabel(pct)}`;
    }

    function calculatePctToCgpa() {
        const rule = pctFormula ? pctFormula.value : '9.5';
        const raw = parseFloat(pctInput?.value || '0');
        if (Number.isNaN(raw) || raw < 0 || raw > 100) {
            if (pctCgpaOut) pctCgpaOut.textContent = '--';
            if (pctDivOut) pctDivOut.textContent = 'कृपया 0 से 100 के बीच मान्य प्रतिशत दर्ज करें';
            return;
        }

        let cgpa = 0;
        if (rule === '9.5') cgpa = raw / 9.5;
        else if (rule === '10') cgpa = raw / 10;
        else if (rule === 'aicte') cgpa = (raw / 10) + 0.5;
        else if (rule === 'vtu') cgpa = (raw / 10) + 0.75;

        cgpa = Math.min(10, Math.max(0, cgpa));
        if (pctCgpaOut) pctCgpaOut.textContent = `${cgpa.toFixed(2)} CGPA`;
        if (pctDivOut) pctDivOut.textContent = `श्रेणी: ${getDivisionLabel(raw)}`;
    }

    async function copyTextFeedback(btn, text) {
        if (!btn) return;
        const old = btn.innerHTML;
        try {
            if (navigator.clipboard) {
                await navigator.clipboard.writeText(text);
            } else {
                const tmp = document.createElement('input');
                tmp.value = text;
                document.body.appendChild(tmp);
                tmp.select();
                document.execCommand('copy');
                tmp.remove();
            }
            btn.innerHTML = '<i class="fas fa-check"></i> कॉपी हो गया!';
            setTimeout(() => { btn.innerHTML = old; }, 2000);
        } catch (e) {
            btn.innerHTML = '<i class="fas fa-check"></i> कॉपी!';
            setTimeout(() => { btn.innerHTML = old; }, 2000);
        }
    }

    [cgpaFormula, cgpaCustomMult, cgpaInput].forEach(el => {
        el?.addEventListener('input', calculateCgpaToPct);
        el?.addEventListener('change', calculateCgpaToPct);
    });

    [pctFormula, pctInput].forEach(el => {
        el?.addEventListener('input', calculatePctToCgpa);
        el?.addEventListener('change', calculatePctToCgpa);
    });

    copyCgpaBtn?.addEventListener('click', () => {
        copyTextFeedback(copyCgpaBtn, `CGPA ${cgpaInput.value} = ${cgpaPctOut.textContent} (${cgpaDivOut.textContent})`);
    });

    copyPctBtn?.addEventListener('click', () => {
        copyTextFeedback(copyPctBtn, `${pctInput.value}% = ${pctCgpaOut.textContent}`);
    });

    // =========================================================
    // 4. SUBJECT-WISE MARKS & PERCENTAGE CALCULATOR
    // =========================================================
    const marksTbody = document.getElementById('marks-tbody');
    const addSubjectBtn = document.getElementById('btn-add-subject');
    const resetMarksBtn = document.getElementById('btn-reset-marks');
    const marksTotalPctEl = document.getElementById('marks-total-pct');
    const marksTotalSummaryEl = document.getElementById('marks-total-summary');
    const marksWaShare = document.getElementById('marks-wa-share');

    const DEFAULT_SUBJECTS = [
        { name: 'Hindi (हिंदी)', obt: 82, max: 100 },
        { name: 'English (अंग्रेजी)', obt: 76, max: 100 },
        { name: 'Mathematics (गणित)', obt: 88, max: 100 },
        { name: 'Science (विज्ञान)', obt: 79, max: 100 },
        { name: 'Social Science (सामाजिक विज्ञान)', obt: 85, max: 100 }
    ];

    let subjects = DEFAULT_SUBJECTS.map(s => ({ ...s }));

    function updateMarksTotals() {
        let totalObt = 0;
        let totalMax = 0;
        const rows = marksTbody ? marksTbody.querySelectorAll('tr') : [];

        subjects.forEach((subj, idx) => {
            const o = Math.max(0, parseFloat(subj.obt) || 0);
            const m = Math.max(0, parseFloat(subj.max) || 0);
            totalObt += o;
            totalMax += m;
            const subPctCell = rows[idx]?.querySelector('.subj-pct-cell');
            if (subPctCell) {
                subPctCell.textContent = m > 0 ? `${((o / m) * 100).toFixed(1)}%` : '--';
            }
        });

        const overallPct = totalMax > 0 ? (totalObt / totalMax) * 100 : 0;
        const divText = totalMax > 0 ? getDivisionLabel(overallPct) : '--';

        if (marksTotalPctEl) marksTotalPctEl.textContent = `${overallPct.toFixed(2)}%`;
        if (marksTotalSummaryEl) {
            marksTotalSummaryEl.textContent = `कुल प्राप्तांक: ${totalObt} / ${totalMax} · श्रेणी: ${divText}`;
        }
        if (marksWaShare) {
            const msg = `📊 मेरा मार्कशीट प्रतिशत: ${overallPct.toFixed(2)}% (${totalObt}/${totalMax}) — आप भी अपना CGPA और Marks Percentage यहाँ फ्री कैलकुलेट करें:\n${getBaseUrl()}#cgpa`;
            marksWaShare.setAttribute('href', buildWaUrl(msg));
        }
    }

    function renderSubjectsTable() {
        if (!marksTbody) return;
        marksTbody.innerHTML = '';

        subjects.forEach((subj, idx) => {
            const tr = document.createElement('tr');

            const tdName = document.createElement('td');
            const inpName = document.createElement('input');
            inpName.type = 'text';
            inpName.value = subj.name;
            inpName.placeholder = `Subject #${idx + 1}`;
            inpName.addEventListener('input', () => {
                subjects[idx].name = inpName.value;
            });
            tdName.appendChild(inpName);

            const tdObt = document.createElement('td');
            const inpObt = document.createElement('input');
            inpObt.type = 'number';
            inpObt.min = '0';
            inpObt.step = '0.5';
            inpObt.value = String(subj.obt);
            inpObt.addEventListener('input', () => {
                subjects[idx].obt = inpObt.value;
                updateMarksTotals();
            });
            tdObt.appendChild(inpObt);

            const tdMax = document.createElement('td');
            const inpMax = document.createElement('input');
            inpMax.type = 'number';
            inpMax.min = '1';
            inpMax.step = '1';
            inpMax.value = String(subj.max);
            inpMax.addEventListener('input', () => {
                subjects[idx].max = inpMax.value;
                updateMarksTotals();
            });
            tdMax.appendChild(inpMax);

            const tdPct = document.createElement('td');
            tdPct.className = 'subj-pct-cell';
            tdPct.style.fontFamily = "'JetBrains Mono', monospace";
            tdPct.style.fontWeight = '700';

            const tdDel = document.createElement('td');
            const delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.className = 'marks-del-btn';
            delBtn.title = 'Remove Subject';
            delBtn.innerHTML = '<i class="fas fa-trash"></i>';
            delBtn.disabled = subjects.length <= 1;
            delBtn.addEventListener('click', () => {
                if (subjects.length > 1) {
                    subjects.splice(idx, 1);
                    renderSubjectsTable();
                }
            });
            tdDel.appendChild(delBtn);

            tr.append(tdName, tdObt, tdMax, tdPct, tdDel);
            marksTbody.appendChild(tr);
        });

        updateMarksTotals();
    }

    addSubjectBtn?.addEventListener('click', () => {
        subjects.push({ name: `Subject ${subjects.length + 1}`, obt: 0, max: 100 });
        renderSubjectsTable();
    });

    resetMarksBtn?.addEventListener('click', () => {
        subjects = DEFAULT_SUBJECTS.map(s => ({ ...s }));
        renderSubjectsTable();
    });

    calculateCgpaToPct();
    calculatePctToCgpa();
    renderSubjectsTable();
});
