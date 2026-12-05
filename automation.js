// automation.js
window.CRIS = window.CRIS || {};

window.CRIS.testMod = window.CRIS.testMod || {
    dice: 0,
    flat: 0
};

window.CRIS.testModUI = window.CRIS.testModUI || {
    visible: true
};

chrome.storage.local.get(['testModVisible'], (result) => {
    if (typeof result.testModVisible === 'boolean') {
        window.CRIS.testModUI.visible = result.testModVisible;
        window.CRIS.createTestModifierUI();
    }
});

window.CRIS.forceReactClick = function(element) {
    if (!element) return false;
    const events = ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'];
    events.forEach(type => element.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, view: window })));
    const key = Object.keys(element).find(k => k.startsWith('__reactProps$'));
    if (key && element[key]) {
        const props = element[key];
        const eventStub = { preventDefault: () => {}, stopPropagation: () => {}, target: element, currentTarget: element };
        if (props.onMouseDown) props.onMouseDown(eventStub);
        if (props.onClick) props.onClick(eventStub);
    }
    return true;
};

window.CRIS.setValue = function(el, value, fieldName) {
    if (!el) return false;
    try {
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
        setter.call(el, value);
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
        el.dispatchEvent(new Event("blur", { bubbles: true }));
        if (window.CRIS.state && window.CRIS.state.debugMode) {
            el.style.transition = "background-color 0.3s";
            el.style.backgroundColor = "rgba(0, 229, 255, 0.5)";
            setTimeout(() => { el.style.backgroundColor = ""; }, 1000);
            window.CRIS.log(`${fieldName} -> ${value}`, "success");
        }
        return true;
    } catch (e) {
        return false;
    }
};

window.CRIS.findInputByContext = function(text) {
    const elements = Array.from(document.querySelectorAll("div, span, label, p, h1, h2, h3"));
    const labelEl = elements.find(el => el.textContent.trim() === text && el.children.length === 0);
    if (!labelEl) return null;
    let parent = labelEl.parentElement;
    for (let i = 0; i < 4; i++) {
        if (!parent) break;
        const input = parent.querySelector("input");
        if (input) return input;
        parent = parent.parentElement;
    }
    return null;
};

window.CRIS.setTestModVisible = function(visible) {
    window.CRIS.testModUI.visible = Boolean(visible);
    chrome.storage.local.set({ testModVisible: window.CRIS.testModUI.visible });

    const existingPanel = document.getElementById("cris-test-mod");
    if (!window.CRIS.testModUI.visible && existingPanel) {
        existingPanel.remove();
    }

    window.CRIS.createTestModifierUI();
};

window.CRIS.isFichaPage = function() {
    const path = window.location.pathname || '';
    const isAgenteRoute = /\/agentes?\/[^/]+/i.test(path);
    const hasSheetElements = Boolean(
        document.querySelector('button.attr') ||
        document.querySelector('button.roll-button') ||
        document.querySelector('input.roll-dice-input')
    );
    return isAgenteRoute || hasSheetElements;
};

// 🆕 NOVA FUNÇÃO: Verifica se a aba "COMBATE" está ativa
window.CRIS.isCombatTabActive = function() {
    const activeTab = document.querySelector('button.tab.active');
    if (!activeTab) return false;
    return activeTab.textContent.trim().toUpperCase() === 'COMBATE';
};

window.CRIS.findRightColumnAnchor = function() {
    if (!window.CRIS.isFichaPage()) {
        return null;
    }

    // 1. Botão "Novo Ataque" ou classe add-button
    const novoAtaqueBtn = Array.from(document.querySelectorAll('button')).find((b) => {
        const txt = (b.textContent || '').trim().toLowerCase();
        return txt.includes('novo ataque') || b.classList.contains('add-button');
    });

    if (novoAtaqueBtn && novoAtaqueBtn.parentElement) {
        return {
            parent: novoAtaqueBtn.parentElement,
            beforeEl: novoAtaqueBtn,
            source: 'novoAtaqueBtn'
        };
    }

    // 2. Texto "Você ainda não possui ataques"
    const semAtaquesEl = Array.from(document.querySelectorAll('div, p, span, h1, h2, h3, h4')).find(
        (el) => el.children.length === 0 && el.textContent && el.textContent.includes('Você ainda não possui ataques')
    );

    if (semAtaquesEl && semAtaquesEl.parentElement) {
        return {
            parent: semAtaquesEl.parentElement,
            beforeEl: semAtaquesEl,
            source: 'semAtaquesEl'
        };
    }

    // 3. Input "Rolar dados" na coluna da direita
    const rollDiceInput = document.querySelector('input.roll-dice-input');
    if (rollDiceInput && rollDiceInput.parentElement) {
        return {
            parent: rollDiceInput.parentElement.parentElement || rollDiceInput.parentElement,
            beforeEl: rollDiceInput.parentElement.nextElementSibling || null,
            source: 'rollDiceInput'
        };
    }

    return null;
};

window.CRIS.createToggleModButton = function(anchor) {
    const isDebug = Boolean(window.CRIS.state && window.CRIS.state.debugMode === true);
    let toggleBtn = document.getElementById("cris-toggle-mod-btn");

    // Se não for debug, não for a aba de combate, ou não tiver âncora, remove o botão
    if (!isDebug || !window.CRIS.isCombatTabActive() || !anchor || !anchor.parent) {
        if (toggleBtn) toggleBtn.remove();
        return null;
    }

    const isVisible = Boolean(window.CRIS.testModUI && window.CRIS.testModUI.visible);

    if (!toggleBtn) {
        toggleBtn = document.createElement("button");
        toggleBtn.id = "cris-toggle-mod-btn";
        toggleBtn.type = "button";
        toggleBtn.onclick = () => {
            window.CRIS.setTestModVisible(!window.CRIS.testModUI.visible);
        };
    }

    toggleBtn.innerText = isVisible ? "− Remover Modificador" : "+ Adicionar Modificador";
    toggleBtn.style.cssText = `
        align-self: flex-start;
        margin: 10px 0 6px 0;
        padding: 6px 12px;
        background: ${isVisible ? '#252b3b' : '#00e5ff'};
        color: ${isVisible ? '#e0e6ed' : '#000'};
        border: 1px solid ${isVisible ? '#4a5568' : '#00e5ff'};
        border-radius: 6px;
        font-family: sans-serif;
        font-size: 12px;
        font-weight: bold;
        cursor: pointer;
    `;

    if (!anchor.parent.contains(toggleBtn)) {
        if (anchor.beforeEl && anchor.beforeEl.parentElement === anchor.parent) {
            anchor.parent.insertBefore(toggleBtn, anchor.beforeEl);
        } else {
            anchor.parent.prepend(toggleBtn);
        }
    }

    return toggleBtn;
};


window.CRIS.createTestModifierUI = function() {
    // 🆕 VERIFICAÇÃO CRUCIAL: Se não for a aba Combate, remove tudo e para.
    if (!window.CRIS.isCombatTabActive()) {
        const btn = document.getElementById("cris-toggle-mod-btn");
        const panel = document.getElementById("cris-test-mod");
        if (btn) btn.remove();
        if (panel) panel.remove();
        return;
    }

    const anchor = window.CRIS.findRightColumnAnchor();

    // Se não estiver na ficha, remove botão e painel
    if (!anchor || !anchor.parent) {
        const btn = document.getElementById("cris-toggle-mod-btn");
        const panel = document.getElementById("cris-test-mod");
        if (btn) btn.remove();
        if (panel) panel.remove();
        return;
    }

    const toggleBtn = window.CRIS.createToggleModButton(anchor);
    const isVisible = Boolean(window.CRIS.testModUI && window.CRIS.testModUI.visible);

    let container = document.getElementById("cris-test-mod");
    if (!isVisible) {
        if (container) container.remove();
        return;
    }

    if (container) {
        const expectedNext = toggleBtn ? toggleBtn.nextSibling : (anchor.beforeEl || null);
        if (container.parentElement !== anchor.parent || container !== expectedNext) {
            anchor.parent.insertBefore(container, expectedNext);
        }
        return;
    }

    container = document.createElement("div");
    container.id = "cris-test-mod";
    container.style.cssText = `
        position: relative;
        width: 100%;
        max-width: 380px;
        margin: 6px 0 16px 0;
        background: rgba(12, 18, 30, 0.96);
        color: #fff;
        border: 2px solid #00e5ff;
        border-radius: 8px;
        padding: 14px;
        font-family: sans-serif;
        box-shadow: 0 8px 20px rgba(0, 0, 0, 0.45);
        display: flex;
        flex-direction: column;
        gap: 10px;
        box-sizing: border-box;
    `;

    container.innerHTML = `
        <h3 style="margin: 0 0 4px 0; text-align: center; color: #00e5ff; font-size: 13px; text-transform: uppercase; border-bottom: 1px solid #333; padding-bottom: 6px;">Modificador de Testes</h3>

        <div style="display: flex; justify-content: space-between; align-items: center;">
            <span style="font-size: 12px; color: #ccc;">Dados Bônus (Vantagem/Desv.):</span>
            <div style="display: flex; gap: 5px; align-items: center;">
                <button id="cris-dice-minus" type="button" style="background: #333; color: #fff; border: 1px solid #555; border-radius: 4px; width: 25px; height: 25px; cursor: pointer;">-</button>
                <input type="number" id="cris-dice-val" value="${window.CRIS.testMod.dice}" readonly style="width: 40px; text-align: center; background: #000; color: #fff; border: 1px solid #555; border-radius: 4px; height: 25px; font-weight: bold;">
                <button id="cris-dice-plus" type="button" style="background: #333; color: #fff; border: 1px solid #555; border-radius: 4px; width: 25px; height: 25px; cursor: pointer;">+</button>
            </div>
        </div>

        <div style="display: flex; justify-content: space-between; align-items: center;">
            <span style="font-size: 12px; color: #ccc;">Valor Bônus:</span>
            <div style="display: flex; gap: 5px; align-items: center;">
                <button id="cris-flat-minus" type="button" style="background: #333; color: #fff; border: 1px solid #555; border-radius: 4px; width: 25px; height: 25px; cursor: pointer;">-</button>
                <input type="number" id="cris-flat-val" value="${window.CRIS.testMod.flat}" readonly style="width: 40px; text-align: center; background: #000; color: #fff; border: 1px solid #555; border-radius: 4px; height: 25px; font-weight: bold;">
                <button id="cris-flat-plus" type="button" style="background: #333; color: #fff; border: 1px solid #555; border-radius: 4px; width: 25px; height: 25px; cursor: pointer;">+</button>
            </div>
        </div>

        <button id="cris-reset-mod" type="button" style="margin-top: 4px; padding: 6px; background: #ff3d3d; color: #fff; border: none; border-radius: 4px; font-weight: bold; cursor: pointer; font-size: 12px;">Resetar Modificadores</button>
    `;

    const insertTarget = toggleBtn ? toggleBtn.nextSibling : (anchor.beforeEl || null);
    anchor.parent.insertBefore(container, insertTarget);

    const diceVal = document.getElementById("cris-dice-val");
    const flatVal = document.getElementById("cris-flat-val");

    document.getElementById("cris-dice-minus").onclick = () => {
        if (window.CRIS.testMod.dice > -2) {
            window.CRIS.testMod.dice--;
            diceVal.value = window.CRIS.testMod.dice;
        }
    };
    document.getElementById("cris-dice-plus").onclick = () => {
        if (window.CRIS.testMod.dice < 2) {
            window.CRIS.testMod.dice++;
            diceVal.value = window.CRIS.testMod.dice;
        }
    };

    document.getElementById("cris-flat-minus").onclick = () => {
        window.CRIS.testMod.flat -= 1;
        flatVal.value = window.CRIS.testMod.flat;
    };
    document.getElementById("cris-flat-plus").onclick = () => {
        window.CRIS.testMod.flat += 1;
        flatVal.value = window.CRIS.testMod.flat;
    };

    document.getElementById("cris-reset-mod").onclick = () => {
        window.CRIS.testMod.dice = 0;
        window.CRIS.testMod.flat = 0;
        diceVal.value = 0;
        flatVal.value = 0;
    };
};

window.CRIS.createUIButton = function() {
    if (!window.CRIS.state || !window.CRIS.state.debugMode) {
        const existente = document.getElementById("cris-auto-btn");
        if (existente) existente.remove();
        return;
    }

    if (!document.getElementById("cris-auto-btn")) {
        const btn = document.createElement("button");
        btn.id = "cris-auto-btn";
        btn.innerText = "⚡ Aplicar Modificações";
        btn.style.cssText = `
            position: fixed; top: 70px; right: 20px; z-index: 2147483647;
            padding: 10px 16px; background: #00e676; color: #000;
            font-weight: bold; border: none; border-radius: 8px;
            cursor: pointer; box-shadow: 0 4px 12px rgba(0,0,0,0.5);
            font-family: sans-serif; transition: transform 0.2s;
        `;
        btn.onclick = () => {
            const nameInput = window.CRIS.findInputByContext("PERSONAGEM");
            if (nameInput) window.CRIS.setValue(nameInput, "ALASTOR CORTEZ (MOD)", "Nome");
        };
        document.body.appendChild(btn);
    }
};

window.CRIS.removeAds = function() {
    const possibleAds = Array.from(document.querySelectorAll('a, div, img, span')).filter(el => {
        if (el.tagName === 'A' && el.href && el.href.includes('rpgpedia')) return true;
        if (el.tagName === 'IMG' && el.src && el.src.includes('rpgpedia')) return true;
        if (el.textContent && el.textContent.includes('A FICHA DE ORDEM PARANORMAL CHEGOU!')) return true;
        return false;
    });

    possibleAds.forEach(el => {
        let container = el;
        for (let i = 0; i < 4; i++) {
            if (container.parentElement) {
                const style = window.getComputedStyle(container.parentElement);
                if (style.position === 'fixed' || style.position === 'absolute' || container.parentElement.tagName === 'A') {
                    container = container.parentElement;
                }
            }
        }
        if (container.style.display !== 'none') {
            container.style.display = 'none';
            if (window.CRIS.log) window.CRIS.log('🛡️ Anúncio da RPGPedia bloqueado!', 'success');
        }
    });
};

window.CRIS.skillFilter = window.CRIS.skillFilter || {
    onlyTrained: false
};

window.CRIS.findSkillsSectionAnchor = function() {
    const rollBtn = document.querySelector('button.roll-button');
    if (!rollBtn) return null;

    let current = rollBtn.parentElement;
    let bestContainer = null;

    for (let i = 0; i < 8 && current; i++) {
        const rollButtonsCount = current.querySelectorAll('button.roll-button').length;
        if (rollButtonsCount >= 5) {
            bestContainer = current;
        }
        current = current.parentElement;
    }

    if (!bestContainer) return null;

    const heading = Array.from(bestContainer.querySelectorAll('h1, h2, h3, h4, div, span, p')).find(
        (el) => el.children.length === 0 && /^perícias$/i.test(el.textContent.trim())
    );

    if (heading && heading.parentElement) {
        return {
            container: bestContainer,
            insertParent: heading.parentElement,
            insertBefore: heading.nextSibling
        };
    }

    return {
        container: bestContainer,
        insertParent: bestContainer,
        insertBefore: bestContainer.firstChild
    };
};

window.CRIS.getSkillRowInfo = function(rollBtn) {
    let linha = rollBtn.parentElement;
    let rowEl = null;

    for (let i = 0; i < 6 && linha; i++) {
        const hasTreinoBtn = Array.from(linha.querySelectorAll('button')).some((b) => {
            if (b === rollBtn || b.classList.contains('roll-button')) return false;
            const txt = b.textContent.trim();
            return /^(0|5|10|15)$/.test(txt);
        });
        if (hasTreinoBtn) {
            rowEl = linha;
            break;
        }
        linha = linha.parentElement;
    }

    if (!rowEl) return null;

    const attrs = ['AGI', 'FOR', 'INT', 'PRE', 'VIG'];
    const numButtons = Array.from(rowEl.querySelectorAll('button')).filter((b) => {
        if (b === rollBtn || b.classList.contains('roll-button')) return false;
        const txt = b.textContent.trim();
        if (!txt || attrs.includes(txt) || /[A-Za-zÀ-ÿ]/.test(txt)) return false;
        return /^-?\d+$/.test(txt);
    });

    const treinoBtn = numButtons.find((b) => /^(0|5|10|15)$/.test(b.textContent.trim())) || numButtons[0];
    const treinoVal = treinoBtn ? (parseInt(treinoBtn.textContent.trim(), 10) || 0) : 0;

    return { rowEl, treinoVal };
};

window.CRIS.applySkillsFilter = function() {
    const rollBtns = Array.from(document.querySelectorAll('button.roll-button'));
    const onlyTrained = Boolean(window.CRIS.skillFilter && window.CRIS.skillFilter.onlyTrained);

    rollBtns.forEach((rollBtn) => {
        const info = window.CRIS.getSkillRowInfo(rollBtn);
        if (!info || !info.rowEl) return;

        if (!onlyTrained) {
            info.rowEl.style.display = '';
            return;
        }

        const isTrained = [5, 10, 15].includes(info.treinoVal);
        info.rowEl.style.display = isTrained ? '' : 'none';
    });

    const btnAll = document.getElementById('cris-filter-all');
    const btnTrained = document.getElementById('cris-filter-trained');

    if (btnAll && btnTrained) {
        if (!onlyTrained) {
            btnAll.style.background = '#f4f4f6';
            btnAll.style.color = '#0b0d12';
            btnTrained.style.background = '#11131a';
            btnTrained.style.color = '#f4f4f6';
        } else {
            btnTrained.style.background = '#f4f4f6';
            btnTrained.style.color = '#0b0d12';
            btnAll.style.background = '#11131a';
            btnAll.style.color = '#f4f4f6';
        }
    }
};

window.CRIS.createSkillsFilterUI = function() {
    const anchor = window.CRIS.findSkillsSectionAnchor();
    if (!anchor || !anchor.insertParent) return;

    let bar = document.getElementById('cris-skills-filter-bar');

    if (bar) {
        if (!anchor.insertParent.contains(bar)) {
            anchor.insertParent.insertBefore(bar, anchor.insertBefore || null);
        }
        window.CRIS.applySkillsFilter();
        return;
    }

    bar = document.createElement('div');
    bar.id = 'cris-skills-filter-bar';
    bar.style.cssText = `
        display: inline-flex;
        align-items: stretch;
        margin: 8px 0 12px 0;
        border: 1px solid rgba(255, 255, 255, 0.16);
        border-radius: 3px;
        overflow: hidden;
        font-family: sans-serif;
        user-select: none;
    `;

    bar.innerHTML = `
        <button id="cris-filter-all" type="button" style="
            padding: 10px 18px;
            font-size: 13px;
            font-weight: 800;
            letter-spacing: 0.5px;
            text-transform: uppercase;
            border: none;
            cursor: pointer;
            background: #f4f4f6;
            color: #0b0d12;
            transition: background 0.15s ease, color 0.15s ease;
        ">TODAS AS PERÍCIAS</button>
        <button id="cris-filter-trained" type="button" style="
            padding: 10px 18px;
            font-size: 13px;
            font-weight: 800;
            letter-spacing: 0.5px;
            text-transform: uppercase;
            border: none;
            border-left: 1px solid rgba(255, 255, 255, 0.12);
            cursor: pointer;
            background: #11131a;
            color: #f4f4f6;
            transition: background 0.15s ease, color 0.15s ease;
        ">APENAS TREINADAS</button>
    `;

    anchor.insertParent.insertBefore(bar, anchor.insertBefore || null);

    document.getElementById('cris-filter-all').onclick = () => {
        window.CRIS.skillFilter.onlyTrained = false;
        window.CRIS.applySkillsFilter();
    };

    document.getElementById('cris-filter-trained').onclick = () => {
        window.CRIS.skillFilter.onlyTrained = true;
        window.CRIS.applySkillsFilter();
    };

    window.CRIS.applySkillsFilter();
};

const syncAllUI = () => {
    window.CRIS.createUIButton();
    window.CRIS.createSkillsFilterUI();
    window.CRIS.createTestModifierUI();
};

syncAllUI();
setInterval(syncAllUI, 1500);
setInterval(window.CRIS.removeAds, 1000);