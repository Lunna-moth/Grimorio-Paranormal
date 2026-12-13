// scripts/content/gm-screen-tab.js — Abas estilizadas "ESCUDO DO MESTRE" e "OWLBEAR" expandido ao lado de "ANOTAÇÕES"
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
    let isOwlbearExpanded = false;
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

    function applyCrisTabButtonStyle(btn, refEl, active) {
        if (!btn) return;
        const computed = refEl ? window.getComputedStyle(refEl) : null;
        const fontSize = computed && computed.fontSize ? computed.fontSize : '13px';
        const fontFamily = computed && computed.fontFamily ? computed.fontFamily : 'inherit';
        const letterSpacing = computed && computed.letterSpacing ? computed.letterSpacing : '0.6px';

        btn.style.cssText = `
            display: inline-flex;
            align-items: center;
            gap: 6px;
            padding: 6px 12px;
            margin-left: 6px;
            background: ${active ? 'rgba(168, 85, 247, 0.16)' : 'rgba(255, 255, 255, 0.03)'};
            color: ${active ? '#e9d5ff' : '#d4d4d8'};
            border: 1px solid ${active ? '#a855f7' : 'rgba(255, 255, 255, 0.12)'};
            border-bottom: 2px solid ${active ? '#a855f7' : 'transparent'};
            border-radius: 6px 6px 2px 2px;
            font-family: ${fontFamily};
            font-size: ${fontSize};
            font-weight: ${active ? '700' : '600'};
            letter-spacing: ${letterSpacing};
            text-transform: uppercase;
            text-decoration: none;
            cursor: pointer;
            white-space: nowrap;
            transition: all 0.18s ease;
            box-shadow: ${active ? '0 0 12px rgba(168, 85, 247, 0.25)' : 'none'};
        `;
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

    function applyOwlbearPanelSize(panel) {
        if (!panel) return;
        if (isOwlbearExpanded) {
            panel.style.position = 'fixed';
            panel.style.top = '58px';
            panel.style.left = '8px';
            panel.style.right = '8px';
            panel.style.bottom = '8px';
            panel.style.width = 'calc(100vw - 16px)';
            panel.style.height = 'calc(100vh - 66px)';
            panel.style.margin = '0';
            panel.style.zIndex = '9985';
        } else {
            panel.style.position = 'relative';
            panel.style.top = 'auto';
            panel.style.left = '50%';
            panel.style.right = 'auto';
            panel.style.bottom = 'auto';
            panel.style.transform = 'translateX(-50%)';
            panel.style.width = 'calc(65vw - 32px)';
            panel.style.maxWidth = '1840px';
            panel.style.height = 'calc(100vh - 150px)';
            panel.style.minHeight = '660px';
            panel.style.marginTop = '14px';
            panel.style.zIndex = '10';
        }
    }

    function buildCampaignOwlbearPanel() {
        let panel = document.getElementById(OWL_PANEL_ID);
        if (panel) {
            applyOwlbearPanelSize(panel);
            return panel;
        }

        let savedUrl = DEFAULT_OWL_URL;
        try {
            const stored = localStorage.getItem(OWL_URL_STORAGE_KEY);
            if (stored) savedUrl = stored;
        } catch (_) {}

        panel = document.createElement('div');
        panel.id = OWL_PANEL_ID;
        panel.style.cssText = `
            display: none;
            background: #09090d;
            border: 1px solid #323242;
            border-radius: 10px;
            overflow: hidden;
            flex-direction: column;
            box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55);
        `;
        applyOwlbearPanelSize(panel);

        const bar = document.createElement('div');
        bar.style.cssText = `
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            padding: 8px 14px;
            background: linear-gradient(90deg, #12101c 0%, #0e0e14 100%);
            border-bottom: 1px solid #2b263b;
            font-size: 12px;
        `;

        const label = document.createElement('span');
        label.style.cssText = 'display: inline-flex; align-items: center; gap: 8px;';
        label.innerHTML = `<strong style="color:#c084fc; letter-spacing:0.6px;">OWLBEAR RODEO</strong> <span style="color:#a1a1aa;">— Mapa da campanha</span>`;

        const controls = document.createElement('div');
        controls.style.cssText = 'display: flex; flex-wrap: wrap; align-items: center; gap: 6px; flex: 1; justify-content: flex-end;';

        const urlInput = document.createElement('input');
        urlInput.type = 'text';
        urlInput.value = savedUrl;
        urlInput.placeholder = 'https://www.owlbear.rodeo/room/...';
        urlInput.style.cssText = `
            flex: 1;
            min-width: 240px;
            max-width: 520px;
            padding: 6px 10px;
            background: #16161f;
            color: #fafafa;
            border: 1px solid #363646;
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
            padding: 6px 12px;
            background: linear-gradient(135deg, #9333ea 0%, #7e22ce 100%);
            color: #fff;
            border: 1px solid #a855f7;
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

        const expandBtn = document.createElement('button');
        expandBtn.type = 'button';
        expandBtn.textContent = 'Expandir tela';
        expandBtn.style.cssText = `
            padding: 6px 11px;
            background: #181822;
            color: #e9d5ff;
            border: 1px solid #3f3856;
            border-radius: 6px;
            cursor: pointer;
            font-size: 12px;
            font-weight: 600;
        `;
        expandBtn.onclick = () => {
            isOwlbearExpanded = !isOwlbearExpanded;
            expandBtn.textContent = isOwlbearExpanded ? 'Restaurar tamanho' : 'Expandir tela';
            applyOwlbearPanelSize(panel);
            if (!isOwlbearExpanded) {
                panel.style.transform = 'translateX(-50%)';
            } else {
                panel.style.transform = 'none';
            }
        };

        const extBtn = document.createElement('button');
        extBtn.type = 'button';
        extBtn.textContent = 'Janela externa';
        extBtn.style.cssText = `
            padding: 6px 11px;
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
            padding: 6px 11px;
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
        controls.appendChild(expandBtn);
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

    function refreshTabButtonsState() {
        const anotacoesEl = findAnotacoesTab();
        const gmBtn = document.querySelector(`[${GM_TAB_ATTR}="1"]`);
        const owlBtn = document.querySelector(`[${OWL_TAB_ATTR}="1"]`);
        applyCrisTabButtonStyle(gmBtn, anotacoesEl, activeCustomTab === 'gm');
        applyCrisTabButtonStyle(owlBtn, anotacoesEl, activeCustomTab === 'owlbear');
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

        if (tabKey === 'owlbear') {
            applyOwlbearPanelSize(owlPanel);
        }

        setNativeCampaignTabsHidden(true);
        refreshTabButtonsState();
    }

    function closeCampaignCustomTabs() {
        const gmPanel = document.getElementById(GM_PANEL_ID);
        const owlPanel = document.getElementById(OWL_PANEL_ID);

        if (gmPanel) gmPanel.style.display = 'none';
        if (owlPanel) owlPanel.style.display = 'none';

        isOwlbearExpanded = false;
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

    function attachHoverEffect(btn, tabKey) {
        if (btn.dataset.crisHoverBound === '1') return;
        btn.dataset.crisHoverBound = '1';
        btn.addEventListener('mouseenter', () => {
            if (activeCustomTab !== tabKey) {
                btn.style.background = 'rgba(168, 85, 247, 0.1)';
                btn.style.borderColor = 'rgba(168, 85, 247, 0.45)';
                btn.style.color = '#f3e8ff';
            }
        });
        btn.addEventListener('mouseleave', () => {
            if (activeCustomTab !== tabKey) {
                refreshTabButtonsState();
            }
        });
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
            gmBtn.innerHTML = `<span style="color:#a855f7;">◆</span> ESCUDO DO MESTRE`;
            gmBtn.addEventListener('click', (ev) => {
                ev.preventDefault();
                ev.stopPropagation();
                toggleCampaignCustomTab('gm');
            });
            attachHoverEffect(gmBtn, 'gm');
        }

        let owlBtn = document.querySelector(`[${OWL_TAB_ATTR}="1"]`);
        if (!owlBtn) {
            owlBtn = document.createElement(tagName);
            owlBtn.setAttribute(OWL_TAB_ATTR, '1');
            if (owlBtn.tagName === 'BUTTON') owlBtn.type = 'button';
            else if (owlBtn.tagName === 'A') owlBtn.href = '#owlbear-campanha';
            owlBtn.innerHTML = `<span style="color:#a855f7;">◈</span> OWLBEAR`;
            owlBtn.addEventListener('click', (ev) => {
                ev.preventDefault();
                ev.stopPropagation();
                toggleCampaignCustomTab('owlbear');
            });
            attachHoverEffect(owlBtn, 'owlbear');
        }

        if (anotacoesEl.nextElementSibling !== gmBtn) {
            anotacoesEl.insertAdjacentElement('afterend', gmBtn);
        }
        if (gmBtn.nextElementSibling !== owlBtn) {
            gmBtn.insertAdjacentElement('afterend', owlBtn);
        }

        refreshTabButtonsState();
    }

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