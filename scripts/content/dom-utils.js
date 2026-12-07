// C.R.I.S. — módulos da etapa 4
window.CRIS = window.CRIS || {};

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
