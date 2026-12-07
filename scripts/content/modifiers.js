window.CRIS = window.CRIS || {};

window.CRIS.getSkillModifiers = function(rollBtn) {
    if (!rollBtn) return { treino: 0, outros: 0 };
    let linha = rollBtn.parentElement;
    let linhaEncontrada = null;
    for (let i = 0; i < 6 && linha; i++) {
        const temInput = linha.querySelector('input');
        const temBotao = linha.querySelectorAll('button').length >= 2;
        if (temInput && temBotao) {
            linhaEncontrada = linha;
            break;
        }
        linha = linha.parentElement;
    }

    let treino = 0;
    let outros = 0;
    let treinoEl = null;
    let outrosEl = null;

    if (linhaEncontrada) {
        const inputs = Array.from(linhaEncontrada.querySelectorAll('input'));
        if (inputs.length > 0) {
            outrosEl = inputs[inputs.length - 1];
            outros = parseInt((outrosEl.value || '').trim(), 10) || 0;
        }

        const attrs = ['AGI', 'FOR', 'INT', 'PRE', 'VIG'];
        const botoes = Array.from(linhaEncontrada.querySelectorAll('button')).filter((b) => {
            if (b === rollBtn || b.classList.contains('roll-button')) return false;
            const txt = b.textContent.trim();
            if (!txt || attrs.includes(txt)) return false;
            if (/[A-Za-zÀ-ÿ]/.test(txt)) return false;
            return /^-?\d+$/.test(txt);
        });

        if (botoes.length > 0) {
            treinoEl = botoes.find((b) => ['0', '5', '10', '15'].includes(b.textContent.trim())) || botoes[0];
            treino = parseInt(treinoEl.textContent.trim(), 10) || 0;
        }
    }

    if (treinoEl) window.CRIS.drawBox(treinoEl, '#00e676', `Treino (${treino})`);
    if (outrosEl) window.CRIS.drawBox(outrosEl, '#ffb300', `Outros (${outros})`);

    return { treino, outros };
};
