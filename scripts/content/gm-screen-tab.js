// scripts/content/gm-screen-tab.js — Adiciona abas "ESCUDO DO MESTRE" e "OWLBEAR" ao lado de "ANOTAÇÕES"
(() => {
    window.CRIS = window.CRIS || {};

    const GM_TAB_ATTR = 'data-cris-gm-screen-tab';
    const OWL_TAB_ATTR = 'data-cris-campaign-owlbear-tab';

    const GM_PANEL_ID = 'cris-gm-screen-panel';
    const OWL_PANEL_ID = 'cris-campaign-owlbear-panel';

    const NOTES_STORAGE_KEY = 'cris_gm_screen_notes_v1';
    const OWL_URL_STORAGE_KEY = 'cris_owlbear_url';
    const DEFAULT_OWL_URL = 'https://www.owlbear.rodeo/profile';

    let activeCustomTab = null; // null | 'gm' | 'owlbear'
    let observer = null;

    function isContextValid() {
        try {
            return Boolean(typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.id);
        } catch (_) {
            return false;
        }
    }

    function isCampaignView() {
        const path = (window.location.pathname || '').toLowerCase();
        if (path.includes('campanha')) return true;

        return Array.from(document.querySelectorAll('a, button, [role="tab"]')).some((el) => {
            const t = (el.textContent || '').trim().toUpperCase();
            return t === 'COMBATES' || t === 'ANOTAÇÕES' || t === 'ANOTACOES';
        });
    }

    function findAnotacoesTab() {
        const candidates = Array.from(document.querySelectorAll('a, button, [role="tab"], div, span'));
        for (const el of candidates) {
            if (
                el.closest(`#${GM_PANEL_ID}`) ||
                el.closest(`#${OWL_PANEL_ID}`) ||
                el.hasAttribute(GM_TAB_ATTR) ||
                el.hasAttribute(OWL_TAB_ATTR)
            ) {
                continue;
            }
            if (el.children.length > 1) continue;
            const txt = (el.textContent || '').trim().toUpperCase();
            if (txt === 'ANOTAÇÕES' || txt === 'ANOTACOES') {
                const rect = el.getBoundingClientRect();
                if (rect.width > 0 && rect.height > 0 && rect.height < 80) {
                    return el;
                }
            }
        }
        return null;
    }

    function findCampaignContentContainer(anotacoesEl) {
        if (!anotacoesEl) return null;
        const tabBar = anotacoesEl.closest('ul, nav, [role="tablist"]') || anotacoesEl.parentElement;
        if (!tabBar) return null;

        let curr = tabBar.parentElement;
        for (let i = 0; i < 5 && curr && curr !== document.body; i++) {
            const rect = curr.getBoundingClientRect();
            if (rect.height > 180 && rect.width > 300) {
                return curr;
            }
            curr = curr.parentElement;
        }
        return tabBar.parentElement;
    }

    function normalizeUrl(raw) {
        const val = (raw || '').trim();
        if (!val) return DEFAULT_OWL_URL;
        return /^https?:\/\//i.test(val) ? val : `https://${val}`;
    }

    function buildGmScreenPanel() {
        let panel = document.getElementById(GM_PANEL_ID);
        if (panel) return panel;

        panel = document.createElement('div');
        panel.id = GM_PANEL_ID;
        panel.style.cssText = `
            display: none;
            margin-top: 16px;
            background: #0d0d12;
            border: 1px solid #27272f;
            border-radius: 10px;
            padding: 18px;
            color: #f4f4f5;
            font-family: inherit;
        `;

        const header = document.createElement('div');
        header.style.cssText = `
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            padding-bottom: 12px;
            margin-bottom: 16px;
            border-bottom: 1px solid #22222a;
        `;

        const titleWrap = document.createElement('div');
        titleWrap.innerHTML = `
            <h2 style="margin:0; font-size:17px; color:#e9d5ff; font-weight:700;">Escudo do Mestre</h2>
            <p style="margin:3px 0 0; font-size:12px; color:#a1a1aa;">Referência rápida para sessões de Ordem Paranormal e anotações do mestre.</p>
        `;

        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.textContent = 'Voltar às abas da campanha';
        closeBtn.style.cssText = `
            padding: 6px 12px;
            background: #181820;
            color: #e4e4e7;
            border: 1px solid #32323e;
            border-radius: 6px;
            cursor: pointer;
            font-size: 12px;
            font-weight: 600;
        `;
        closeBtn.onclick = () => closeCampaignCustomTabs();

        header.appendChild(titleWrap);
        header.appendChild(closeBtn);
        panel.appendChild(header);

        const grid = document.createElement('div');
        grid.style.cssText = `
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
            gap: 14px;
        `;

        function createCard(headingText, rows) {
            const card = document.createElement('div');
            card.style.cssText = `
                background: #121218;
                border: 1px solid #252530;
                border-radius: 8px;
                padding: 12px 14px;
            `;

            const h3 = document.createElement('div');
            h3.textContent = headingText;
            h3.style.cssText = `
                font-size: 13px;
                font-weight: 700;
                color: #c084fc;
                margin-bottom: 10px;
                text-transform: uppercase;
                letter-spacing: 0.4px;
            `;
            card.appendChild(h3);

            const table = document.createElement('div');
            table.style.cssText = 'display: flex; flex-direction: column; gap: 6px; font-size: 12px;';

            rows.forEach(([k, v]) => {
                const row = document.createElement('div');
                row.style.cssText = `
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    gap: 10px;
                    padding: 5px 8px;
                    background: #0b0b0f;
                    border-radius: 5px;
                    border: 1px solid #1d1d26;
                `;
                const left = document.createElement('span');
                left.textContent = k;
                left.style.cssText = 'color: #e4e4e7; font-weight: 600;';

                const right = document.createElement('span');
                right.textContent = v;
                right.style.cssText = 'color: #a1a1aa; text-align: right;';

                row.appendChild(left);
                row.appendChild(right);
                table.appendChild(row);
            });

            card.appendChild(table);
            return card;
        }

        grid.appendChild(
            createCard('Condições comuns', [
                ['Caído', '-5 Defesa CaC / +5 vs. Distância'],
                ['Desprevenido', '-5 Defesa e Reflexos'],
                ['Indefeso', '-10 Defesa; ataques automáticos'],
                ['Vulnerável', '-2 Defesa'],
                ['Abalado / Apavorado', '-2 em testes / -5 e foge da fonte'],
                ['Fatigado / Exausto', 'Condição de PE / limite de ações']
            ])
        );

        grid.appendChild(
            createCard('Ações & DTs de referência', [
                ['Padrão + Movimento', '1 ação padrão + 1 movimento/turno'],
                ['Reação especial', 'Bloqueio / Esquiva / Contra-ataque'],
                ['DT Fácil / Média', '10 / 15'],
                ['DT Difícil / Muito Difícil', '20 / 25'],
                ['DT Extrema', '30+'],
                ['Cobertura leve / total', '+5 Defesa / não pode ser alvo']
            ])
        );

        const notesCard = document.createElement('div');
        notesCard.style.cssText = `
            background: #121218;
            border: 1px solid #252530;
            border-radius: 8px;
            padding: 12px 14px;
            display: flex;
            flex-direction: column;
            gap: 8px;
        `;

        const notesTitle = document.createElement('div');
        notesTitle.textContent = 'Notas rápidas do Mestre';
        notesTitle.style.cssText = `
            font-size: 13px;
            font-weight: 700;
            color: #c084fc;
            text-transform: uppercase;
            letter-spacing: 0.4px;
        `;

        const textarea = document.createElement('textarea');
        textarea.rows = 7;
        textarea.placeholder = 'Iniciativa, RD de criaturas, pistas da cena, modificadores temporários...';
        textarea.style.cssText = `
            width: 100%;
            box-sizing: border-box;
            background: #0b0b0f;
            color: #f4f4f5;
            border: 1px solid #272732;
            border-radius: 6px;
            padding: 8px 10px;
            font-size: 12px;
            font-family: inherit;
            resize: vertical;
        `;

        try {
            const saved = localStorage.getItem(NOTES_STORAGE_KEY);
            if (saved) textarea.value = saved;
        } catch (_) {}

        textarea.addEventListener('input', () => {
            try {
                localStorage.setItem(NOTES_STORAGE_KEY, textarea.value);
            } catch (_) {}
        });

        notesCard.appendChild(notesTitle);
        notesCard.appendChild(textarea);
        grid.appendChild(notesCard);

        panel.appendChild(grid);
        return panel;
    }

    function buildCampaignOwlbearPanel() {
        let panel = document.getElementById(OWL_PANEL_ID);
        if (panel) return panel;

        let savedUrl = DEFAULT_OWL_URL;
        try {
            const stored = localStorage.getItem(OWL_URL_STORAGE_KEY);
            if (stored) savedUrl = stored;
        } catch (_) {}

        panel = document.createElement('div');
        panel.id = OWL_PANEL_ID;
        panel.style.cssText = `
            display: none;
            margin-top: 14px;
            background: #09090d;
            border: 1px solid #27272f;
            border-radius: 10px;
            overflow: hidden;
            flex-direction: column;
            height: 76vh;
            min-height: 520px;
        `;

        const bar = document.createElement('div');
        bar.style.cssText = `
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            padding: 8px 12px;
            background: #101016;
            border-bottom: 1px solid #252530;
            font-size: 12px;
        `;

        const label = document.createElement('span');
        label.innerHTML = `<strong style="color:#c084fc;">OWLBEAR RODEO</strong> <span style="color:#a1a1aa;">— Sala da campanha</span>`;

        const controls = document.createElement('div');
        controls.style.cssText = 'display: flex; flex-wrap: wrap; align-items: center; gap: 6px; flex: 1; justify-content: flex-end;';

        const urlInput = document.createElement('input');
        urlInput.type = 'text';
        urlInput.value = savedUrl;
        urlInput.placeholder = 'https://www.owlbear.rodeo/room/...';
        urlInput.style.cssText = `
            flex: 1;
            min-width: 220px;
            max-width: 440px;
            padding: 5px 10px;
            background: #16161f;
            color: #fafafa;
            border: 1px solid #2f2f3c;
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
        loadBtn.textContent = 'Carregar sala';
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
                localStorage.setItem(OWL_URL_STORAGE_KEY, target);
            } catch (_) {}
            iframe.src = target;
        };

        urlInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                loadBtn.click();
            }
        });

        const extBtn = document.createElement('button');
        extBtn.type = 'button';
        extBtn.textContent = 'Janela externa';
        extBtn.style.cssText = `
            padding: 5px 10px;
            background: #16161f;
            color: #e4e4e7;
            border: 1px solid #2f2f3c;
            border-radius: 6px;
            cursor: pointer;
            font-size: 12px;
        `;
        extBtn.onclick = () => {
            window.open(normalizeUrl(urlInput.value), '_blank', 'noopener,noreferrer');
        };

        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.textContent = 'Fechar';
        closeBtn.style.cssText = `
            padding: 5px 10px;
            background: #16161f;
            color: #a1a1aa;
            border: 1px solid #2f2f3c;
            border-radius: 6px;
            cursor: pointer;
            font-size: 12px;
        `;
        closeBtn.onclick = () => closeCampaignCustomTabs();

        controls.appendChild(urlInput);
        controls.appendChild(loadBtn);
        controls.appendChild(extBtn);
        controls.appendChild(closeBtn);

        bar.appendChild(label);
        bar.appendChild(controls);

        panel.appendChild(bar);
        panel.appendChild(iframe);
        return panel;
    }

    function setNativeCampaignTabsHidden(hidden) {
        const refPanel = document.getElementById(GM_PANEL_ID) || document.getElementById(OWL_PANEL_ID);
        if (!refPanel || !refPanel.parentElement) return;

        Array.from(refPanel.parentElement.children).forEach((child) => {
            if (child.id === GM_PANEL_ID || child.id === OWL_PANEL_ID) return;
            if (
                child.querySelector &&
                (child.querySelector(`[${GM_TAB_ATTR}]`) || child.querySelector(`[${OWL_TAB_ATTR}]`))
            ) {
                return;
            }

            if (hidden) {
                if (!child.hasAttribute('data-cris-prev-display')) {
                    child.setAttribute('data-cris-prev-display', child.style.display || '');
                }
                child.style.display = 'none';
            } else if (child.hasAttribute('data-cris-prev-display')) {
                child.style.display = child.getAttribute('data-cris-prev-display');
                child.removeAttribute('data-cris-prev-display');
            }
        });
    }

    function updateTabButtonStyle(btn, active) {
        if (!btn) return;
        btn.style.color = active ? '#c084fc' : '';
        btn.style.borderBottom = active ? '2px solid #c084fc' : '';
        btn.style.fontWeight = active ? '700' : '';
    }

    function refreshTabButtonsState() {
        const gmBtn = document.querySelector(`[${GM_TAB_ATTR}="1"]`);
        const owlBtn = document.querySelector(`[${OWL_TAB_ATTR}="1"]`);
        updateTabButtonStyle(gmBtn, activeCustomTab === 'gm');
        updateTabButtonStyle(owlBtn, activeCustomTab === 'owlbear');
    }

    function openCampaignCustomTab(tabKey) {
        const anotacoesEl = findAnotacoesTab();
        const container = findCampaignContentContainer(anotacoesEl) || document.body;

        const gmPanel = buildGmScreenPanel();
        const owlPanel = buildCampaignOwlbearPanel();

        if (gmPanel.parentElement !== container) {
            container.appendChild(gmPanel);
        }
        if (owlPanel.parentElement !== container) {
            container.appendChild(owlPanel);
        }

        activeCustomTab = tabKey;
        gmPanel.style.display = tabKey === 'gm' ? 'block' : 'none';
        owlPanel.style.display = tabKey === 'owlbear' ? 'flex' : 'none';

        setNativeCampaignTabsHidden(true);
        refreshTabButtonsState();
    }

    function closeCampaignCustomTabs() {
        const gmPanel = document.getElementById(GM_PANEL_ID);
        const owlPanel = document.getElementById(OWL_PANEL_ID);

        if (gmPanel) gmPanel.style.display = 'none';
        if (owlPanel) owlPanel.style.display = 'none';

        activeCustomTab = null;
        setNativeCampaignTabsHidden(false);
        refreshTabButtonsState();
    }

    function toggleCampaignCustomTab(tabKey) {
        if (activeCustomTab === tabKey) {
            closeCampaignCustomTabs();
        } else {
            openCampaignCustomTab(tabKey);
        }
    }

    function injectCampaignTabsBesideAnotacoes() {
        if (!isContextValid()) return;

        if (!isCampaignView()) {
            const existingGm = document.querySelector(`[${GM_TAB_ATTR}="1"]`);
            const existingOwl = document.querySelector(`[${OWL_TAB_ATTR}="1"]`);
            if (existingGm) existingGm.remove();
            if (existingOwl) existingOwl.remove();
            if (activeCustomTab !== null) closeCampaignCustomTabs();
            return;
        }

        const anotacoesEl = findAnotacoesTab();
        if (!anotacoesEl || !anotacoesEl.parentElement) return;

        const tagName = anotacoesEl.tagName === 'A' ? 'a' : 'button';

        let gmBtn = document.querySelector(`[${GM_TAB_ATTR}="1"]`);
        if (!gmBtn) {
            gmBtn = document.createElement(tagName);
            gmBtn.setAttribute(GM_TAB_ATTR, '1');
            if (gmBtn.tagName === 'BUTTON') gmBtn.type = 'button';
            else if (gmBtn.tagName === 'A') gmBtn.href = '#escudo-do-mestre';
            gmBtn.textContent = 'ESCUDO DO MESTRE';
            gmBtn.className = anotacoesEl.className || '';
            gmBtn.style.cssText = 'cursor: pointer; white-space: nowrap;';
            gmBtn.addEventListener('click', (ev) => {
                ev.preventDefault();
                ev.stopPropagation();
                toggleCampaignCustomTab('gm');
            });
        }

        let owlBtn = document.querySelector(`[${OWL_TAB_ATTR}="1"]`);
        if (!owlBtn) {
            owlBtn = document.createElement(tagName);
            owlBtn.setAttribute(OWL_TAB_ATTR, '1');
            if (owlBtn.tagName === 'BUTTON') owlBtn.type = 'button';
            else if (owlBtn.tagName === 'A') owlBtn.href = '#owlbear-campanha';
            owlBtn.textContent = 'OWLBEAR';
            owlBtn.className = anotacoesEl.className || '';
            owlBtn.style.cssText = 'cursor: pointer; white-space: nowrap;';
            owlBtn.addEventListener('click', (ev) => {
                ev.preventDefault();
                ev.stopPropagation();
                toggleCampaignCustomTab('owlbear');
            });
        }

        // Posiciona: ANOTAÇÕES -> ESCUDO DO MESTRE -> OWLBEAR
        if (anotacoesEl.nextElementSibling !== gmBtn) {
            anotacoesEl.insertAdjacentElement('afterend', gmBtn);
        }
        if (gmBtn.nextElementSibling !== owlBtn) {
            gmBtn.insertAdjacentElement('afterend', owlBtn);
        }

        refreshTabButtonsState();
    }

    // Ao clicar em qualquer aba nativa da campanha, fecha as abas personalizadas
    document.addEventListener(
        'click',
        (ev) => {
            if (activeCustomTab === null) return;
            const target = ev.target instanceof Element ? ev.target : null;
            if (!target) return;

            if (target.closest(`#${GM_PANEL_ID}`) || target.closest(`#${OWL_PANEL_ID}`)) return;
            if (target.closest(`[${GM_TAB_ATTR}="1"]`) || target.closest(`[${OWL_TAB_ATTR}="1"]`)) return;

            const clickedTab = target.closest('a, button, [role="tab"], div, span');
            if (!clickedTab) return;

            const txt = (clickedTab.textContent || '').trim().toUpperCase();
            const campaignSubTabs = [
                'AGENTES',
                'COMBATES',
                'INVESTIGAÇÃO',
                'INVESTIGACAO',
                'RELATÓRIOS',
                'RELATORIOS',
                'DADOS',
                'ANOTAÇÕES',
                'ANOTACOES'
            ];

            if (campaignSubTabs.includes(txt)) {
                closeCampaignCustomTabs();
            }
        },
        true
    );

    window.CRIS.openGmScreenTab = () => openCampaignCustomTab('gm');
    window.CRIS.openCampaignOwlbearTab = () => openCampaignCustomTab('owlbear');
    window.CRIS.closeCampaignCustomTabs = closeCampaignCustomTabs;

    injectCampaignTabsBesideAnotacoes();

    observer = new MutationObserver(() => {
        injectCampaignTabsBesideAnotacoes();
    });
    observer.observe(document.body || document.documentElement, {
        childList: true,
        subtree: true
    });
})();