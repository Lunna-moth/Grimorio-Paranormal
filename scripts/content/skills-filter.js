// C.R.I.S. — módulos da etapa 4
window.CRIS = window.CRIS || {};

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
