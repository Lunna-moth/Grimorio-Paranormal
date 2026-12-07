// logic.js
window.CRIS = window.CRIS || {};

window.CRIS.PERICIAS_ATRIBUTOS = {
    "Acrobacia": "AGI", "Adestramento": "PRE", "Artes": "PRE", "Atletismo": "FOR",
    "Atualidades": "INT", "Ciências": "INT", "Crime": "AGI", "Diplomacia": "PRE",
    "Enganação": "PRE", "Fortitude": "VIG", "Furtividade": "AGI", "Iniciativa": "AGI",
    "Intimidação": "PRE", "Intuição": "PRE", "Investigação": "INT", "Luta": "FOR",
    "Medicina": "INT", "Ocultismo": "INT", "Percepção": "PRE", "Pilotagem": "AGI",
    "Pontaria": "AGI", "Profissão": "INT", "Reflexos": "AGI", "Religião": "PRE",
    "Sobrevivência": "INT", "Tática": "INT", "Tecnologia": "INT", "Vontade": "PRE"
};

window.CRIS.getAttributeBtn = function(attrName) {
    const classMap = { 'FOR': 'str', 'AGI': 'dex', 'INT': 'int', 'PRE': 'pre', 'VIG': 'con' };
    const cls = classMap[attrName];
    if (!cls) return null;
    return document.querySelector(`button.attr.${cls}`);
};

window.CRIS.getAttributeValue = function(attrName) {
    const btn = window.CRIS.getAttributeBtn(attrName);
    if (btn) {
        const match = btn.textContent.trim().match(/^-?\d+/);
        return match ? parseInt(match[0], 10) : 0;
    }
    return 0;
};

window.CRIS.getSkillAttributeName = function(nomePericia, nameBtn, rollBtn) {
    const fallback = window.CRIS.PERICIAS_ATRIBUTOS[nomePericia];
    const refEl = rollBtn || nameBtn;
    if (!refEl) return fallback;
    const rect = refEl.getBoundingClientRect();
    const yAlvo = rect.top + (rect.height / 2);
    const validAttrs = ['AGI', 'FOR', 'INT', 'PRE', 'VIG'];
    const dropdownBtns = Array.from(document.querySelectorAll('button.dropdown-button:not(.dropdown-underline)'));
    const rowAttrBtn = dropdownBtns.find((btn) => {
        const r = btn.getBoundingClientRect();
        const txt = btn.textContent.trim();
        return validAttrs.includes(txt) && Math.abs((r.top + r.height / 2) - yAlvo) < 22;
    });
    return rowAttrBtn ? rowAttrBtn.textContent.trim() : fallback;
};
