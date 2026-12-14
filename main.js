document.addEventListener('DOMContentLoaded', () => {
    // Hamburger menu toggle
    const hamburgerBtn = document.getElementById('hamburger-btn');
    const navLinks = document.querySelector('.nav-links');

    if (hamburgerBtn && navLinks) {
        hamburgerBtn.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            hamburgerBtn.classList.toggle('active');
        });
    }

    // Unified Tools Dropdown interaction (click/touch + Escape + active highlighting)
    const navDropdowns = document.querySelectorAll('.nav-dropdown');
    navDropdowns.forEach((dd) => {
        const trigger = dd.querySelector('.nav-drop-btn');
        if (!trigger) return;
        trigger.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const isOpen = dd.classList.toggle('open');
            trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        });
    });

    document.addEventListener('click', (e) => {
        navDropdowns.forEach((dd) => {
            if (!dd.contains(e.target)) {
                dd.classList.remove('open');
                const trigger = dd.querySelector('.nav-drop-btn');
                if (trigger) trigger.setAttribute('aria-expanded', 'false');
            }
        });
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            navDropdowns.forEach((dd) => {
                dd.classList.remove('open');
                const trigger = dd.querySelector('.nav-drop-btn');
                if (trigger) trigger.setAttribute('aria-expanded', 'false');
            });
        }
    });

    // Highlight current page link in navbar / Tools dropdown
    const currentFile = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    document.querySelectorAll('.nav-links a').forEach((link) => {
        const href = (link.getAttribute('href') || '').split('#')[0].toLowerCase();
        if (href && href === currentFile) {
            link.classList.add('active');
            const parentDrop = link.closest('.nav-dropdown');
            if (parentDrop) {
                const trigger = parentDrop.querySelector('.nav-drop-btn');
                if (trigger) trigger.classList.add('active');
            }
        }
    });

    // Typed.js initialization
    if (document.getElementById('typed-element')) {
        new Typed('#typed-element', {
            strings: ['पैशनेट एंड्रॉयड डेवलपर', 'क्रिएटिव वेब डिज़ाइनर', 'टेक्नोलॉजी उत्साही'],
            typeSpeed: 50,
            backSpeed: 25,
            loop: true,
            smartBackspace: true,
        });
    }

    // Dark Mode Toggle
    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;
    const icon = themeToggle ? themeToggle.querySelector('i') : null;

    // Check local storage for theme preference
    if (localStorage.getItem('theme') === 'dark') {
        body.classList.add('dark-mode');
        if(icon) { icon.classList.replace('fa-moon', 'fa-sun'); }
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            body.classList.toggle('dark-mode');
            if (body.classList.contains('dark-mode')) {
                icon.classList.replace('fa-moon', 'fa-sun');
                localStorage.setItem('theme', 'dark');
            } else {
                icon.classList.replace('fa-sun', 'fa-moon');
                localStorage.setItem('theme', 'light');
            }
        });
    }

    // Loading Spinner Logic
    const loader = document.getElementById('loader-wrapper');
    if (loader) {
        window.addEventListener('load', () => {
            loader.classList.add('loader-hidden');
            loader.addEventListener('transitionend', () => {
                loader.remove();
            });
        });
    }

    // Progressive Web App (PWA) Service Worker, Install UI & Offline Indicator
    initPWA();
});

function initPWA() {
    // 1. Register Service Worker
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('sw.js').catch(() => {
                // Silent fail in restricted environments
            });
        });
    }

    // 2. Detect Standalone Mode & iOS Safari
    const isStandalone = () =>
        window.matchMedia('(display-mode: standalone)').matches ||
        window.navigator.standalone === true;

    const ua = window.navigator.userAgent.toLowerCase();
    const isIOS = /iphone|ipad|ipod/.test(ua);

    let deferredPrompt = null;
    let installed = isStandalone();

    // 3. Build Accessible Install Guide Modal (for iOS Safari & Manual Install fallback)
    const modal = document.createElement('div');
    modal.className = 'pwa-modal-backdrop';
    modal.hidden = true;
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'pwa-modal-title');
    modal.innerHTML =
        '<div class="pwa-modal-card">' +
            '<h3 id="pwa-modal-title">Home Screen पर App इंस्टॉल करें</h3>' +
            '<p id="pwa-modal-desc"></p>' +
            '<ol id="pwa-modal-steps"></ol>' +
            '<button type="button" class="pwa-modal-close" id="pwa-modal-close">ठीक है (Close)</button>' +
        '</div>';
    document.body.appendChild(modal);

    const modalDesc = modal.querySelector('#pwa-modal-desc');
    const modalSteps = modal.querySelector('#pwa-modal-steps');
    const modalClose = modal.querySelector('#pwa-modal-close');

    function openInstallGuide() {
        if (isIOS) {
            modalDesc.textContent = 'iPhone / iPad (Safari) में Pavan Tools को ऐप की तरह इंस्टॉल करने के लिए:';
            modalSteps.innerHTML =
                '<li>नीचे Safari टूलबार में <strong>Share (↑)</strong> आइकन पर टैप करें।</li>' +
                '<li>नीचे स्क्रॉल करके <strong>Add to Home Screen</strong> चुनें।</li>' +
                '<li>ऊपर दाईं ओर <strong>Add</strong> दबाएं — आइकन होम स्क्रीन पर आ जाएगा।</li>';
        } else {
            modalDesc.textContent = 'अपने फोन या कंप्यूटर में Pavan Tools ऐप इंस्टॉल करने के लिए:';
            modalSteps.innerHTML =
                '<li>ब्राउज़र के ऊपर दाईं ओर <strong>मेन्यू (⋮)</strong> पर टैप करें।</li>' +
                '<li><strong>Install App</strong> या <strong>Add to Home Screen</strong> विकल्प चुनें।</li>' +
                '<li><strong>Install</strong> दबाएं — इसके बाद आप टूल्स ऑफ़लाइन भी खोल सकेंगे।</li>';
        }
        modal.hidden = false;
        modalClose.focus();
    }

    function closeInstallGuide() {
        modal.hidden = true;
    }

    modalClose.addEventListener('click', closeInstallGuide);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeInstallGuide();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modal.hidden) closeInstallGuide();
    });

    async function handleInstallClick() {
        if (deferredPrompt) {
            deferredPrompt.prompt();
            try {
                const choice = await deferredPrompt.userChoice;
                if (choice && choice.outcome === 'accepted') {
                    installed = true;
                    deferredPrompt = null;
                    syncInstallUI();
                }
            } catch (_err) {
                // Ignore prompt cancellation errors
            }
            return;
        }
        openInstallGuide();
    }

    // 4. Mount Navbar Install Button (right before Theme Toggle)
    let navInstallBtn = null;
    const navEl = document.querySelector('nav');
    const themeBtn = document.getElementById('theme-toggle');
    if (navEl && !installed) {
        navInstallBtn = document.createElement('button');
        navInstallBtn.type = 'button';
        navInstallBtn.id = 'pwa-install-btn';
        navInstallBtn.className = 'pwa-install-btn';
        navInstallBtn.setAttribute('aria-label', 'Install Pavan Tools App');
        navInstallBtn.innerHTML = '<i class="fas fa-download" aria-hidden="true"></i> <span>Install App</span>';
        navInstallBtn.hidden = !isIOS;
        navInstallBtn.addEventListener('click', handleInstallClick);
        if (themeBtn && themeBtn.parentNode === navEl) {
            navEl.insertBefore(navInstallBtn, themeBtn);
        } else {
            navEl.appendChild(navInstallBtn);
        }
    }

    // 5. Mount Footer "Install App" trigger when not already installed
    let footerInstallBtn = null;
    const footerLinks = document.querySelector('.footer-links');
    if (footerLinks && !installed) {
        footerInstallBtn = document.createElement('button');
        footerInstallBtn.type = 'button';
        footerInstallBtn.className = 'pwa-footer-install';
        footerInstallBtn.textContent = 'Install App';
        footerInstallBtn.addEventListener('click', handleInstallClick);
        footerLinks.appendChild(footerInstallBtn);
    }

    function syncInstallUI() {
        if (installed) {
            if (navInstallBtn) navInstallBtn.hidden = true;
            if (footerInstallBtn) footerInstallBtn.hidden = true;
            closeInstallGuide();
            return;
        }
        if (navInstallBtn) {
            navInstallBtn.hidden = !(deferredPrompt || isIOS);
        }
    }

    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        syncInstallUI();
    });

    window.addEventListener('appinstalled', () => {
        installed = true;
        deferredPrompt = null;
        syncInstallUI();
    });

    // 6. Live Offline Connectivity Indicator
    const offlineToast = document.createElement('div');
    offlineToast.className = 'pwa-offline-toast';
    offlineToast.setAttribute('role', 'status');
    offlineToast.setAttribute('aria-live', 'polite');
    offlineToast.textContent = 'ऑफ़लाइन मोड — कैश्ड टूल्स उपलब्ध हैं (Offline Mode)';
    offlineToast.hidden = navigator.onLine !== false;
    document.body.appendChild(offlineToast);

    window.addEventListener('offline', () => {
        offlineToast.hidden = false;
    });
    window.addEventListener('online', () => {
        offlineToast.hidden = true;
    });
}