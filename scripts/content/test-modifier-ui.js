// C.R.I.S. — módulos da etapa 4
window.CRIS = window.CRIS || {};

window.CRIS.testMod = window.CRIS.testMod || {
    dice: 0,
    flat: 0
};

window.CRIS.testModUI = window.CRIS.testModUI || {
    visible: true
};

window.CRIS.storage.get(['testModVisible'], (result) => {
    if (typeof result.testModVisible === 'boolean') {
        window.CRIS.testModUI.visible = result.testModVisible;
        window.CRIS.createTestModifierUI();
    }
});

window.CRIS.setTestModVisible = function(visible) {
    window.CRIS.testModUI.visible = Boolean(visible);
    window.CRIS.storage.set({ testModVisible: window.CRIS.testModUI.visible });

    const existingPanel = document.getElementById("cris-test-mod");
    if (!window.CRIS.testModUI.visible && existingPanel) {
        existingPanel.remove();
    }

    window.CRIS.createTestModifierUI();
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
    toggleBtn.className = `cris-mod-toggle${isVisible ? ' is-visible' : ''}`;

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
    container.className = 'cris-test-mod-panel';

    container.innerHTML = `
        <h3 class="cris-mod-title">Modificador de Testes</h3>

        <div class="cris-mod-row">
            <span class="cris-mod-label">Dados Bônus <small>(Vantagem/Desv.)</small></span>
            <div class="cris-mod-control">
                <button id="cris-dice-minus" class="cris-mod-step" type="button" aria-label="Diminuir dados bônus">−</button>
                <input type="number" id="cris-dice-val" value="${window.CRIS.testMod.dice}" readonly aria-label="Quantidade de dados bônus">
                <button id="cris-dice-plus" class="cris-mod-step" type="button" aria-label="Aumentar dados bônus">+</button>
            </div>
        </div>

        <div class="cris-mod-row">
            <span class="cris-mod-label">Valor Bônus</span>
            <div class="cris-mod-control">
                <button id="cris-flat-minus" class="cris-mod-step" type="button" aria-label="Diminuir valor bônus">−</button>
                <input type="number" id="cris-flat-val" value="${window.CRIS.testMod.flat}" readonly aria-label="Valor bônus">
                <button id="cris-flat-plus" class="cris-mod-step" type="button" aria-label="Aumentar valor bônus">+</button>
            </div>
        </div>

        <button id="cris-reset-mod" class="cris-mod-reset" type="button">Resetar modificadores</button>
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
