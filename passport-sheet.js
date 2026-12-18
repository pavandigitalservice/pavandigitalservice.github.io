/* ============================================================================
   Pavan Digital Service - Passport Photo Sheet Maker Engine (300 DPI Canvas)
   100% Client-Side | A4 & 4x6 Paper | Indian 35x45mm / Visa / Stamp Sizes
   ============================================================================ */
(function () {
    'use strict';

    const DPI = 300;
    const MM_TO_PX = DPI / 25.4;

    const PAPERS = {
        '4x6-portrait':  { label: '4×6 in (3×3)', wMm: 101.6, hMm: 152.4, marginMm: 2.5 },
        '4x6-landscape': { label: '4×6 in (L)',   wMm: 152.4, hMm: 101.6, marginMm: 2.5 },
        'a4-portrait':   { label: 'A4 (210×297)', wMm: 210,   hMm: 297,   marginMm: 3 },
        'a4-landscape':  { label: 'A4 (297×210)', wMm: 297,   hMm: 210,   marginMm: 3 }
    };

    const PHOTO_SIZES = {
        '35x45': { label: '35×45 mm', wMm: 35, hMm: 45 },
        '32x42': { label: '32×42 mm (6×6)', wMm: 32, hMm: 42 },
        '51x51': { label: '51×51 mm', wMm: 51, hMm: 51 },
        '30x40': { label: '30×40 mm', wMm: 30, hMm: 40 },
        '25x30': { label: '25×30 mm', wMm: 25, hMm: 30 }
    };

    const QUICK_PRESETS = {
        '4x6-9': { paper: '4x6-portrait', photo: '35x45', copies: 9,  gap: 2 },
        '4x6-6': { paper: '4x6-portrait', photo: '35x45', copies: 6,  gap: 2 },
        'a4-12': { paper: 'a4-portrait',  photo: '32x42', copies: 12, gap: 2 },
        'a4-36': { paper: 'a4-portrait',  photo: '32x42', copies: 36, gap: 2 }
    };

    /* ---- State ---- */
    let loadedImage = null;
    let fileNameBase = 'passport-sheet';

    /* ---- DOM Refs ---- */
    const dropzone = document.getElementById('ps-dropzone');
    const dropTitle = document.getElementById('ps-drop-title');
    const fileInput = document.getElementById('ps-file-input');
    const changePhotoBtn = document.getElementById('ps-change-photo-btn');
    const presetBtns = document.querySelectorAll('#ps-presets .ps-preset-btn');

    const paperSelect = document.getElementById('ps-paper');
    const photoSizeSelect = document.getElementById('ps-photo-size');
    const copiesInput = document.getElementById('ps-copies');
    const copiesVal = document.getElementById('ps-copies-val');
    const gapInput = document.getElementById('ps-gap');
    const gapVal = document.getElementById('ps-gap-val');

    const zoomInput = document.getElementById('ps-zoom');
    const zoomVal = document.getElementById('ps-zoom-val');
    const panXInput = document.getElementById('ps-pan-x');
    const panXVal = document.getElementById('ps-pan-x-val');
    const panYInput = document.getElementById('ps-pan-y');
    const panYVal = document.getElementById('ps-pan-y-val');
    const brightInput = document.getElementById('ps-brightness');
    const brightVal = document.getElementById('ps-brightness-val');
    const contrastInput = document.getElementById('ps-contrast');
    const contrastVal = document.getElementById('ps-contrast-val');

    const borderSelect = document.getElementById('ps-border');
    const borderColorSelect = document.getElementById('ps-border-color');
    const cropMarksToggle = document.getElementById('ps-crop-marks');
    const dopToggle = document.getElementById('ps-dop-toggle');
    const dopFields = document.getElementById('ps-dop-fields');
    const dopNameInput = document.getElementById('ps-dop-name');
    const dopDateInput = document.getElementById('ps-dop-date');
    const resetBtn = document.getElementById('ps-reset-btn');

    const canvas = document.getElementById('ps-preview-canvas');
    const ctx = canvas.getContext('2d');
    const printImg = document.getElementById('ps-print-img');
    const statusNote = document.getElementById('ps-status-note');

    const specPaper = document.getElementById('ps-spec-paper');
    const specPhoto = document.getElementById('ps-spec-photo');
    const specCopies = document.getElementById('ps-spec-copies');
    const specRes = document.getElementById('ps-spec-res');

    const dlJpgBtn = document.getElementById('ps-dl-jpg');
    const dlPngBtn = document.getElementById('ps-dl-png');
    const printBtn = document.getElementById('ps-print-btn');

    /* ---- Set Today's Date for DOP Default ---- */
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, '0');
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const yyyy = now.getFullYear();
    dopDateInput.value = dd + '-' + mm + '-' + yyyy;

    /* ---- Grid Math ---- */
    function computeGrid() {
        const paperKey = paperSelect.value;
        const photoKey = photoSizeSelect.value;
        const paper = PAPERS[paperKey] || PAPERS['4x6-portrait'];
        const basePhoto = PHOTO_SIZES[photoKey] || PHOTO_SIZES['35x45'];
        const rawGap = parseFloat(gapInput.value);
        const gapMm = Number.isFinite(rawGap) ? rawGap : 2;

        const usableW = paper.wMm - paper.marginMm * 2;
        const usableH = paper.hMm - paper.marginMm * 2;

        const isA4 = paperKey.startsWith('a4');
        const cols = isA4 ? 6 : 3;
        const rows = isA4 ? 6 : 3;
        const maxCopies = cols * rows; // 36 for A4, 9 for 4x6

        const maxTileW = (usableW - (cols - 1) * gapMm) / cols;
        const maxTileH = (usableH - (rows - 1) * gapMm) / rows;

        let photoW = basePhoto.wMm;
        let photoH = basePhoto.hMm;
        let photoLabel = basePhoto.label;

        if (photoW > maxTileW || photoH > maxTileH) {
            const scale = Math.min(maxTileW / photoW, maxTileH / photoH);
            photoW = Math.floor(photoW * scale * 10) / 10;
            photoH = Math.floor(photoH * scale * 10) / 10;
            photoLabel = photoW + '×' + photoH + ' mm (' + cols + '/row)';
        }

        return {
            paper,
            photo: { label: photoLabel, wMm: photoW, hMm: photoH },
            gapMm,
            cols,
            rows,
            maxCopies
        };
    }

    function syncCopiesBounds(preferredCopies) {
        const grid = computeGrid();
        copiesInput.max = String(grid.maxCopies);
        let target = typeof preferredCopies === 'number' ? preferredCopies : parseInt(copiesInput.value, 10) || grid.maxCopies;
        if (target > grid.maxCopies) target = grid.maxCopies;
        if (target < 1) target = 1;
        copiesInput.value = String(target);
        copiesVal.textContent = String(target);
        return { ...grid, copies: target };
    }

    /* ---- Build Single Framed Photo Tile (Offscreen Canvas) ---- */
    function buildSingleTile(tileW, tileH) {
        const tile = document.createElement('canvas');
        tile.width = tileW;
        tile.height = tileH;
        const tctx = tile.getContext('2d');

        // Crisp white base
        tctx.fillStyle = '#ffffff';
        tctx.fillRect(0, 0, tileW, tileH);

        const showDop = dopToggle.checked;
        const dopStripH = showDop ? Math.round(tileH * 0.16) : 0;
        const imgAreaH = tileH - dopStripH;

        if (loadedImage) {
            const zoom = (parseFloat(zoomInput.value) || 100) / 100;
            const panX = (parseFloat(panXInput.value) || 0) / 100;
            const panY = (parseFloat(panYInput.value) || 0) / 100;
            const bright = parseFloat(brightInput.value) || 100;
            const contrast = parseFloat(contrastInput.value) || 100;

            // Cover fit inside imgArea
            const imgAspect = loadedImage.naturalWidth / loadedImage.naturalHeight;
            const boxAspect = tileW / imgAreaH;

            let drawW, drawH;
            if (imgAspect > boxAspect) {
                drawH = imgAreaH * zoom;
                drawW = drawH * imgAspect;
            } else {
                drawW = tileW * zoom;
                drawH = drawW / imgAspect;
            }

            const dx = (tileW - drawW) / 2 + panX * tileW * 0.65;
            const dy = (imgAreaH - drawH) / 2 + panY * imgAreaH * 0.65;

            tctx.save();
            tctx.beginPath();
            tctx.rect(0, 0, tileW, imgAreaH);
            tctx.clip();
            tctx.filter = 'brightness(' + bright + '%) contrast(' + contrast + '%)';
            tctx.drawImage(loadedImage, dx, dy, drawW, drawH);
            tctx.restore();
        } else {
            // Clean architectural blueprint placeholder silhouette when no photo uploaded yet
            tctx.fillStyle = '#eff6ff';
            tctx.fillRect(0, 0, tileW, imgAreaH);

            // Subtle head & shoulders guide silhouette
            tctx.fillStyle = '#bfdbfe';
            const cx = tileW / 2;
            const headR = tileW * 0.19;
            tctx.beginPath();
            tctx.arc(cx, imgAreaH * 0.38, headR, 0, Math.PI * 2);
            tctx.fill();

            tctx.beginPath();
            tctx.ellipse(cx, imgAreaH * 0.88, tileW * 0.35, imgAreaH * 0.28, 0, Math.PI, Math.PI * 2);
            tctx.fill();

            tctx.fillStyle = '#1e40af';
            tctx.font = '600 ' + Math.max(14, Math.round(tileW * 0.07)) + 'px "DM Sans", sans-serif';
            tctx.textAlign = 'center';
            tctx.textBaseline = 'middle';
            tctx.fillText('PHOTO', cx, imgAreaH * 0.38);
        }

        // Optional Name & Date of Photo Strip
        if (showDop) {
            tctx.fillStyle = '#ffffff';
            tctx.fillRect(0, imgAreaH, tileW, dopStripH);
            tctx.strokeStyle = '#cbd5e1';
            tctx.lineWidth = Math.max(1, Math.round(tileW * 0.004));
            tctx.beginPath();
            tctx.moveTo(0, imgAreaH);
            tctx.lineTo(tileW, imgAreaH);
            tctx.stroke();

            const nameTxt = (dopNameInput.value || 'CANDIDATE NAME').trim().toUpperCase();
            const dateTxt = (dopDateInput.value || '').trim();
            tctx.fillStyle = '#0f172a';
            tctx.textAlign = 'center';
            tctx.textBaseline = 'middle';

            if (dateTxt) {
                const fontSz = Math.max(12, Math.round(dopStripH * 0.38));
                tctx.font = '700 ' + fontSz + 'px Arial, sans-serif';
                tctx.fillText(nameTxt, tileW / 2, imgAreaH + dopStripH * 0.32, tileW - 14);
                tctx.font = '600 ' + Math.round(fontSz * 0.9) + 'px Arial, sans-serif';
                tctx.fillText('DOP: ' + dateTxt, tileW / 2, imgAreaH + dopStripH * 0.74, tileW - 14);
            } else {
                const fontSz = Math.max(14, Math.round(dopStripH * 0.44));
                tctx.font = '700 ' + fontSz + 'px Arial, sans-serif';
                tctx.fillText(nameTxt, tileW / 2, imgAreaH + dopStripH * 0.52, tileW - 14);
            }
        }

        // Photo Border
        const borderLevel = parseInt(borderSelect.value, 10) || 0;
        if (borderLevel > 0) {
            const strokePx = borderLevel * 3; // Scaled cleanly for 300 DPI print
            tctx.strokeStyle = borderColorSelect.value || '#111827';
            tctx.lineWidth = strokePx;
            tctx.strokeRect(strokePx / 2, strokePx / 2, tileW - strokePx, tileH - strokePx);
        }

        return tile;
    }

    /* ---- Render Full 300 DPI Sheet ---- */
    function renderSheet(preferredCopies) {
        const { paper, photo, gapMm, cols, copies } = syncCopiesBounds(preferredCopies);

        const sheetW = Math.round(paper.wMm * MM_TO_PX);
        const sheetH = Math.round(paper.hMm * MM_TO_PX);
        const tileW = Math.round(photo.wMm * MM_TO_PX);
        const tileH = Math.round(photo.hMm * MM_TO_PX);
        const gapPx = Math.round(gapMm * MM_TO_PX);
        const marginPx = Math.round(paper.marginMm * MM_TO_PX);

        if (canvas.width !== sheetW || canvas.height !== sheetH) {
            canvas.width = sheetW;
            canvas.height = sheetH;
        }

        // Crisp pure white sheet background
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, sheetW, sheetH);

        // Compute centered X start for neat symmetrical printing, top-aligned for easy partial cutting on A4
        const usedCols = Math.min(cols, copies);
        const usedRows = Math.ceil(copies / cols);
        const blockW = usedCols * tileW + (usedCols - 1) * gapPx;
        const blockH = usedRows * tileH + (usedRows - 1) * gapPx;

        const startX = Math.round((sheetW - blockW) / 2);
        // On 4x6 center vertically; on A4 start cleanly near top margin so unused lower paper can be reused!
        const isA4 = paperSelect.value.startsWith('a4');
        const startY = isA4 ? marginPx : Math.round((sheetH - blockH) / 2);

        const singleTile = buildSingleTile(tileW, tileH);

        for (let i = 0; i < copies; i++) {
            const r = Math.floor(i / cols);
            const c = i % cols;
            const x = startX + c * (tileW + gapPx);
            const y = startY + r * (tileH + gapPx);
            ctx.drawImage(singleTile, x, y);
        }

        // Optional Cutting Guides (Dashed Hairlines in Gaps)
        if (cropMarksToggle.checked && copies > 0) {
            ctx.save();
            ctx.strokeStyle = '#94a3b8';
            ctx.lineWidth = 2;
            ctx.setLineDash([10, 10]);

            // Vertical guide lines between columns
            for (let c = 1; c < usedCols; c++) {
                const gx = Math.round(startX + c * tileW + (c - 0.5) * gapPx);
                ctx.beginPath();
                ctx.moveTo(gx, Math.max(10, startY - 14));
                ctx.lineTo(gx, Math.min(sheetH - 10, startY + blockH + 14));
                ctx.stroke();
            }

            // Horizontal guide lines between rows
            for (let r = 1; r < usedRows; r++) {
                const gy = Math.round(startY + r * tileH + (r - 0.5) * gapPx);
                ctx.beginPath();
                ctx.moveTo(Math.max(10, startX - 14), gy);
                ctx.lineTo(Math.min(sheetW - 10, startX + blockW + 14), gy);
                ctx.stroke();
            }
            ctx.restore();
        }

        // Update Live Specs Readout
        specPaper.textContent = paper.label;
        specPhoto.textContent = photo.label;
        specCopies.textContent = copies + (copies === 1 ? ' Photo' : ' Photos');
        specRes.textContent = sheetW + '×' + sheetH;

        // Sync UI value badges
        gapVal.textContent = gapMm + ' mm';
        zoomVal.textContent = zoomInput.value + '%';
        panXVal.textContent = panXInput.value + '%';
        panYVal.textContent = panYInput.value + '%';
        brightVal.textContent = brightInput.value + '%';
        contrastVal.textContent = contrastInput.value + '%';

        const ready = Boolean(loadedImage);
        dlJpgBtn.disabled = !ready;
        dlPngBtn.disabled = !ready;
        printBtn.disabled = !ready;

        if (ready) {
            statusNote.className = 'ps-status-note ready';
            statusNote.textContent = '300 DPI प्रिंट शीट तैयार है (' + copies + ' फोटो · ' + usedCols + '×' + usedRows + ' ग्रिड · ' + paper.label + ') — अब JPG/PNG डाउनलोड करें या सीधे Print दबाएं।';
        } else {
            statusNote.className = 'ps-status-note';
            statusNote.textContent = 'ऊपर बाईं ओर से अपनी 1 फोटो चुनें — आपकी ' + copies + ' फोटो (' + usedCols + ' प्रति पंक्ति × ' + usedRows + ' पंक्तियाँ) वाली प्रिंट-रेडी शीट यहाँ तुरंत तैयार हो जाएगी।';
        }
    }

    /* ---- File Loader ---- */
    function handleFile(file) {
        if (!file || !file.type.startsWith('image/')) {
            statusNote.className = 'ps-status-note';
            statusNote.textContent = 'कृपया एक मान्य इमेज फाइल (JPG, PNG या WebP) चुनें।';
            return;
        }
        const reader = new FileReader();
        reader.onload = function (ev) {
            const img = new Image();
            img.onload = function () {
                loadedImage = img;
                fileNameBase = (file.name || 'passport-photo').replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_-]+/g, '-');
                dropTitle.textContent = 'फोटो लोड हो गई: ' + file.name;
                renderSheet();
            };
            img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
    }

    /* ---- Export Helpers ---- */
    function downloadSheet(mime, ext) {
        if (!loadedImage) return;
        const paperKey = paperSelect.value;
        const copies = copiesInput.value;
        const filename = fileNameBase + '-' + paperKey + '-' + copies + 'photos-300dpi.' + ext;

        canvas.toBlob(function (blob) {
            if (!blob) return;
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            setTimeout(() => URL.revokeObjectURL(url), 1500);
        }, mime, 0.95);
    }

    /* ---- Event Listeners ---- */
    dropzone.addEventListener('click', () => fileInput.click());
    changePhotoBtn.addEventListener('click', () => fileInput.click());
    dropzone.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            fileInput.click();
        }
    });

    fileInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
        }
    });

    dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.classList.add('dragover');
    });
    dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
    dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('dragover');
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    });

    presetBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const key = btn.dataset.preset;
            const p = QUICK_PRESETS[key];
            if (!p) return;

            presetBtns.forEach((b) => b.classList.toggle('active', b === btn));
            paperSelect.value = p.paper;
            photoSizeSelect.value = p.photo;
            gapInput.value = String(p.gap);
            renderSheet(p.copies);
        });
    });

    function clearPresetHighlight() {
        presetBtns.forEach((b) => b.classList.remove('active'));
    }

    paperSelect.addEventListener('change', () => {
        clearPresetHighlight();
        gapInput.value = '2';
        if (paperSelect.value.startsWith('a4')) {
            photoSizeSelect.value = '32x42';
            if (paperSelect.value === 'a4-portrait') {
                presetBtns.forEach((b) => b.classList.toggle('active', b.dataset.preset === 'a4-36'));
            }
            renderSheet(36);
            return;
        }
        if (paperSelect.value === '4x6-portrait') {
            presetBtns.forEach((b) => b.classList.toggle('active', b.dataset.preset === '4x6-9'));
        }
        renderSheet(9);
    });

    photoSizeSelect.addEventListener('change', () => {
        clearPresetHighlight();
        const maxFit = computeGrid().maxCopies;
        renderSheet(Math.min(maxFit, parseInt(copiesInput.value, 10) || maxFit));
    });

    [copiesInput, gapInput, zoomInput, panXInput, panYInput, brightInput, contrastInput].forEach((el) => {
        el.addEventListener('input', () => renderSheet());
    });

    [borderSelect, borderColorSelect, cropMarksToggle, dopNameInput, dopDateInput].forEach((el) => {
        el.addEventListener('input', () => renderSheet());
        el.addEventListener('change', () => renderSheet());
    });

    dopToggle.addEventListener('change', () => {
        dopFields.classList.toggle('show', dopToggle.checked);
        renderSheet();
    });

    resetBtn.addEventListener('click', () => {
        paperSelect.value = '4x6-portrait';
        photoSizeSelect.value = '35x45';
        gapInput.value = '2';
        zoomInput.value = '100';
        panXInput.value = '0';
        panYInput.value = '0';
        brightInput.value = '100';
        contrastInput.value = '100';
        borderSelect.value = '1';
        borderColorSelect.value = '#111827';
        cropMarksToggle.checked = true;
        dopToggle.checked = false;
        dopFields.classList.remove('show');
        dopNameInput.value = '';
        presetBtns.forEach((b) => b.classList.toggle('active', b.dataset.preset === '4x6-9'));
        renderSheet(9);
    });

    dlJpgBtn.addEventListener('click', () => downloadSheet('image/jpeg', 'jpg'));
    dlPngBtn.addEventListener('click', () => downloadSheet('image/png', 'png'));

    printBtn.addEventListener('click', () => {
        if (!loadedImage) return;
        printImg.src = canvas.toDataURL('image/jpeg', 0.95);
        printImg.onload = function () {
            window.print();
        };
    });

    // Initial Blueprint Preview Render (4x6 Portrait: 3×3 = 9 photos)
    renderSheet(9);
})();
