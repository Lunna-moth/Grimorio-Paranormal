// interceptor.js
window.CRIS = window.CRIS || {};

window.CRIS.showDiceResult = function(title, details, total) {
    if (!window.CRIS.state || !window.CRIS.state.debugMode) return;
    const toast = document.createElement("div");
    toast.style.cssText = `
        position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
        background: #16213e; color: #fff; padding: 20px 30px; border-radius: 12px;
        border: 2px solid #00e5ff; box-shadow: 0 0 30px rgba(0, 229, 255, 0.4);
        z-index: 2147483647; font-family: sans-serif; text-align: center;
        min-width: 300px; animation: cris-pop 0.3s ease-out; pointer-events: none;
    `;
    if (!document.getElementById("cris-anim-style")) {
        const style = document.createElement("style");
        style.id = "cris-anim-style";
        style.innerHTML = `@keyframes cris-pop { 0% { transform: translate(-50%, -50%) scale(0.8); opacity: 0; } 100% { transform: translate(-50%, -50%) scale(1); opacity: 1; } }`;
        document.head.appendChild(style);
    }
    toast.innerHTML = `
        <h2 style="margin: 0 0 10px 0; color: #00e5ff; font-size: 18px;">${title}</h2>
        <p style="margin: 0 0 15px 0; font-size: 13px; color: #aaa; line-height: 1.4;">${details}</p>
        <div style="font-size: 36px; font-weight: bold; color: #00e676; text-shadow: 0 0 10px rgba(0, 230, 118, 0.5);">${total}</div>
        <button id="cris-close-toast" style="margin-top: 15px; background: #333; color: #fff; border: none; padding: 8px 16px; border-radius: 4px; cursor: pointer; pointer-events: auto;">Fechar</button>
    `;
    document.body.appendChild(toast);
    document.getElementById("cris-close-toast").onclick = () => toast.remove();
    setTimeout(() => { if (toast.parentElement) toast.remove(); }, 8000);
};

let bloqueioRolagem = false;
let rollSequence = 0;

// Guarda controladores ativos por caixinha para evitar conflito em rolagens rápidas
const boxControllers = new WeakMap();

function cleanupBoxController(caixa) {
    const prev = boxControllers.get(caixa);
    if (prev) {
        if (prev.observer) prev.observer.disconnect();
        if (prev.fiscalInterval) clearInterval(prev.fiscalInterval);
        boxControllers.delete(caixa);
    }
}

window.CRIS.interceptarRolagem = function(e, nomePericia, nameBtn, rollBtn) {
    if (bloqueioRolagem) return;
    bloqueioRolagem = true;
    setTimeout(() => { bloqueioRolagem = false; }, 120);

    const rollId = ++rollSequence;

    if (window.CRIS.drawBox) {
        if (nameBtn) window.CRIS.drawBox(nameBtn, '#00e5ff', 'Nome');
        if (rollBtn) window.CRIS.drawBox(rollBtn, '#b388ff', 'Botão Rolar');
    }

    chrome.storage.local.get(['condicoes'], (result) => {
        const condicoesAtuais = result.condicoes || { debilitado: false, fraco: false };

        try {
            const resultado = window.CRIS.calculateRoll(nomePericia, nameBtn, rollBtn, condicoesAtuais);
            if (!resultado) return;

            if (window.CRIS.logActiveConditionNotes) {
                window.CRIS.logActiveConditionNotes(nomePericia, condicoesAtuais);
            }

            window.postMessage({
                type: 'CRIS_ROLL_TARGET',
                rollId,
                pericia: nomePericia,
                total: resultado.total
            }, '*');

            let details = `Atributo (${resultado.attrName}): ${resultado.baseAttr}`;
            if (resultado.penalidade !== 0) {
                details += ` | Condição: ${resultado.penalidade}d20 (Efetivo: ${resultado.effectiveAttr})`;
            }
            if (resultado.modDice !== 0) {
                details += ` | Mod: ${resultado.modDice}d20`;
            }
            details += `<br>Rolando ${resultado.numDados}d20 (${resultado.keepLowest ? 'Menor' : 'Maior'}): [${resultado.rolls.join(', ')}] ➔ <b>${resultado.kept}</b>`;
            details += `<br>Bônus: +${resultado.treino} (Treino) +${resultado.outros} (Outros)`;

            if (resultado.modFlat !== 0) {
                details += ` ${resultado.modFlat > 0 ? '+' : ''}${resultado.modFlat} (Mod)`;
            }

            window.CRIS.showDiceResult(`Rolagem (${nomePericia})`, details, resultado.total);
            window.CRIS.log(`Rolagem interceptada [#${rollId}]: ${nomePericia} = ${resultado.total}`, "success");

            const nossosDadosFormatados = `[${resultado.rolls.map(r => r + 'd').join(', ')}]`;
            const alvoStr = String(resultado.total);

            let tentativas = 0;
            const cacador = setInterval(() => {
                tentativas++;
                if (tentativas > 50) {
                    clearInterval(cacador);
                    return;
                }

                if (rollId !== rollSequence) {
                    clearInterval(cacador);
                    return;
                }

                const elements = Array.from(document.querySelectorAll('div'));
                const candidatas = elements
                    .filter(el => {
                        if (el.id === 'cris-log-panel') return false;
                        if (el.offsetWidth < 120 || el.offsetWidth > 650) return false;
                        if (el.offsetHeight < 40 || el.offsetHeight > 500) return false;
                        const txt = (el.textContent || '').trim();
                        if (!txt.includes('[') && !txt.includes('=')) return false;

                        const matchesName = nomePericia && txt.toLowerCase().includes(nomePericia.toLowerCase());
                        const hasResultStructure = Boolean(el.querySelector('.total-container, .result-container'));
                        if (!matchesName && !hasResultStructure) return false;

                        const hasSmallerCandidateInside = elements.some(other =>
                            other !== el &&
                            other.id !== 'cris-log-panel' &&
                            el.contains(other) &&
                            other.offsetWidth >= 120 && other.offsetWidth <= 650 &&
                            other.offsetHeight >= 40 && other.offsetHeight <= 500 &&
                            ((nomePericia && (other.textContent || '').toLowerCase().includes(nomePericia.toLowerCase())) ||
                             other.querySelector('.total-container, .result-container'))
                        );
                        return !hasSmallerCandidateInside;
                    })
                    .sort((a, b) => (a.offsetWidth * a.offsetHeight) - (b.offsetWidth * b.offsetHeight));

                let caixa = candidatas.find(el => el.dataset.crisRollId !== String(rollId)) || candidatas[0];
                if (!caixa) return;

                // Se pegou a .result interna, sobe para o card externo visível mais próximo
                if (caixa.classList && caixa.classList.contains('result') && caixa.parentElement) {
                    caixa = caixa.parentElement;
                }

                cleanupBoxController(caixa);
                caixa.dataset.crisRollId = String(rollId);
                caixa.dataset.crisHijacked = "true";

                // ⚡ VERIFICAÇÃO DE DEBUG PARA A BORDA VERDE ⚡
                const isDebug = Boolean(window.CRIS.state && window.CRIS.state.debugMode);
                if (isDebug) {
                    caixa.style.outline = "2px solid #00e676";
                    caixa.style.outlineOffset = "-2px";
                    caixa.style.boxShadow = "0 0 15px rgba(0, 230, 118, 0.45)";
                } else {
                    caixa.style.outline = "";
                    caixa.style.outlineOffset = "";
                    caixa.style.boxShadow = "";
                }

                window.CRIS.log(`Caixinha de rolagem encontrada para ${nomePericia} [#${rollId}].`, "success");

                const forcarValores = () => {
                    if (!document.body.contains(caixa)) return;
                    if (caixa.dataset.crisRollId !== String(rollId)) return;

                    // 1. Total em .total-container h3
                    const totalEl = caixa.querySelector('.total-container h3') || caixa.querySelector('.total-container');
                    if (totalEl) {
                        const h3 = totalEl.tagName === 'H3' ? totalEl : (totalEl.querySelector('h3') || totalEl);
                        if (h3 && h3.textContent.trim() !== alvoStr) {
                            h3.textContent = alvoStr;
                        }
                    } else {
                        const allNodes = Array.from(caixa.querySelectorAll('*'));
                        let resultadoNode = null;
                        let maiorFonte = -1;
                        allNodes.forEach(node => {
                            if (node.children.length === 0 && /^-?\d+$/.test(node.textContent.trim())) {
                                const fontSize = parseFloat(window.getComputedStyle(node).fontSize) || 0;
                                if (fontSize >= maiorFonte) {
                                    maiorFonte = fontSize;
                                    resultadoNode = node;
                                }
                            }
                        });
                        if (resultadoNode && resultadoNode.textContent.trim() !== alvoStr) {
                            resultadoNode.textContent = alvoStr;
                        }
                    }

                    // 2. Dados em .result-container h4 ou qualquer [...]
                    const diceH4 = caixa.querySelector('.result-container h4');
                    if (diceH4 && diceH4.textContent.trim() !== nossosDadosFormatados) {
                        diceH4.textContent = ` ${nossosDadosFormatados} `;
                    }

                    const walk = document.createTreeWalker(caixa, NodeFilter.SHOW_TEXT, null, false);
                    let n;
                    while ((n = walk.nextNode())) {
                        if (n.nodeValue && /\[[^\]]*\]/.test(n.nodeValue)) {
                            const novoTexto = n.nodeValue.replace(/\[[^\]]*\]/, nossosDadosFormatados);
                            if (n.nodeValue !== novoTexto) {
                                n.nodeValue = novoTexto;
                            }
                        }
                    }
                };

                forcarValores();

                const observer = new MutationObserver(() => {
                    forcarValores();
                });
                observer.observe(caixa, { childList: true, subtree: true, characterData: true });

                let ciclos = 0;
                const fiscalInterval = setInterval(() => {
                    ciclos++;
                    if (!document.body.contains(caixa) || caixa.dataset.crisRollId !== String(rollId) || ciclos > 160) {
                        clearInterval(fiscalInterval);
                        observer.disconnect();
                    } else {
                        forcarValores();
                    }
                }, 50);

                boxControllers.set(caixa, { observer, fiscalInterval });
                clearInterval(cacador);
            }, 80);
        } catch (err) {
            window.CRIS.log(`Erro na rolagem: ${err.message}`, "error");
            console.error(err);
        }
    });
};

function resolverNomeRolagem(rollBtn) {
    // 1. Se o botão estiver dentro de um card/bloco próprio (ex.: Ataque, Habilidade, Ritual, Inventário),
    // tenta extrair o nome desse próprio bloco primeiro para não pegar perícia de outra coluna.
    const ownContainer = rollBtn.closest(
        '[class*="attack"], [class*="ataque"], [class*="card"], [class*="item"], [class*="ability"], [class*="ritual"], [class*="inventory"], li'
    );
    const isInsideSkillsTable = Boolean(
        rollBtn.closest('[class*="skill"], [class*="pericia"], [class*="perícia"], table')
    );

    if (ownContainer && !isInsideSkillsTable) {
        const heading = ownContainer.querySelector(
            'h1, h2, h3, h4, [class*="title"], [class*="name"], strong'
        );
        const rawHeading = (heading ? heading.textContent : '')
            .replace(/[+*]/g, '')
            .replace(/Dano:.*$/i, '')
            .replace(/Crítico:.*$/i, '')
            .trim();
        if (rawHeading && rawHeading.length < 80) {
            return { nameBtn: heading || rollBtn, nomePericia: rawHeading };
        }
    }

    // 2. Procura o botão de perícia na mesma linha horizontal, com tolerância vertical curta
    const rollRect = rollBtn.getBoundingClientRect();
    if (rollRect.width > 0 && rollRect.height > 0) {
        const yAlvo = rollRect.top + (rollRect.height / 2);
        const nameBtns = Array.from(document.querySelectorAll('button.naked-button.left'));

        const nameBtn = nameBtns.find(btn => {
            const r = btn.getBoundingClientRect();
            if (r.width === 0 || r.height === 0) return false;
            const mesmoRow = Math.abs((r.top + r.height / 2) - yAlvo) < 14;
            const aEsquerdaDoBotao = r.left <= rollRect.right + 20;
            return mesmoRow && aEsquerdaDoBotao;
        });

        if (nameBtn) {
            return {
                nameBtn,
                nomePericia: nameBtn.textContent.replace(/[+*]/g, '').trim()
            };
        }
    }

    // 3. Fallback final: texto/rótulo do próprio botão clicado
    const fallbackText = (
        rollBtn.getAttribute('aria-label') ||
        rollBtn.getAttribute('title') ||
        rollBtn.textContent ||
        ''
    )
        .replace(/[+*]/g, '')
        .trim();

    return {
        nameBtn: rollBtn,
        nomePericia: fallbackText || 'Rolagem'
    };
}

document.addEventListener('click', (e) => {
    const targetEl = e.target instanceof Element ? e.target : null;
    if (!targetEl) return;

    const rollBtn =
        targetEl.closest('button.roll-button') ||
        targetEl.closest('button[class*="roll"], [role="button"][class*="roll"]');

    if (!rollBtn) return;

    const { nameBtn, nomePericia } = resolverNomeRolagem(rollBtn);
    if (!nomePericia) return;

    window.CRIS.interceptarRolagem(e, nomePericia, nameBtn, rollBtn);
}, true);