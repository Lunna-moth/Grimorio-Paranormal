// scripts/content/owlbear-tab.js — Aba preta Owlbear com navegação livre para Agentes e Campanhas
(() => {
    window.CRIS = window.CRIS || {};

    const OVERLAY_ID = 'cris-owlbear-black-tab';
    const DEFAULT_OWLBEAR_URL = 'https://www.owlbear.rodeo/profile';
    const STORAGE_KEY_URL = 'cris_owlbear_url';

    let isOpen = false;
    let observer = null;

    function isContextValid() {
        try {
            return Boolean(typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.id);
        } catch (_) {
            return false;
        }
    }

    function getHeaderBottomOffset() {
        const nav =
            document.querySelector('header') ||
            document.querySelector('nav') ||
            document.querySelector('.navbar');
        if (!nav) return 56;
        const rect = nav.getBoundingClientRect();
        return Math.max(0, Math.ceil(rect.bottom));
    }

    function updateOverlayPosition() {
        const overlay = document.getElementById(OVERLAY_ID);
        if (!overlay) return;
        const topOffset = getHeaderBottomOffset();
        overlay.style.top = `${topOffset}px`;
        overlay.style.height = `calc(100vh - ${topOffset}px)`;
    }

    function normalizeUrl(raw) {
        const val = (raw || '').trim();
        if (!val) return DEFAULT_OWLBEAR_URL;
        return /^https?:\/\//i.test(val) ? val : `https://${val}`;
    }

    function buildOverlay() {
        let overlay = document.getElementById(OVERLAY_ID);
        if (overlay) {
            updateOverlayPosition();
            return overlay;
        }

        let savedUrl = DEFAULT_OWLBEAR_URL;
        try {
            const stored = localStorage.getItem(STORAGE_KEY_URL);
            if (stored) savedUrl = stored;
        } catch (_) {}

        const topOffset = getHeaderBottomOffset();
        overlay = document.createElement('div');
        overlay.id = OVERLAY_ID;
        overlay.style.cssText = `
            position: fixed;
            left: 0;
            right: 0;
            top: ${topOffset}px;
            height: calc(100vh - ${topOffset}px);
            background: #060608;
            color: #f4f4f5;
            z-index: 9990;
            display: none;
            flex-direction: column;
        `;

        const bar = document.createElement('div');
        bar.style.cssText = `
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            padding: 6px 14px;
            background: #0c0c10;
            border-bottom: 1px solid #27272a;
            font-size: 12px;
        `;

        const leftInfo = document.createElement('div');
        leftInfo.style.cssText = 'display: flex; align-items: center; gap: 8px;';
        leftInfo.innerHTML = `<strong style="color:#c084fc; letter-spacing:0.5px;">OWLBEAR</strong>`;

        const controls = document.createElement('div');
        controls.style.cssText = 'display: flex; flex-wrap: wrap; align-items: center; gap: 6px; flex: 1; justify-content: flex-end;';

        const urlInput = document.createElement('input');
        urlInput.type = 'text';
        urlInput.value = savedUrl;
        urlInput.placeholder = 'https://www.owlbear.rodeo/room/...';
        urlInput.style.cssText = `
            flex: 1;
            min-width: 220px;
            max-width: 480px;
            padding: 5px 10px;
            background: #141419;
            color: #fafafa;
            border: 1px solid #2e2e38;
            border-radius: 6px;
            font-size: 12px;
        `;

        const iframe = document.createElement('iframe');
        iframe.src = savedUrl;
        iframe.allow = 'clipboard-read; clipboard-write; fullscreen; microphone; camera';
        iframe.style.cssText = `
            flex: 1;
            width: 100%;
            height: 100%;
            border: none;
            background: #060608;
        `;

        const loadBtn = document.createElement('button');
        loadBtn.type = 'button';
        loadBtn.textContent = 'Carregar na aba';
        loadBtn.style.cssText = `
            padding: 5px 10px;
            background: #7e22ce;
            color: #fff;
            border: 1px solid #9333ea;
            border-radius: 6px;
            cursor: pointer;
            font-size: 12px;
            font-weight: 600;
        `;
        loadBtn.onclick = () => {
            const target = normalizeUrl(urlInput.value);
            urlInput.value = target;
            try {
                localStorage.setItem(STORAGE_KEY_URL, target);
            } catch (_) {}
            iframe.src = target;
        };

        urlInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                loadBtn.click();
            }
        });

        const popoutBtn = document.createElement('button');
        popoutBtn.type = 'button';
        popoutBtn.textContent = 'Janela externa';
        popoutBtn.style.cssText = `
            padding: 5px 10px;
            background: #141419;
            color: #e4e4e7;
            border: 1px solid #2e2e38;
            border-radius: 6px;
            cursor: pointer;
            font-size: 12px;
        `;
        popoutBtn.onclick = () => {
            const target = normalizeUrl(urlInput.value);
            window.open(target, '_blank', 'noopener,noreferrer');
        };

        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.textContent = 'Fechar';
        closeBtn.style.cssText = `
            padding: 5px 10px;
            background: #141419;
            color: #a1a1aa;
            border: 1px solid #2e2e38;
            border-radius: 6px;
            cursor: pointer;
            font-size: 12px;
        `;
        closeBtn.onclick = () => closeOwlbearTab();

        controls.appendChild(urlInput);
        controls.appendChild(loadBtn);
        controls.appendChild(popoutBtn);
        controls.appendChild(closeBtn);

        bar.appendChild(leftInfo);
        bar.appendChild(controls);

        overlay.appendChild(bar);
        overlay.appendChild(iframe);
        document.body.appendChild(overlay);

        return overlay;
    }

    function openOwlbearTab() {
        const overlay = buildOverlay();
        updateOverlayPosition();
        overlay.style.display = 'flex';
        isOpen = true;
        highlightMenuItem(true);
    }

    function closeOwlbearTab() {
        const overlay = document.getElementById(OVERLAY_ID);
        if (overlay) {
            overlay.style.display = 'none';
        }
        isOpen = false;
        highlightMenuItem(false);
    }

    function toggleOwlbearTab() {
        if (isOpen) {
            closeOwlbearTab();
        } else {
            openOwlbearTab();
        }
    }

    function findPatenteMenuItems() {
        const candidates = Array.from(document.querySelectorAll('a, button, [role="menuitem"]'));
        return candidates.filter((el) => {
            if (el.closest(`#${OVERLAY_ID}`)) return false;
            const txt = (el.textContent || '').trim();
            return /^patente$/i.test(txt) || el.dataset.crisOwlbearTab === '1';
        });
    }

    function highlightMenuItem(active) {
        findPatenteMenuItems().forEach((el) => {
            el.style.color = active ? '#c084fc' : '';
            el.style.fontWeight = active ? '700' : '';
        });
    }

    function ensureHeaderAboveOverlay() {
        const nav =
            document.querySelector('header') ||
            document.querySelector('nav') ||
            document.querySelector('.navbar');
        if (!nav) return;
        const navStyle = window.getComputedStyle(nav);
        if (navStyle.position === 'static') {
            nav.style.position = 'relative';
        }
        nav.style.zIndex = '9995';
    }

    function syncMenuPatenteToOwlbear() {
        if (!isContextValid()) return;

        ensureHeaderAboveOverlay();

        const items = findPatenteMenuItems();
        items.forEach((el) => {
            el.dataset.crisOwlbearTab = '1';
            if ((el.textContent || '').trim() !== 'Owlbear') {
                el.textContent = 'Owlbear';
            }
            if (el.tagName === 'A') {
                el.setAttribute('href', '#owlbear');
            }
            if (!el.dataset.crisOwlbearBound) {
                el.dataset.crisOwlbearBound = '1';
                el.addEventListener(
                    'click',
                    (ev) => {
                        ev.preventDefault();
                        ev.stopPropagation();
                        toggleOwlbearTab();
                    },
                    true
                );
            }
        });

        if (isOpen) updateOverlayPosition();
    }

    document.addEventListener(
        'click',
        (ev) => {
            if (!isOpen) return;
            const target = ev.target instanceof Element ? ev.target : null;
            if (!target) return;

            if (target.closest(`#${OVERLAY_ID}`)) return;
            if (target.closest('[data-cris-owlbear-tab="1"]')) return;

            const navItem = target.closest('a, button, [role="menuitem"]');
            if (!navItem) return;

            const txt = (navItem.textContent || '').trim().toLowerCase();
            const isMenuNav =
                navItem.classList.contains('nav-link') ||
                navItem.closest('header, nav, .navbar') !== null ||
                ['agentes', 'campanhas', 'ameaças', 'ameacas', 'homebrew'].includes(txt);

            if (isMenuNav) {
                closeOwlbearTab();

                const href = navItem.tagName === 'A' ? navItem.getAttribute('href') : null;
                let route = href && href !== '#' && !href.startsWith('#owlbear') ? href : null;
                if (!route) {
                    if (txt.includes('agente')) route = '/agentes';
                    else if (txt.includes('campanha')) route = '/campanhas';
                    else if (txt.includes('amea')) route = '/ameacas';
                    else if (txt.includes('homebrew')) route = '/homebrew';
                }

                if (route && window.location.pathname !== route) {
                    setTimeout(() => {
                        if (window.location.pathname !== route) {
                            window.location.assign(route);
                        }
                    }, 100);
                }
            }
        },
        true
    );

    window.CRIS.openOwlbearTab = openOwlbearTab;
    window.CRIS.closeOwlbearTab = closeOwlbearTab;

    window.addEventListener('resize', () => {
        if (isOpen) updateOverlayPosition();
    });

    syncMenuPatenteToOwlbear();

    observer = new MutationObserver(() => {
        syncMenuPatenteToOwlbear();
    });
    observer.observe(document.body || document.documentElement, {
        childList: true,
        subtree: true
    });
})();