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

    // Força o React a aceitar o novo valor (Hack do _valueTracker)
    function setReactInputValue(inputEl, newValue) {
        if (!inputEl) return false;
        const strVal = String(newValue);
        const lastValue = inputEl.value;

        try { inputEl.focus({ preventScroll: true }); } catch (_) {}

        // 1. Hack para React 16+
        const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        if (nativeInputValueSetter) {
            nativeInputValueSetter.call(inputEl, strVal);
        } else {
            inputEl.value = strVal;
        }

        // 2. Atualiza o rastreador interno do React
        if (inputEl._valueTracker) {
            inputEl._valueTracker.setValue(lastValue);
        }

        // 3. Dispara eventos
        inputEl.dispatchEvent(new Event('input', { bubbles: true, cancelable: true }));
        inputEl.dispatchEvent(new Event('change', { bubbles: true, cancelable: true }));
        
        setTimeout(() => { try { inputEl.blur(); } catch (_) {} }, 50);

        if (window.CRIS.state && window.CRIS.state.debugMode && typeof window.CRIS.log === 'function') {
            window.CRIS.log(`Defesa (Outros) -> ${strVal}`, 'success');
        }
        return true;
    }

    // Busca o input "Outros." de forma cirúrgica
    window.CRIS.findDefenseOutrosInput = function () {
        // 1. Tenta achar pela label "Outros." exata
        const labels = Array.from(document.querySelectorAll('div, span, p, label')).filter(el => 
            el.children.length === 0 && /^outros\.?$/i.test(el.textContent.trim())
        );
        
        if (labels.length > 0) {
            const label = labels[0];
            // O input geralmente fica logo ACIMA da label
            if (label.previousElementSibling && label.previousElementSibling.tagName === 'INPUT') {
                return label.previousElementSibling;
            }
            // Ou no mesmo container
            if (label.parentElement) {
                const inp = label.parentElement.querySelector('input[type="number"]');
                if (inp && isVisible(inp)) return inp;
            }
        }

        // 2. Fallback: Varre todos os inputs e pega o que está logo acima do texto "Outros."
        const allInputs = Array.from(document.querySelectorAll('input[type="number"]')).filter(isVisible);
        
        for (let input of allInputs) {
            const nextEl = input.nextElementSibling;
            if (nextEl && /outros/i.test(nextEl.textContent)) {
                return input;
            }
            // Verifica se o texto "Outros" está no mesmo pai, mas não no input
            if (input.parentElement && /outros/i.test(input.parentElement.textContent) && input.parentElement.textContent.length < 20) {
                return input;
            }
        }

        return null;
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
            chrome.storage.local.get(['condicoes'], (result) => {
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
            chrome.storage.onChanged.addListener((changes) => {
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