/* ============================================================================
   Pavan Digital Service - Client-Side PDF Merge & Smart KB Compressor Engine
   Uses pdf-lib (Lossless Merge & Build) + pdf.js (Smart Target KB Optimization)
   ============================================================================ */
(function () {
    'use strict';

    // Configure pdf.js worker
    if (window.pdfjsLib && window.pdfjsLib.GlobalWorkerOptions) {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc =
            'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
    }

    function formatBytes(bytes) {
        if (!bytes && bytes !== 0) return '--';
        if (bytes < 1024) return bytes + ' B';
        const kb = bytes / 1024;
        if (kb < 1024) return kb.toFixed(1) + ' KB';
        return (kb / 1024).toFixed(2) + ' MB';
    }

    function triggerDownload(bytes, filename) {
        const blob = new Blob([bytes], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename.endsWith('.pdf') ? filename : filename + '.pdf';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 2000);
    }

    /* ========================================================================
       TAB SWITCHING (#compress / #merge)
       ======================================================================== */
    const tabBtns = document.querySelectorAll('.pt-tab-btn');
    const panels = {
        compress: document.getElementById('panel-compress'),
        merge: document.getElementById('panel-merge')
    };

    function activateTab(tabName, updateHash) {
        const valid = tabName === 'merge' ? 'merge' : 'compress';
        tabBtns.forEach((btn) => {
            const active = btn.dataset.tab === valid;
            btn.classList.toggle('active', active);
            btn.setAttribute('aria-selected', String(active));
        });
        Object.keys(panels).forEach((k) => {
            panels[k].classList.toggle('active', k === valid);
        });
        if (updateHash && window.history && window.history.replaceState) {
            window.history.replaceState(null, '', '#' + valid);
        }
    }

    tabBtns.forEach((btn) => {
        btn.addEventListener('click', () => activateTab(btn.dataset.tab, true));
    });

    function initHash() {
        const h = (window.location.hash || '').replace(/^#/, '').toLowerCase();
        if (h === 'merge' || h === 'compress') {
            activateTab(h, false);
        }
    }
    window.addEventListener('hashchange', initHash);
    initHash();

    /* ========================================================================
       TOOL 1: SMART TARGET-KB PDF COMPRESSOR (Under 150KB / 200KB / 300KB)
       ======================================================================== */
    const cpDropzone = document.getElementById('cp-dropzone');
    const cpDropTitle = document.getElementById('cp-drop-title');
    const cpFileInput = document.getElementById('cp-file-input');
    const cpPresetBtns = document.querySelectorAll('#cp-presets .pt-preset-btn');
    const cpTargetKbInput = document.getElementById('cp-target-kb');
    const cpModeSelect = document.getElementById('cp-mode');
    const cpGrayscaleCheck = document.getElementById('cp-grayscale');
    const cpRunBtn = document.getElementById('cp-run-btn');
    const cpResetBtn = document.getElementById('cp-reset-btn');
    const cpDownloadBtn = document.getElementById('cp-download-btn');

    const cpFileNameEl = document.getElementById('cp-file-name');
    const cpPageCountEl = document.getElementById('cp-page-count');
    const cpOrigSizeEl = document.getElementById('cp-orig-size');
    const cpOutSizeEl = document.getElementById('cp-out-size');
    const cpSavedPctEl = document.getElementById('cp-saved-pct');
    const cpProgressWrap = document.getElementById('cp-progress-wrap');
    const cpProgressFill = document.getElementById('cp-progress-fill');
    const cpStatusEl = document.getElementById('cp-status');

    let cpSourceFile = null;
    let cpSourceBytes = null;
    let cpPageCount = 0;
    let cpOutputBytes = null;
    let cpBusy = false;

    function setCpStatus(msg, type) {
        cpStatusEl.textContent = msg;
        cpStatusEl.className = 'pt-status' + (type ? ' ' + type : '');
    }

    function setCpProgress(pct) {
        if (pct === null) {
            cpProgressWrap.classList.remove('show');
            cpProgressFill.style.width = '0%';
        } else {
            cpProgressWrap.classList.add('show');
            cpProgressFill.style.width = Math.max(4, Math.min(100, Math.round(pct))) + '%';
        }
    }

    async function loadCompressFile(file) {
        if (!file || (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf')) {
            setCpStatus('कृपया केवल मान्य PDF (.pdf) फाइल ही चुनें।', 'err');
            return;
        }
        if (file.size > 25 * 1024 * 1024) {
            setCpStatus('फाइल 25MB से बड़ी है। कृपया 25MB से छोटी PDF चुनें।', 'err');
            return;
        }

        try {
            setCpStatus('PDF पढ़ी जा रही है...', '');
            const buf = await file.arrayBuffer();
            const rawBytes = new Uint8Array(buf);

            // Inspect page count with pdf.js
            const loadingTask = window.pdfjsLib.getDocument({ data: rawBytes.slice() });
            const pdfDoc = await loadingTask.promise;
            cpPageCount = pdfDoc.numPages;
            await pdfDoc.destroy();

            cpSourceFile = file;
            cpSourceBytes = rawBytes;
            cpOutputBytes = null;

            cpDropTitle.textContent = 'चयनित PDF: ' + file.name;
            cpFileNameEl.textContent = file.name.length > 26 ? file.name.slice(0, 23) + '...' : file.name;
            cpPageCountEl.textContent = String(cpPageCount);
            cpOrigSizeEl.textContent = formatBytes(file.size);
            cpOutSizeEl.textContent = '--';
            cpSavedPctEl.textContent = '--';
            cpRunBtn.disabled = false;
            cpDownloadBtn.disabled = true;
            setCpProgress(null);
            setCpStatus('PDF लोड हो गई (' + cpPageCount + ' पेज) — अब Compress PDF Now दबाएं।', '');
        } catch (_err) {
            cpSourceFile = null;
            cpSourceBytes = null;
            cpRunBtn.disabled = true;
            setCpStatus('यह PDF पढ़ी नहीं जा सकी (संभवतः पासवर्ड से लॉक है)। कृपया अनलॉक PDF चुनें।', 'err');
        }
    }

    async function renderPagesAtScale(pdfDoc, scale, grayscale, onProgress) {
        const canvases = [];
        const total = pdfDoc.numPages;
        for (let i = 1; i <= total; i++) {
            const page = await pdfDoc.getPage(i);
            const viewport = page.getViewport({ scale: scale });
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(viewport.width));
            canvas.height = Math.max(1, Math.round(viewport.height));
            const ctx = canvas.getContext('2d', { alpha: false });

            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            await page.render({ canvasContext: ctx, viewport: viewport }).promise;

            if (grayscale) {
                const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const d = imgData.data;
                for (let p = 0; p < d.length; p += 4) {
                    const lum = Math.round(0.299 * d[p] + 0.587 * d[p + 1] + 0.114 * d[p + 2]);
                    d[p] = lum;
                    d[p + 1] = lum;
                    d[p + 2] = lum;
                }
                ctx.putImageData(imgData, 0, 0);
            }

            // Store original PDF page size in points (72 dpi) so printed physical size stays true!
            const baseVp = page.getViewport({ scale: 1 });
            canvases.push({ canvas: canvas, ptWidth: baseVp.width, ptHeight: baseVp.height });
            if (onProgress) onProgress(i, total);
        }
        return canvases;
    }

    function canvasToJpegBytes(canvas, quality) {
        return new Promise((resolve, reject) => {
            canvas.toBlob((blob) => {
                if (!blob) {
                    reject(new Error('Canvas JPEG encode failed'));
                    return;
                }
                blob.arrayBuffer().then((buf) => resolve(new Uint8Array(buf))).catch(reject);
            }, 'image/jpeg', quality);
        });
    }

    async function buildPdfFromCanvases(renderedPages, jpegQuality) {
        const outDoc = await window.PDFLib.PDFDocument.create();
        for (const item of renderedPages) {
            const jpgBytes = await canvasToJpegBytes(item.canvas, jpegQuality);
            const jpgImage = await outDoc.embedJpg(jpgBytes);
            const page = outDoc.addPage([item.ptWidth, item.ptHeight]);
            page.drawImage(jpgImage, {
                x: 0,
                y: 0,
                width: item.ptWidth,
                height: item.ptHeight
            });
        }
        return outDoc.save({ useObjectStreams: true });
    }

    async function runCompression() {
        if (!cpSourceBytes || cpBusy) return;
        if (!window.PDFLib || !window.pdfjsLib) {
            setCpStatus('PDF लाइब्रेरी लोड नहीं हो सकी — कृपया इंटरनेट कनेक्शन जांचकर पेज रीलोड करें।', 'err');
            return;
        }

        cpBusy = true;
        cpRunBtn.disabled = true;
        cpDownloadBtn.disabled = true;
        setCpProgress(6);

        const targetKb = Math.max(40, parseInt(cpTargetKbInput.value, 10) || 200);
        const targetBytes = targetKb * 1024;
        const mode = cpModeSelect.value;
        const grayscale = cpGrayscaleCheck.checked;

        let pdfDoc = null;
        try {
            setCpStatus('PDF पेजों को ऑप्टिमाइज़ किया जा रहा है...', '');
            const loadingTask = window.pdfjsLib.getDocument({ data: cpSourceBytes.slice() });
            pdfDoc = await loadingTask.promise;

            // Choose scale ladder based on mode and page count
            let scales;
            if (mode === 'balanced') {
                scales = [1.5, 1.25, 1.0];
            } else if (mode === 'extreme') {
                scales = [1.1, 0.9, 0.72, 0.58];
            } else {
                // Smart target KB mode
                scales = pdfDoc.numPages <= 2 ? [1.5, 1.2, 0.95, 0.75, 0.6] : [1.25, 1.0, 0.82, 0.65, 0.52];
            }

            let bestBytes = null;
            let hitTarget = false;

            for (let sIdx = 0; sIdx < scales.length; sIdx++) {
                const scale = scales[sIdx];
                const progressBase = 10 + (sIdx / scales.length) * 75;
                setCpStatus('पास ' + (sIdx + 1) + '/' + scales.length + ': रिज़ॉल्यूशन ऑप्टिमाइज़ हो रहा है...', '');

                const rendered = await renderPagesAtScale(pdfDoc, scale, grayscale, (done, total) => {
                    setCpProgress(progressBase + (done / total) * (65 / scales.length));
                });

                // Try highest reasonable JPEG quality first at this scale
                const highBytes = await buildPdfFromCanvases(rendered, 0.78);
                if (!bestBytes || highBytes.byteLength < bestBytes.byteLength) {
                    bestBytes = highBytes;
                }

                if (highBytes.byteLength <= targetBytes) {
                    bestBytes = highBytes;
                    hitTarget = true;
                    break;
                }

                // Check low-end JPEG quality at this scale before doing binary search
                const lowBytes = await buildPdfFromCanvases(rendered, 0.30);
                if (lowBytes.byteLength < bestBytes.byteLength) {
                    bestBytes = lowBytes;
                }

                if (lowBytes.byteLength <= targetBytes) {
                    // Binary search JPEG quality between 0.30 and 0.78 to maximize readability under targetBytes!
                    let lo = 0.30;
                    let hi = 0.78;
                    let bestUnder = lowBytes;
                    for (let iter = 0; iter < 4; iter++) {
                        const mid = (lo + hi) / 2;
                        const testBytes = await buildPdfFromCanvases(rendered, mid);
                        if (testBytes.byteLength <= targetBytes) {
                            bestUnder = testBytes;
                            lo = mid;
                        } else {
                            hi = mid;
                        }
                    }
                    bestBytes = bestUnder;
                    hitTarget = true;
                    break;
                }
            }

            await pdfDoc.destroy();
            pdfDoc = null;

            // If original file was already smaller than our best compressed output, keep original
            if (bestBytes && bestBytes.byteLength >= cpSourceBytes.byteLength) {
                bestBytes = cpSourceBytes;
            }

            cpOutputBytes = bestBytes;
            setCpProgress(100);

            const origLen = cpSourceFile.size;
            const outLen = cpOutputBytes.byteLength;
            const savedPct = origLen > 0 ? Math.max(0, Math.round(((origLen - outLen) / origLen) * 100)) : 0;

            cpOutSizeEl.textContent = formatBytes(outLen);
            cpSavedPctEl.textContent = savedPct > 0 ? '-' + savedPct + '% छोटा' : '0% (पहले से ऑप्टिमाइज़्ड)';
            cpDownloadBtn.disabled = false;

            if (outLen <= targetBytes || hitTarget) {
                setCpStatus('तैयार! आपकी PDF ' + formatBytes(outLen) + ' में सफलतापूर्वक कंप्रेस हो गई (Target: ' + targetKb + ' KB)।', 'ok');
            } else {
                setCpStatus('कंप्रेस पूरा (' + formatBytes(outLen) + ')। और छोटा करने के लिए Grayscale चालू करें या Extreme मोड चुनें।', 'ok');
            }
        } catch (_err) {
            setCpStatus('कंप्रेस करते समय त्रुटि आई। कृपया जांचें कि PDF सुरक्षित/अनलॉक है और पुनः प्रयास करें।', 'err');
            setCpProgress(null);
        } finally {
            if (pdfDoc) {
                try { await pdfDoc.destroy(); } catch (_e) {}
            }
            cpBusy = false;
            cpRunBtn.disabled = !cpSourceBytes;
        }
    }

    // Compress event listeners
    cpDropzone.addEventListener('click', () => cpFileInput.click());
    cpDropzone.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            cpFileInput.click();
        }
    });
    cpFileInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) loadCompressFile(e.target.files[0]);
    });
    cpDropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        cpDropzone.classList.add('dragover');
    });
    cpDropzone.addEventListener('dragleave', () => cpDropzone.classList.remove('dragover'));
    cpDropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        cpDropzone.classList.remove('dragover');
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
            loadCompressFile(e.dataTransfer.files[0]);
        }
    });

    cpPresetBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            cpPresetBtns.forEach((b) => b.classList.toggle('active', b === btn));
            cpTargetKbInput.value = btn.dataset.kb || '200';
        });
    });

    cpTargetKbInput.addEventListener('input', () => {
        const val = cpTargetKbInput.value;
        cpPresetBtns.forEach((b) => b.classList.toggle('active', b.dataset.kb === val));
    });

    cpRunBtn.addEventListener('click', runCompression);

    cpDownloadBtn.addEventListener('click', () => {
        if (!cpOutputBytes || !cpSourceFile) return;
        const base = cpSourceFile.name.replace(/\.pdf$/i, '');
        triggerDownload(cpOutputBytes, base + '-compressed-' + Math.round(cpOutputBytes.byteLength / 1024) + 'kb.pdf');
    });

    cpResetBtn.addEventListener('click', () => {
        cpSourceFile = null;
        cpSourceBytes = null;
        cpOutputBytes = null;
        cpPageCount = 0;
        cpFileInput.value = '';
        cpDropTitle.textContent = 'कंप्रेस करने के लिए PDF फाइल चुनें (Click या Drop)';
        cpFileNameEl.textContent = '--';
        cpPageCountEl.textContent = '--';
        cpOrigSizeEl.textContent = '--';
        cpOutSizeEl.textContent = '--';
        cpSavedPctEl.textContent = '--';
        cpTargetKbInput.value = '200';
        cpModeSelect.value = 'target';
        cpGrayscaleCheck.checked = false;
        cpPresetBtns.forEach((b) => b.classList.toggle('active', b.dataset.kb === '200'));
        cpRunBtn.disabled = true;
        cpDownloadBtn.disabled = true;
        setCpProgress(null);
        setCpStatus('बाईं ओर से कोई PDF चुनें और Compress बटन दबाएं।', '');
    });

    /* ========================================================================
       TOOL 2: MERGE MULTIPLE PDF FILES (LOSSLESS ORDERING)
       ======================================================================== */
    const mgDropzone = document.getElementById('mg-dropzone');
    const mgFileInput = document.getElementById('mg-file-input');
    const mgFileListEl = document.getElementById('mg-file-list');
    const mgEmptyMsg = document.getElementById('mg-empty-msg');
    const mgFilenameInput = document.getElementById('mg-filename');
    const mgFilesCountEl = document.getElementById('mg-files-count');
    const mgPagesCountEl = document.getElementById('mg-pages-count');
    const mgInputSizeEl = document.getElementById('mg-input-size');
    const mgOutputSizeEl = document.getElementById('mg-output-size');
    const mgStatusEl = document.getElementById('mg-status');
    const mgRunBtn = document.getElementById('mg-run-btn');
    const mgClearBtn = document.getElementById('mg-clear-btn');

    let mergeQueue = []; // { id, name, size, pages, bytes }
    let mgBusy = false;

    function setMgStatus(msg, type) {
        mgStatusEl.textContent = msg;
        mgStatusEl.className = 'pt-status' + (type ? ' ' + type : '');
    }

    function renderMergeQueue() {
        mgFileListEl.innerHTML = '';
        mgEmptyMsg.style.display = mergeQueue.length === 0 ? 'block' : 'none';

        let totalPages = 0;
        let totalBytes = 0;

        mergeQueue.forEach((item, idx) => {
            totalPages += item.pages;
            totalBytes += item.size;

            const li = document.createElement('li');
            li.className = 'pt-file-row';

            const info = document.createElement('div');
            info.className = 'pt-file-info';

            const nameEl = document.createElement('div');
            nameEl.className = 'pt-file-name';
            nameEl.textContent = (idx + 1) + '. ' + item.name;

            const metaEl = document.createElement('div');
            metaEl.className = 'pt-file-meta pt-mono';
            metaEl.textContent = item.pages + (item.pages === 1 ? ' Page' : ' Pages') + ' · ' + formatBytes(item.size);

            info.appendChild(nameEl);
            info.appendChild(metaEl);

            const btns = document.createElement('div');
            btns.className = 'pt-row-btns';

            const upBtn = document.createElement('button');
            upBtn.type = 'button';
            upBtn.className = 'pt-icon-btn';
            upBtn.title = 'ऊपर ले जाएं';
            upBtn.setAttribute('aria-label', 'Move up');
            upBtn.disabled = idx === 0;
            upBtn.innerHTML = '<i class="fas fa-arrow-up"></i>';
            upBtn.addEventListener('click', () => {
                if (idx > 0) {
                    const tmp = mergeQueue[idx - 1];
                    mergeQueue[idx - 1] = mergeQueue[idx];
                    mergeQueue[idx] = tmp;
                    renderMergeQueue();
                }
            });

            const downBtn = document.createElement('button');
            downBtn.type = 'button';
            downBtn.className = 'pt-icon-btn';
            downBtn.title = 'नीचे ले जाएं';
            downBtn.setAttribute('aria-label', 'Move down');
            downBtn.disabled = idx === mergeQueue.length - 1;
            downBtn.innerHTML = '<i class="fas fa-arrow-down"></i>';
            downBtn.addEventListener('click', () => {
                if (idx < mergeQueue.length - 1) {
                    const tmp = mergeQueue[idx + 1];
                    mergeQueue[idx + 1] = mergeQueue[idx];
                    mergeQueue[idx] = tmp;
                    renderMergeQueue();
                }
            });

            const delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.className = 'pt-icon-btn danger';
            delBtn.title = 'हटाएं';
            delBtn.setAttribute('aria-label', 'Remove file');
            delBtn.innerHTML = '<i class="fas fa-times"></i>';
            delBtn.addEventListener('click', () => {
                mergeQueue = mergeQueue.filter((f) => f.id !== item.id);
                renderMergeQueue();
            });

            btns.appendChild(upBtn);
            btns.appendChild(downBtn);
            btns.appendChild(delBtn);

            li.appendChild(info);
            li.appendChild(btns);
            mgFileListEl.appendChild(li);
        });

        mgFilesCountEl.textContent = String(mergeQueue.length);
        mgPagesCountEl.textContent = String(totalPages);
        mgInputSizeEl.textContent = mergeQueue.length > 0 ? formatBytes(totalBytes) : '--';
        mgRunBtn.disabled = mergeQueue.length < 2 || mgBusy;
        mgClearBtn.disabled = mergeQueue.length === 0 || mgBusy;

        if (mergeQueue.length === 0) {
            mgOutputSizeEl.textContent = '--';
            setMgStatus('कम से कम 2 PDF फाइलें जोड़ें, फिर Merge बटन दबाएं।', '');
        } else if (mergeQueue.length === 1) {
            setMgStatus('1 PDF जोड़ी गई है — मर्ज करने के लिए कम से कम 1 और PDF चुनें।', '');
        } else {
            setMgStatus(mergeQueue.length + ' PDF फाइलें (' + totalPages + ' पेज) मर्ज करने के लिए तैयार हैं।', '');
        }
    }

    async function addMergeFiles(fileList) {
        if (!window.PDFLib) {
            setMgStatus('PDF लाइब्रेरी लोड नहीं हुई — कृपया पेज रीलोड करें।', 'err');
            return;
        }
        const files = Array.from(fileList || []);
        let skipped = 0;

        for (const file of files) {
            if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
                skipped++;
                continue;
            }
            try {
                const buf = await file.arrayBuffer();
                const bytes = new Uint8Array(buf);
                const doc = await window.PDFLib.PDFDocument.load(bytes);
                mergeQueue.push({
                    id: 'mg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
                    name: file.name,
                    size: file.size,
                    pages: doc.getPageCount(),
                    bytes: bytes
                });
            } catch (_err) {
                skipped++;
            }
        }

        renderMergeQueue();
        if (skipped > 0) {
            setMgStatus(skipped + ' फाइल जोड़ी नहीं जा सकी (अमान्य या पासवर्ड लॉक PDF)।', 'err');
        }
    }

    async function runMerge() {
        if (mergeQueue.length < 2 || mgBusy) return;
        mgBusy = true;
        mgRunBtn.disabled = true;
        setMgStatus('सभी PDF फाइलें जोड़ी जा रही हैं...', '');

        try {
            const merged = await window.PDFLib.PDFDocument.create();
            for (const item of mergeQueue) {
                const src = await window.PDFLib.PDFDocument.load(item.bytes);
                const copied = await merged.copyPages(src, src.getPageIndices());
                copied.forEach((p) => merged.addPage(p));
            }
            const outBytes = await merged.save({ useObjectStreams: true });
            const fname = (mgFilenameInput.value || 'merged-documents').trim().replace(/[^a-zA-Z0-9._-]+/g, '-');
            triggerDownload(outBytes, fname);

            mgOutputSizeEl.textContent = formatBytes(outBytes.byteLength);
            setMgStatus('सफलतापूर्वक मर्ज हो गई (' + formatBytes(outBytes.byteLength) + ') — फाइल डाउनलोड शुरू हो गया है।', 'ok');
        } catch (_err) {
            setMgStatus('PDF मर्ज करते समय त्रुटि आई। कृपया फाइलों की जांच करें।', 'err');
        } finally {
            mgBusy = false;
            mgRunBtn.disabled = mergeQueue.length < 2;
        }
    }

    mgDropzone.addEventListener('click', () => mgFileInput.click());
    mgDropzone.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            mgFileInput.click();
        }
    });
    mgFileInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files.length) {
            addMergeFiles(e.target.files);
            mgFileInput.value = '';
        }
    });
    mgDropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        mgDropzone.classList.add('dragover');
    });
    mgDropzone.addEventListener('dragleave', () => mgDropzone.classList.remove('dragover'));
    mgDropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        mgDropzone.classList.remove('dragover');
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
            addMergeFiles(e.dataTransfer.files);
        }
    });

    mgRunBtn.addEventListener('click', runMerge);
    mgClearBtn.addEventListener('click', () => {
        mergeQueue = [];
        renderMergeQueue();
    });
})();
