/**
 * Exam & Online Form Tools Hub - Pavan Digital Service
 * 100% Client-Side Browser Utilities:
 *  1. Photo & Signature KB Resizer (with binary-search KB targeting + optional Name/DOP strip)
 *  2. Exam Age Calculator (Years/Months/Days + Cutoff presets + Eligibility check)
 *  3. Image to PDF Converter (Pure JS JPEG-to-PDF 1.4 binary builder, zero external deps)
 */

(function () {
    'use strict';

    // =========================================================
    // TAB SWITCHING & HASH DEEP-LINKING (#resizer, #age, #pdf)
    // =========================================================
    const tabButtons = document.querySelectorAll('.et-tab-btn');
    const tabPanels = {
        resizer: document.getElementById('panel-resizer'),
        age: document.getElementById('panel-age'),
        pdf: document.getElementById('panel-pdf')
    };

    function activateTab(tabName) {
        if (!tabPanels[tabName]) tabName = 'resizer';
        tabButtons.forEach((btn) => {
            const isActive = btn.getAttribute('data-tab') === tabName;
            btn.classList.toggle('active', isActive);
            btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
        });
        Object.keys(tabPanels).forEach((key) => {
            if (tabPanels[key]) {
                tabPanels[key].classList.toggle('active', key === tabName);
            }
        });
    }

    tabButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const target = btn.getAttribute('data-tab');
            activateTab(target);
            if (history.replaceState) {
                history.replaceState(null, '', '#' + target);
            }
        });
    });

    const initialHash = (window.location.hash || '').replace('#', '').toLowerCase();
    if (tabPanels[initialHash]) {
        activateTab(initialHash);
    }

    // WhatsApp Share Button
    const shareWaBtn = document.getElementById('et-share-wa');
    if (shareWaBtn) {
        shareWaBtn.addEventListener('click', () => {
            const pageUrl = window.location.href;
            const text = `SSC, MPPSC, Vyapam और MP Online फॉर्म के लिए फ्री टूल्स (Photo 20KB/50KB Resizer, Age Calculator और Image to PDF): ${pageUrl}`;
            const link = document.createElement('a');
            link.href = 'https://api.whatsapp.com/send?text=' + encodeURIComponent(text);
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            link.click();
        });
    }

    function formatKB(bytes) {
        if (!bytes || bytes <= 0) return '0 KB';
        return (bytes / 1024).toFixed(1) + ' KB';
    }

    function showStatus(el, type, message) {
        if (!el) return;
        el.className = 'et-status-bar show ' + type;
        const icon = type === 'ok' ? 'fa-circle-check' : type === 'warn' ? 'fa-triangle-exclamation' : 'fa-circle-xmark';
        el.innerHTML = `<i class="fas ${icon}"></i><span></span>`;
        el.querySelector('span').textContent = message;
    }

    function clearStatus(el) {
        if (!el) return;
        el.className = 'et-status-bar';
        el.textContent = '';
    }

    // =========================================================
    // TOOL 1: PHOTO & SIGNATURE KB RESIZER
    // =========================================================
    const PRESETS = {
        'ssc-photo': { w: 350, h: 450, kb: 45, fit: 'cover', name: 'ssc-photo-50kb.jpg' },
        'ssc-sign': { w: 300, h: 120, kb: 18, fit: 'contain', name: 'exam-signature-20kb.jpg' },
        'mponline-photo': { w: 400, h: 500, kb: 48, fit: 'cover', name: 'mponline-photo-50kb.jpg' },
        'doc-100kb': { w: 1000, h: 1400, kb: 95, fit: 'contain', name: 'document-100kb.jpg' }
    };

    const rzDropzone = document.getElementById('rz-dropzone');
    const rzFileInput = document.getElementById('rz-file-input');
    const rzWidthInput = document.getElementById('rz-width');
    const rzHeightInput = document.getElementById('rz-height');
    const rzTargetKbInput = document.getElementById('rz-target-kb');
    const rzFitSelect = document.getElementById('rz-fit');
    const rzFormatSelect = document.getElementById('rz-format');
    const rzAddStripCheck = document.getElementById('rz-add-strip');
    const rzStripFields = document.getElementById('rz-strip-fields');
    const rzStripName = document.getElementById('rz-strip-name');
    const rzStripDate = document.getElementById('rz-strip-date');
    const rzProcessBtn = document.getElementById('rz-process-btn');
    const rzResetBtn = document.getElementById('rz-reset-btn');
    const rzPreviewImg = document.getElementById('rz-preview-img');
    const rzEmptyNote = document.getElementById('rz-empty-note');
    const rzStatus = document.getElementById('rz-status');
    const rzOrigSize = document.getElementById('rz-orig-size');
    const rzOutSize = document.getElementById('rz-out-size');
    const rzOrigDim = document.getElementById('rz-orig-dim');
    const rzOutDim = document.getElementById('rz-out-dim');
    const rzOutQuality = document.getElementById('rz-out-quality');
    const rzDownloadBtn = document.getElementById('rz-download-btn');

    let rzSourceImage = null;
    let rzSourceFileSize = 0;
    let rzCurrentPreset = 'ssc-photo';
    let rzLastObjectUrl = null;

    // Pre-fill today's date in DD-MM-YYYY for Date of Photo strip
    (function setDefaultDop() {
        const now = new Date();
        const dd = String(now.getDate()).padStart(2, '0');
        const mm = String(now.getMonth() + 1).padStart(2, '0');
        const yyyy = now.getFullYear();
        if (rzStripDate) rzStripDate.value = `${dd}-${mm}-${yyyy}`;
    })();

    // Preset clicks
    document.querySelectorAll('#rz-presets .et-preset-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const key = btn.getAttribute('data-preset');
            const preset = PRESETS[key];
            if (!preset) return;
            rzCurrentPreset = key;
            document.querySelectorAll('#rz-presets .et-preset-btn').forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            rzWidthInput.value = preset.w;
            rzHeightInput.value = preset.h;
            rzTargetKbInput.value = preset.kb;
            rzFitSelect.value = preset.fit;
            if (rzSourceImage) processResize();
        });
    });

    if (rzAddStripCheck && rzStripFields) {
        rzAddStripCheck.addEventListener('change', () => {
            rzStripFields.classList.toggle('show', rzAddStripCheck.checked);
            if (rzSourceImage) processResize();
        });
    }

    function loadResizeFile(file) {
        if (!file || !file.type.startsWith('image/')) {
            showStatus(rzStatus, 'err', 'कृपया केवल valid इमेज फाइल (JPG, PNG, WebP) चुनें।');
            return;
        }
        rzSourceFileSize = file.size;
        const reader = new FileReader();
        reader.onload = (ev) => {
            const img = new Image();
            img.onload = () => {
                rzSourceImage = img;
                rzOrigSize.textContent = formatKB(rzSourceFileSize);
                rzOrigDim.textContent = `${img.naturalWidth} × ${img.naturalHeight} px`;
                rzProcessBtn.disabled = false;
                processResize();
            };
            img.onerror = () => {
                showStatus(rzStatus, 'err', 'इमेज लोड नहीं हो सकी। कृपया दूसरी फोटो चुनें।');
            };
            img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
    }

    if (rzDropzone && rzFileInput) {
        rzDropzone.addEventListener('click', () => rzFileInput.click());
        rzDropzone.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                rzFileInput.click();
            }
        });
        rzFileInput.addEventListener('change', (e) => {
            if (e.target.files && e.target.files[0]) {
                loadResizeFile(e.target.files[0]);
            }
        });
        rzDropzone.addEventListener('dragover', (e) => {
            e.preventDefault();
            rzDropzone.classList.add('dragover');
        });
        rzDropzone.addEventListener('dragleave', () => rzDropzone.classList.remove('dragover'));
        rzDropzone.addEventListener('drop', (e) => {
            e.preventDefault();
            rzDropzone.classList.remove('dragover');
            if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                loadResizeFile(e.dataTransfer.files[0]);
            }
        });
    }

    function drawImageToCanvas(img, width, height, fitMode, addStrip, stripName, stripDate) {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');

        // Crisp white canvas background (important for signatures & JPEG transparency)
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);

        const stripHeight = addStrip ? Math.max(36, Math.round(height * 0.16)) : 0;
        const imgAreaH = height - stripHeight;

        const sw = img.naturalWidth;
        const sh = img.naturalHeight;

        if (fitMode === 'cover') {
            const scale = Math.max(width / sw, imgAreaH / sh);
            const dw = sw * scale;
            const dh = sh * scale;
            const dx = (width - dw) / 2;
            const dy = (imgAreaH - dh) / 2;
            ctx.drawImage(img, dx, dy, dw, dh);
        } else if (fitMode === 'contain') {
            const scale = Math.min(width / sw, imgAreaH / sh);
            const dw = sw * scale;
            const dh = sh * scale;
            const dx = (width - dw) / 2;
            const dy = (imgAreaH - dh) / 2;
            ctx.drawImage(img, dx, dy, dw, dh);
        } else {
            ctx.drawImage(img, 0, 0, width, imgAreaH);
        }

        if (addStrip) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, imgAreaH, width, stripHeight);
            ctx.strokeStyle = '#cbd5e1';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(0, imgAreaH);
            ctx.lineTo(width, imgAreaH);
            ctx.stroke();

            ctx.fillStyle = '#0f172a';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';

            const cleanName = (stripName || '').trim().toUpperCase();
            const cleanDate = (stripDate || '').trim();
            const baseFont = Math.max(10, Math.min(18, Math.round(stripHeight * 0.34)));

            if (cleanName && cleanDate) {
                ctx.font = `700 ${baseFont}px Arial, sans-serif`;
                ctx.fillText(cleanName, width / 2, imgAreaH + stripHeight * 0.33, width - 12);
                ctx.font = `600 ${Math.max(9, baseFont - 1)}px Arial, sans-serif`;
                ctx.fillText('DOP: ' + cleanDate, width / 2, imgAreaH + stripHeight * 0.72, width - 12);
            } else {
                const single = cleanName || (cleanDate ? 'DOP: ' + cleanDate : '');
                ctx.font = `700 ${baseFont}px Arial, sans-serif`;
                ctx.fillText(single, width / 2, imgAreaH + stripHeight * 0.52, width - 12);
            }
        }

        return canvas;
    }

    function canvasToBlobAsync(canvas, mime, quality) {
        return new Promise((resolve) => {
            canvas.toBlob((blob) => resolve(blob), mime, quality);
        });
    }

    async function processResize() {
        if (!rzSourceImage) return;

        const targetW = Math.max(50, Math.min(3000, parseInt(rzWidthInput.value, 10) || 350));
        const targetH = Math.max(50, Math.min(3000, parseInt(rzHeightInput.value, 10) || 450));
        const targetKB = Math.max(5, Math.min(2000, parseFloat(rzTargetKbInput.value) || 45));
        const targetBytes = Math.floor(targetKB * 1024);
        const fitMode = rzFitSelect.value;
        const mime = rzFormatSelect.value;
        const addStrip = rzAddStripCheck.checked;
        const stripName = rzStripName.value;
        const stripDate = rzStripDate.value;

        rzProcessBtn.disabled = true;

        let curW = targetW;
        let curH = targetH;
        let bestBlob = null;
        let bestQuality = 0.92;

        // Try binary search on quality first; if even lowest quality exceeds target KB, step down dimensions gently
        for (let attempt = 0; attempt < 4; attempt++) {
            const canvas = drawImageToCanvas(rzSourceImage, curW, curH, fitMode, addStrip, stripName, stripDate);

            // Check high quality first
            const highBlob = await canvasToBlobAsync(canvas, mime, 0.94);
            if (highBlob && highBlob.size <= targetBytes) {
                bestBlob = highBlob;
                bestQuality = 0.94;
                break;
            }

            // Binary search quality between 0.12 and 0.92
            let lo = 0.12;
            let hi = 0.92;
            let candidateBlob = null;
            let candidateQ = 0.12;

            for (let i = 0; i < 8; i++) {
                const mid = (lo + hi) / 2;
                const b = await canvasToBlobAsync(canvas, mime, mid);
                if (!b) break;
                if (b.size <= targetBytes) {
                    candidateBlob = b;
                    candidateQ = mid;
                    lo = mid;
                } else {
                    hi = mid;
                }
            }

            if (candidateBlob) {
                bestBlob = candidateBlob;
                bestQuality = candidateQ;
                break;
            }

            // Fallback: lowest quality blob if nothing fit, and scale down 15% for next pass
            bestBlob = await canvasToBlobAsync(canvas, mime, 0.12);
            bestQuality = 0.12;
            curW = Math.max(80, Math.round(curW * 0.85));
            curH = Math.max(60, Math.round(curH * 0.85));
        }

        rzProcessBtn.disabled = false;

        if (!bestBlob) {
            showStatus(rzStatus, 'err', 'इमेज कंप्रेस करने में समस्या आई। कृपया पुनः प्रयास करें।');
            return;
        }

        if (rzLastObjectUrl) URL.revokeObjectURL(rzLastObjectUrl);
        rzLastObjectUrl = URL.createObjectURL(bestBlob);

        rzEmptyNote.style.display = 'none';
        rzPreviewImg.src = rzLastObjectUrl;
        rzPreviewImg.style.display = 'block';

        rzOutSize.textContent = formatKB(bestBlob.size);
        rzOutDim.textContent = `${curW} × ${curH} px`;
        rzOutQuality.textContent = Math.round(bestQuality * 100) + '%';

        const ext = mime === 'image/webp' ? 'webp' : 'jpg';
        const baseName = (PRESETS[rzCurrentPreset] ? PRESETS[rzCurrentPreset].name.replace(/\.jpg$/, '') : 'exam-image');
        rzDownloadBtn.href = rzLastObjectUrl;
        rzDownloadBtn.download = `${baseName}.${ext}`;
        rzDownloadBtn.style.pointerEvents = 'auto';
        rzDownloadBtn.style.opacity = '1';

        if (bestBlob.size <= targetBytes) {
            showStatus(rzStatus, 'ok', `तैयार है! फाइल साइज़ ${formatKB(bestBlob.size)} (लक्ष्य ≤ ${targetKB} KB के अंदर है)।`);
        } else {
            showStatus(rzStatus, 'warn', `न्यूनतम संभव साइज़ ${formatKB(bestBlob.size)} बना है। और कम करने के लिए Width/Height थोड़ा घटाएं।`);
        }
    }

    if (rzProcessBtn) rzProcessBtn.addEventListener('click', processResize);

    [rzWidthInput, rzHeightInput, rzTargetKbInput, rzFitSelect, rzFormatSelect, rzStripName, rzStripDate].forEach((el) => {
        if (!el) return;
        el.addEventListener('change', () => {
            if (rzSourceImage) processResize();
        });
    });

    if (rzResetBtn) {
        rzResetBtn.addEventListener('click', () => {
            rzSourceImage = null;
            rzSourceFileSize = 0;
            rzFileInput.value = '';
            rzPreviewImg.style.display = 'none';
            rzPreviewImg.src = '';
            rzEmptyNote.style.display = 'block';
            rzOrigSize.textContent = '--';
            rzOutSize.textContent = '--';
            rzOrigDim.textContent = '--';
            rzOutDim.textContent = '--';
            rzOutQuality.textContent = '--';
            rzProcessBtn.disabled = true;
            rzDownloadBtn.style.pointerEvents = 'none';
            rzDownloadBtn.style.opacity = '0.5';
            clearStatus(rzStatus);
        });
    }

    // =========================================================
    // TOOL 2: EXAM AGE CALCULATOR
    // =========================================================
    const ageDobInput = document.getElementById('age-dob');
    const ageCutoffInput = document.getElementById('age-cutoff');
    const ageMinInput = document.getElementById('age-min');
    const ageMaxInput = document.getElementById('age-max');
    const ageCalcBtn = document.getElementById('age-calc-btn');
    const ageCopyBtn = document.getElementById('age-copy-btn');
    const ageMainResult = document.getElementById('age-main-result');
    const ageSubResult = document.getElementById('age-sub-result');
    const ageEligibilityBar = document.getElementById('age-eligibility-bar');
    const ageTotalMonths = document.getElementById('age-total-months');
    const ageTotalWeeks = document.getElementById('age-total-weeks');
    const ageTotalDays = document.getElementById('age-total-days');
    const ageNextBday = document.getElementById('age-next-bday');

    function todayISO() {
        const d = new Date();
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
    }

    if (ageCutoffInput) {
        ageCutoffInput.value = todayISO();
    }

    document.querySelectorAll('[data-cutoff]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const val = btn.getAttribute('data-cutoff');
            ageCutoffInput.value = val === 'today' ? todayISO() : val;
            calculateAge();
        });
    });

    function parseLocalDate(iso) {
        if (!iso) return null;
        const parts = iso.split('-').map(Number);
        if (parts.length !== 3) return null;
        return new Date(parts[0], parts[1] - 1, parts[2]);
    }

    function calculateAge() {
        const dob = parseLocalDate(ageDobInput.value);
        const cutoff = parseLocalDate(ageCutoffInput.value);

        if (!dob || !cutoff) {
            showStatus(ageEligibilityBar, 'err', 'कृपया जन्म तिथि और कट-ऑफ तारीख दोनों चुनें।');
            return;
        }

        if (dob > cutoff) {
            ageMainResult.textContent = 'Invalid Date Range';
            ageSubResult.textContent = 'जन्म तिथि, कट-ऑफ तारीख के बाद की नहीं हो सकती।';
            showStatus(ageEligibilityBar, 'err', 'कृपया सही जन्म तिथि चुनें (DOB ≤ Cutoff Date)।');
            return;
        }

        let years = cutoff.getFullYear() - dob.getFullYear();
        let months = cutoff.getMonth() - dob.getMonth();
        let days = cutoff.getDate() - dob.getDate();

        if (days < 0) {
            const prevMonthDays = new Date(cutoff.getFullYear(), cutoff.getMonth(), 0).getDate();
            days += prevMonthDays;
            months -= 1;
        }
        if (months < 0) {
            months += 12;
            years -= 1;
        }

        const msPerDay = 24 * 60 * 60 * 1000;
        const totalDays = Math.round((cutoff - dob) / msPerDay);
        const totalWeeks = Math.floor(totalDays / 7);
        const totalMonths = years * 12 + months;

        // Next birthday relative to cutoff date
        let nextBday = new Date(cutoff.getFullYear(), dob.getMonth(), dob.getDate());
        if (nextBday <= cutoff) {
            nextBday = new Date(cutoff.getFullYear() + 1, dob.getMonth(), dob.getDate());
        }
        const daysToBday = Math.round((nextBday - cutoff) / msPerDay);

        ageMainResult.textContent = `${years} Years, ${months} Months, ${days} Days`;
        ageSubResult.textContent = `सटीक आयु: ${years} वर्ष, ${months} माह, ${days} दिन (कट-ऑफ: ${ageCutoffInput.value})`;

        ageTotalMonths.textContent = totalMonths.toLocaleString('en-IN');
        ageTotalWeeks.textContent = totalWeeks.toLocaleString('en-IN');
        ageTotalDays.textContent = totalDays.toLocaleString('en-IN');
        ageNextBday.textContent = daysToBday === 0 ? 'Today!' : `${daysToBday} Days`;

        // Eligibility check
        const minAge = parseFloat(ageMinInput.value);
        const maxAge = parseFloat(ageMaxInput.value);
        if (!isNaN(minAge) && !isNaN(maxAge) && maxAge >= minAge) {
            const tooYoung = years < minAge;
            const tooOld = years > maxAge || (years === maxAge && (months > 0 || days > 0));
            if (!tooYoung && !tooOld) {
                showStatus(ageEligibilityBar, 'ok', `पात्र हैं (Eligible): आपकी उम्र ${minAge} से ${maxAge} वर्ष की सीमा के अंदर है।`);
            } else if (tooYoung) {
                showStatus(ageEligibilityBar, 'warn', `अपात्र (Under Age): न्यूनतम आयु ${minAge} वर्ष आवश्यक है।`);
            } else {
                showStatus(ageEligibilityBar, 'err', `अपात्र (Over Age): अधिकतम आयु सीमा ${maxAge} वर्ष से अधिक है।`);
            }
        } else {
            clearStatus(ageEligibilityBar);
        }
    }

    if (ageCalcBtn) ageCalcBtn.addEventListener('click', calculateAge);
    [ageDobInput, ageCutoffInput, ageMinInput, ageMaxInput].forEach((el) => {
        if (el) el.addEventListener('change', calculateAge);
    });

    if (ageCopyBtn) {
        ageCopyBtn.addEventListener('click', async () => {
            const summary = `Age as on ${ageCutoffInput.value}: ${ageMainResult.textContent} (DOB: ${ageDobInput.value})`;
            try {
                await navigator.clipboard.writeText(summary);
                const oldText = ageCopyBtn.innerHTML;
                ageCopyBtn.innerHTML = '<i class="fas fa-check"></i> Copied!';
                setTimeout(() => { ageCopyBtn.innerHTML = oldText; }, 1800);
            } catch (_) {
                showStatus(ageEligibilityBar, 'ok', summary);
            }
        });
    }

    // Run once on load with default dates so the result panel is immediately useful
    calculateAge();

    // =========================================================
    // TOOL 3: IMAGE TO PDF CONVERTER (PURE JS PDF 1.4 BUILDER)
    // =========================================================
    const pdfDropzone = document.getElementById('pdf-dropzone');
    const pdfFileInput = document.getElementById('pdf-file-input');
    const pdfList = document.getElementById('pdf-list');
    const pdfEmptyMsg = document.getElementById('pdf-empty-msg');
    const pdfPageSizeSelect = document.getElementById('pdf-page-size');
    const pdfMarginSelect = document.getElementById('pdf-margin');
    const pdfQualitySelect = document.getElementById('pdf-quality');
    const pdfFilenameInput = document.getElementById('pdf-filename');
    const pdfPageCount = document.getElementById('pdf-page-count');
    const pdfLastSize = document.getElementById('pdf-last-size');
    const pdfStatus = document.getElementById('pdf-status');
    const pdfGenerateBtn = document.getElementById('pdf-generate-btn');
    const pdfClearBtn = document.getElementById('pdf-clear-btn');

    let pdfItems = []; // { id, name, size, dataUrl, rotation }

    function addPdfFiles(fileList) {
        const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
        if (!files.length) {
            showStatus(pdfStatus, 'err', 'कृपया केवल इमेज फाइल (JPG, PNG, WebP) चुनें।');
            return;
        }
        clearStatus(pdfStatus);

        let loaded = 0;
        files.forEach((file) => {
            const reader = new FileReader();
            reader.onload = (ev) => {
                pdfItems.push({
                    id: Date.now() + Math.random(),
                    name: file.name,
                    size: file.size,
                    dataUrl: ev.target.result,
                    rotation: 0
                });
                loaded++;
                if (loaded === files.length) {
                    renderPdfList();
                }
            };
            reader.readAsDataURL(file);
        });
    }

    function renderPdfList() {
        pdfList.innerHTML = '';
        pdfPageCount.textContent = String(pdfItems.length);
        pdfEmptyMsg.style.display = pdfItems.length ? 'none' : 'block';
        pdfGenerateBtn.disabled = pdfItems.length === 0;
        pdfClearBtn.disabled = pdfItems.length === 0;

        pdfItems.forEach((item, index) => {
            const row = document.createElement('div');
            row.className = 'et-pdf-item';

            const img = document.createElement('img');
            img.className = 'et-pdf-thumb';
            img.src = item.dataUrl;
            img.alt = `Page ${index + 1}`;
            img.style.transform = `rotate(${item.rotation}deg)`;

            const meta = document.createElement('div');
            meta.className = 'et-pdf-meta';

            const nameEl = document.createElement('div');
            nameEl.className = 'et-pdf-name';
            nameEl.textContent = `Page ${index + 1}: ${item.name}`;

            const infoEl = document.createElement('div');
            infoEl.className = 'et-pdf-info et-mono';
            infoEl.textContent = `${formatKB(item.size)} · Rotation ${item.rotation}°`;

            meta.appendChild(nameEl);
            meta.appendChild(infoEl);

            const controls = document.createElement('div');
            controls.className = 'et-pdf-controls';

            const upBtn = document.createElement('button');
            upBtn.type = 'button';
            upBtn.className = 'et-icon-btn';
            upBtn.title = 'Move Up';
            upBtn.disabled = index === 0;
            upBtn.innerHTML = '<i class="fas fa-arrow-up"></i>';
            upBtn.addEventListener('click', () => {
                if (index > 0) {
                    [pdfItems[index - 1], pdfItems[index]] = [pdfItems[index], pdfItems[index - 1]];
                    renderPdfList();
                }
            });

            const downBtn = document.createElement('button');
            downBtn.type = 'button';
            downBtn.className = 'et-icon-btn';
            downBtn.title = 'Move Down';
            downBtn.disabled = index === pdfItems.length - 1;
            downBtn.innerHTML = '<i class="fas fa-arrow-down"></i>';
            downBtn.addEventListener('click', () => {
                if (index < pdfItems.length - 1) {
                    [pdfItems[index + 1], pdfItems[index]] = [pdfItems[index], pdfItems[index + 1]];
                    renderPdfList();
                }
            });

            const rotBtn = document.createElement('button');
            rotBtn.type = 'button';
            rotBtn.className = 'et-icon-btn';
            rotBtn.title = 'Rotate 90°';
            rotBtn.innerHTML = '<i class="fas fa-rotate-right"></i>';
            rotBtn.addEventListener('click', () => {
                item.rotation = (item.rotation + 90) % 360;
                renderPdfList();
            });

            const delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.className = 'et-icon-btn danger';
            delBtn.title = 'Remove';
            delBtn.innerHTML = '<i class="fas fa-times"></i>';
            delBtn.addEventListener('click', () => {
                pdfItems.splice(index, 1);
                renderPdfList();
            });

            controls.appendChild(upBtn);
            controls.appendChild(downBtn);
            controls.appendChild(rotBtn);
            controls.appendChild(delBtn);

            row.appendChild(img);
            row.appendChild(meta);
            row.appendChild(controls);
            pdfList.appendChild(row);
        });
    }

    if (pdfDropzone && pdfFileInput) {
        pdfDropzone.addEventListener('click', () => pdfFileInput.click());
        pdfDropzone.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                pdfFileInput.click();
            }
        });
        pdfFileInput.addEventListener('change', (e) => {
            addPdfFiles(e.target.files);
            pdfFileInput.value = '';
        });
        pdfDropzone.addEventListener('dragover', (e) => {
            e.preventDefault();
            pdfDropzone.classList.add('dragover');
        });
        pdfDropzone.addEventListener('dragleave', () => pdfDropzone.classList.remove('dragover'));
        pdfDropzone.addEventListener('drop', (e) => {
            e.preventDefault();
            pdfDropzone.classList.remove('dragover');
            addPdfFiles(e.dataTransfer.files);
        });
    }

    if (pdfClearBtn) {
        pdfClearBtn.addEventListener('click', () => {
            pdfItems = [];
            pdfLastSize.textContent = '--';
            clearStatus(pdfStatus);
            renderPdfList();
        });
    }

    function renderItemToJpegBytes(item, quality) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
                const rot = item.rotation % 360;
                const swap = rot === 90 || rot === 270;
                const maxDim = quality <= 0.55 ? 1240 : 1650;
                let w = img.naturalWidth;
                let h = img.naturalHeight;
                if (w > maxDim || h > maxDim) {
                    const ratio = Math.min(maxDim / w, maxDim / h);
                    w = Math.round(w * ratio);
                    h = Math.round(h * ratio);
                }

                const canvas = document.createElement('canvas');
                canvas.width = swap ? h : w;
                canvas.height = swap ? w : h;
                const ctx = canvas.getContext('2d');
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, canvas.width, canvas.height);

                ctx.save();
                ctx.translate(canvas.width / 2, canvas.height / 2);
                ctx.rotate((rot * Math.PI) / 180);
                ctx.drawImage(img, -w / 2, -h / 2, w, h);
                ctx.restore();

                const dataUrl = canvas.toDataURL('image/jpeg', quality);
                const base64 = dataUrl.split(',')[1];
                const binaryStr = atob(base64);
                const bytes = new Uint8Array(binaryStr.length);
                for (let i = 0; i < binaryStr.length; i++) {
                    bytes[i] = binaryStr.charCodeAt(i);
                }
                resolve({ bytes, width: canvas.width, height: canvas.height });
            };
            img.onerror = reject;
            img.src = item.dataUrl;
        });
    }

    /**
     * Build a valid binary PDF 1.4 document embedding JPEG streams directly (DCTDecode).
     * Zero external dependencies, instant execution in any modern browser.
     */
    function buildPdfFromJpegs(pages, pageSizeMode, marginPt) {
        const encoder = new TextEncoder();
        const chunks = [];
        let offset = 0;
        const offsets = [0]; // index 0 unused (free entry)

        function pushText(str) {
            const u8 = encoder.encode(str);
            chunks.push(u8);
            offset += u8.length;
        }

        function pushBytes(u8) {
            chunks.push(u8);
            offset += u8.length;
        }

        function startObj(id) {
            offsets[id] = offset;
            pushText(`${id} 0 obj\n`);
        }

        function endObj() {
            pushText('\nendobj\n');
        }

        // PDF header with binary comment
        pushText('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');

        // Object IDs:
        // 1 = Catalog
        // 2 = Pages
        // For each page i (0..n-1):
        //   imgId     = 3 + i * 3
        //   contentId = 4 + i * 3
        //   pageId    = 5 + i * 3
        const pageObjIds = [];
        for (let i = 0; i < pages.length; i++) {
            pageObjIds.push(5 + i * 3);
        }

        startObj(1);
        pushText('<< /Type /Catalog /Pages 2 0 R >>');
        endObj();

        startObj(2);
        pushText(`<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pages.length} >>`);
        endObj();

        pages.forEach((p, i) => {
            const imgId = 3 + i * 3;
            const contentId = 4 + i * 3;
            const pageId = 5 + i * 3;

            // Compute page dimensions in PDF points (1 pt = 1/72 in)
            let pageW = 595.28; // A4 Portrait
            let pageH = 841.89;
            if (pageSizeMode === 'a4-landscape') {
                pageW = 841.89;
                pageH = 595.28;
            } else if (pageSizeMode === 'fit') {
                pageW = Math.max(200, p.width * 0.75);
                pageH = Math.max(200, p.height * 0.75);
            }

            const availW = Math.max(20, pageW - marginPt * 2);
            const availH = Math.max(20, pageH - marginPt * 2);
            const scale = Math.min(availW / p.width, availH / p.height);
            const drawW = p.width * scale;
            const drawH = p.height * scale;
            const x = (pageW - drawW) / 2;
            const y = (pageH - drawH) / 2;

            // Image XObject
            startObj(imgId);
            pushText(
                `<< /Type /XObject /Subtype /Image /Width ${p.width} /Height ${p.height} ` +
                `/ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.bytes.length} >>\nstream\n`
            );
            pushBytes(p.bytes);
            pushText('\nendstream');
            endObj();

            // Content stream
            const streamStr = `q\n${drawW.toFixed(2)} 0 0 ${drawH.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)} cm\n/Im0 Do\nQ\n`;
            const streamBytes = encoder.encode(streamStr);
            startObj(contentId);
            pushText(`<< /Length ${streamBytes.length} >>\nstream\n`);
            pushBytes(streamBytes);
            pushText('endstream');
            endObj();

            // Page object
            startObj(pageId);
            pushText(
                `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW.toFixed(2)} ${pageH.toFixed(2)}] ` +
                `/Resources << /XObject << /Im0 ${imgId} 0 R >> >> /Contents ${contentId} 0 R >>`
            );
            endObj();
        });

        // Cross-reference table
        const xrefOffset = offset;
        const totalObjs = 2 + pages.length * 3;
        pushText(`xref\n0 ${totalObjs + 1}\n`);
        pushText('0000000000 65535 f \n');
        for (let id = 1; id <= totalObjs; id++) {
            const offStr = String(offsets[id]).padStart(10, '0');
            pushText(`${offStr} 00000 n \n`);
        }

        pushText(`trailer\n<< /Size ${totalObjs + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);

        return new Blob(chunks, { type: 'application/pdf' });
    }

    if (pdfGenerateBtn) {
        pdfGenerateBtn.addEventListener('click', async () => {
            if (!pdfItems.length) return;
            pdfGenerateBtn.disabled = true;
            showStatus(pdfStatus, 'ok', 'PDF तैयार हो रही है, कृपया 1 सेकंड प्रतीक्षा करें...');

            try {
                const quality = parseFloat(pdfQualitySelect.value) || 0.72;
                const pageSizeMode = pdfPageSizeSelect.value;
                const marginPt = parseInt(pdfMarginSelect.value, 10) || 0;

                const renderedPages = [];
                for (let i = 0; i < pdfItems.length; i++) {
                    renderedPages.push(await renderItemToJpegBytes(pdfItems[i], quality));
                }

                const pdfBlob = buildPdfFromJpegs(renderedPages, pageSizeMode, marginPt);
                const url = URL.createObjectURL(pdfBlob);

                const rawName = (pdfFilenameInput.value || 'documents-pavan-digital').trim().replace(/[^a-zA-Z0-9_-]/g, '-');
                const a = document.createElement('a');
                a.href = url;
                a.download = (rawName || 'documents') + '.pdf';
                document.body.appendChild(a);
                a.click();
                a.remove();
                setTimeout(() => URL.revokeObjectURL(url), 5000);

                pdfLastSize.textContent = formatKB(pdfBlob.size);
                showStatus(pdfStatus, 'ok', `PDF सफलतापूर्वक डाउनलोड हो गई! (${pdfItems.length} पेज · ${formatKB(pdfBlob.size)})`);
            } catch (err) {
                console.error('PDF build error:', err);
                showStatus(pdfStatus, 'err', 'PDF बनाने में त्रुटि आई। कृपया दूसरी इमेज के साथ प्रयास करें।');
            } finally {
                pdfGenerateBtn.disabled = pdfItems.length === 0;
            }
        });
    }
})();
