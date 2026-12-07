// defense.js — Automação da Defesa (campo "Outros." e alternador Caído CaC/Distância)
(() => {
    window.CRIS = window.CRIS || {};

    window.CRIS.defenseMod = window.CRIS.defenseMod || {
        caidoMode: 'melee', // 'melee' (-5 CaC) ou 'ranged' (+5 Distância)
        baseOutros: 0,
        lastAppliedValue: null,
        lastDelta: 0
    };

    let intervalId = null;
    let stopped = false;

    function isContextValid() {
        if (stopped) return false;
        try {
            return Boolean(
                typeof chrome !== 'undefined' &&
                chrome.runtime &&
                typeof chrome.runtime.id === 'string' &&
                chrome.runtime.id.length > 0 &&
                chrome.storage &&
                chrome.storage.local
            );
        } catch (_) { return false; }
    }

    function stopScript() {
        stopped = true;
        if (intervalId !== null) { clearInterval(intervalId); intervalId = null; }
    }

    function isVisible(el) {
        if (!el || typeof el.getBoundingClientRect !== 'function') return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
    }

    // Atualiza inputs controlados pelo React usando o setter nativo e eventos reais de formulário.
    function setReactInputValue(inputEl, newValue) {
        if (!inputEl || !(inputEl instanceof window.HTMLInputElement)) return false;

        const strVal = String(newValue);
        const previousValue = inputEl.value;
        if (previousValue === strVal) return true;

        try { inputEl.focus({ preventScroll: true }); } catch (_) {}

        const descriptor = Object.getOwnPropertyDescriptor(
            window.HTMLInputElement.prototype,
            'value'
        );

        if (descriptor && typeof descriptor.set === 'function') {
            descriptor.set.call(inputEl, strVal);
        } else {
            inputEl.value = strVal;
        }

        // O React compara o valor atual com o _valueTracker antes de processar onChange.
        if (inputEl._valueTracker && typeof inputEl._valueTracker.setValue === 'function') {
            inputEl._valueTracker.setValue(previousValue);
        }

        let inputEvent;
        try {
            inputEvent = new InputEvent('input', {
                bubbles: true,
                composed: true,
                inputType: 'insertText',
                data: strVal
            });
        } catch (_) {
            inputEvent = new Event('input', { bubbles: true, composed: true });
        }
        inputEl.dispatchEvent(inputEvent);
        inputEl.dispatchEvent(new Event('change', { bubbles: true, composed: true }));

        // Alguns formulários só consolidam o valor após perder o foco.
        requestAnimationFrame(() => {
            try { inputEl.dispatchEvent(new Event('blur', { bubbles: false })); } catch (_) {}
            try { inputEl.blur(); } catch (_) {}
        });

        if (window.CRIS.state && window.CRIS.state.debugMode && typeof window.CRIS.log === 'function') {
            window.CRIS.log(`Defesa (Outros) -> ${strVal}`, 'success');
        }
        return true;
    }

    // Busca o campo "Outros" visualmente associado ao bloco Defesa.
    // Não usa o primeiro label encontrado na página: a ficha contém vários campos numéricos.
    window.CRIS.findDefenseOutrosInput = function () {
        const anchor = window.CRIS.findDefenseLeftAnchor();
        if (!anchor || !anchor.target) return null;

        const defenseRect = anchor.target.getBoundingClientRect();
        const center = (rect) => ({
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2
        });
        const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
        const defenseCenter = center(defenseRect);

        const numericInputs = Array.from(document.querySelectorAll('input'))
            .filter(input => {
                if (!isVisible(input) || input.disabled || input.readOnly) return false;
                const type = (input.type || '').toLowerCase();
                return ['number', 'text', 'tel'].includes(type) &&
                    /^[-+]?\d*$/.test((input.value || '').trim());
            });
        if (!numericInputs.length) return null;

        const labels = Array.from(document.querySelectorAll('div, span, p, label'))
            .filter(el => el.children.length === 0 && isVisible(el) &&
                /^outros\.?$/i.test((el.textContent || '').trim()));

        // Prioriza o label "Outros" mais próximo do título Defesa.
        const defenseLabel = labels
            .map(label => ({ label, d: distance(center(label.getBoundingClientRect()), defenseCenter) }))
            .sort((a, b) => a.d - b.d)[0];

        if (defenseLabel && defenseLabel.d < 260) {
            const labelCenter = center(defenseLabel.label.getBoundingClientRect());
            const nearest = numericInputs
                .map(input => ({ input, d: distance(center(input.getBoundingClientRect()), labelCenter) }))
                .sort((a, b) => a.d - b.d)[0];
            if (nearest && nearest.d < 100) return nearest.input;
        }

        // Fallback geométrico: os dois campos de Defesa ficam imediatamente próximos
        // ao título; Outros é o campo mais à direita desse pequeno conjunto.
        const nearby = numericInputs
            .map(input => ({ input, rect: input.getBoundingClientRect() }))
            .filter(item => distance(center(item.rect), defenseCenter) < 190)
            .sort((a, b) => {
                const da = distance(center(a.rect), defenseCenter);
                const db = distance(center(b.rect), defenseCenter);
                return da - db || b.rect.left - a.rect.left;
            });
        if (!nearby.length) return null;

        const minDistance = distance(center(nearby[0].rect), defenseCenter);
        const defenseInputs = nearby.filter(item =>
            distance(center(item.rect), defenseCenter) <= minDistance + 65
        );
        defenseInputs.sort((a, b) => b.rect.left - a.rect.left);
        return defenseInputs[0].input;
    };

    window.CRIS.findDefenseLeftAnchor = function () {
        const defesaLabel = Array.from(document.querySelectorAll('div, span, p, h3')).find(el => {
            if (el.children.length > 0 || !isVisible(el)) return false;
            return /^defesa$/i.test((el.textContent || '').trim());
        });
        if (!defesaLabel) return null;
        return { target: defesaLabel, parent: defesaLabel.parentElement };
    };

    window.CRIS.getDefenseConditionDelta = function (condicoesAtuais = {}) {
        let delta = 0;
        if (condicoesAtuais.caido) delta += window.CRIS.defenseMod.caidoMode === 'ranged' ? 5 : -5;
        if (condicoesAtuais.indefeso) delta -= 10;
        else if (condicoesAtuais.desprevenido) delta -= 5;
        if (condicoesAtuais.vulneravel) delta -= 2;
        return delta;
    };

    window.CRIS.createCaidoDefenseToggle = function (anchor, condicoesAtuais = {}) {
        let btn = document.getElementById('cris-caido-def-toggle');
        
        if (!condicoesAtuais.caido || !anchor || !anchor.target || !anchor.parent) {
            if (btn) btn.remove();
            return;
        }

        const isRanged = window.CRIS.defenseMod.caidoMode === 'ranged';

        if (!btn) {
            btn = document.createElement('button');
            btn.id = 'cris-caido-def-toggle';
            btn.type = 'button';
            btn.onclick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                window.CRIS.defenseMod.caidoMode = window.CRIS.defenseMod.caidoMode === 'ranged' ? 'melee' : 'ranged';
                const isR = window.CRIS.defenseMod.caidoMode === 'ranged';
                btn.innerHTML = isR ? `+5 Dist.` : `-5 CaC`;
                btn.style.borderColor = isR ? '#00e676' : '#ff5252';
                btn.style.backgroundColor = isR ? 'rgba(0, 230, 118, 0.15)' : 'rgba(255, 82, 82, 0.15)';
                btn.style.color = isR ? '#00e676' : '#ff5252';
                
                setTimeout(() => { window.CRIS.syncDefenseModifiers(); }, 50);
            };
        }

        // CSS MENOR E ALINHADO À ESQUERDA
        btn.innerHTML = isRanged ? `+5 Dist.` : `-5 CaC`;
        btn.style.cssText = `
            display: inline-flex;
            align-items: center;
            justify-content: center;
            margin-right: 6px;
            padding: 1px 4px;
            font-size: 9px;
            font-weight: bold;
            border-radius: 3px;
            cursor: pointer;
            border: 1px solid ${isRanged ? '#00e676' : '#ff5252'};
            background: ${isRanged ? 'rgba(0, 230, 118, 0.15)' : 'rgba(255, 82, 82, 0.15)'};
            color: ${isRanged ? '#00e676' : '#ff5252'};
            white-space: nowrap;
            transition: all 0.2s ease;
            font-family: sans-serif;
            vertical-align: middle;
            transform: translateY(-1px);
        `;

        if (anchor.target.previousElementSibling !== btn) {
            anchor.target.insertAdjacentElement('beforebegin', btn);
        }
    };

    window.CRIS.applyDefenseDelta = function (outrosInput, delta) {
        if (!outrosInput) return;

        const currentRaw = parseInt((outrosInput.value || '0').trim(), 10) || 0;

        // Se o valor mudou externamente (ex: você digitou), recalcula base
        if (window.CRIS.defenseMod.lastAppliedValue === null || currentRaw !== window.CRIS.defenseMod.lastAppliedValue) {
            window.CRIS.defenseMod.baseOutros = currentRaw - (window.CRIS.defenseMod.lastDelta || 0);
        }

        const targetValue = (window.CRIS.defenseMod.baseOutros || 0) + delta;

        if (currentRaw !== targetValue) {
            setReactInputValue(outrosInput, targetValue);
        }

        window.CRIS.defenseMod.lastDelta = delta;
        window.CRIS.defenseMod.lastAppliedValue = targetValue;
    };

    window.CRIS.syncDefenseModifiers = function () {
        if (!isContextValid()) { stopScript(); return; }
        if (typeof window.CRIS.isFichaPage === 'function' && !window.CRIS.isFichaPage()) {
            const btn = document.getElementById('cris-caido-def-toggle');
            if (btn) btn.remove();
            return;
        }

        const outrosInput = window.CRIS.findDefenseOutrosInput();
        const anchor = window.CRIS.findDefenseLeftAnchor();

        try {
            window.CRIS.storage.get(['condicoes'], (result) => {
                if (!isContextValid()) { stopScript(); return; }
                const condicoesAtuais = (result && result.condicoes) || {};
                const delta = window.CRIS.getDefenseConditionDelta(condicoesAtuais);

                if (anchor) window.CRIS.createCaidoDefenseToggle(anchor, condicoesAtuais);
                
                if (outrosInput) {
                    window.CRIS.applyDefenseDelta(outrosInput, delta);
                }
            });
        } catch (_) { stopScript(); }
    };

    try {
        if (isContextValid() && chrome.storage && chrome.storage.onChanged) {
            window.CRIS.storage.onChanged((changes) => {
                if (!isContextValid()) { stopScript(); return; }
                if (changes && changes.condicoes) window.CRIS.syncDefenseModifiers();
            });
        }
    } catch (_) { stopScript(); }

    if (isContextValid()) {
        window.CRIS.syncDefenseModifiers();
        intervalId = setInterval(window.CRIS.syncDefenseModifiers, 800); // Aumentei a frequência para garantir
    }
})();