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

window.CRIS.interceptarRolagem = function(e, nomePericia, nameBtn, rollBtn) {
    if (bloqueioRolagem) return;
    bloqueioRolagem = true;
    setTimeout(() => { bloqueioRolagem = false; }, 600);

    window.CRIS.drawBox(nameBtn, '#00e5ff', 'Nome');
    window.CRIS.drawBox(rollBtn, '#b388ff', 'Botão Rolar');

    window.CRIS.storage.get(['condicoes'], (result) => {
        const condicoesAtuais = result.condicoes || { debilitado: false, fraco: false };

        try {
            const resultado = window.CRIS.calculateRoll(nomePericia, nameBtn, rollBtn, condicoesAtuais);
            if (!resultado) return;

            // Efeitos aleatórios de condições são registrados fora do cálculo do teste.
            window.CRIS.logActiveConditionNotes(nomePericia, condicoesAtuais);

            window.postMessage({
                type: 'CRIS_ROLL_TARGET',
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
            window.CRIS.log(`Rolagem interceptada: ${nomePericia} = ${resultado.total}`, "success");

            const nossosDadosFormatados = `[${resultado.rolls.map(r => r + 'd').join(', ')}]`;

            let tentativas = 0;
            const cacador = setInterval(() => {
                tentativas++;
                if (tentativas > 40) {
                    clearInterval(cacador);
                    return;
                }

                const elements = Array.from(document.querySelectorAll('div'));
                const caixas = elements.filter(el =>
                    el.textContent.includes(nomePericia) &&
                    !el.dataset.crisHijacked &&
                    el.offsetWidth > 100 && el.offsetWidth < 500 &&
                    el.textContent.includes('[')
                );

                caixas.forEach(caixa => {
                    caixa.dataset.crisHijacked = "true";

                    if (window.CRIS.state && window.CRIS.state.debugMode) {
                        caixa.style.border = "2px solid #00e676";
                        caixa.style.boxShadow = "0 0 15px rgba(0, 230, 118, 0.4)";
                    }

                    window.CRIS.log(`Caixinha de rolagem encontrada para ${nomePericia}.`, "success");

                    const forcarValores = () => {
                        if (!document.body.contains(caixa)) return;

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

                        if (resultadoNode) {
                            const alvoStr = String(resultado.total);
                            if (resultadoNode.textContent.trim() !== alvoStr) {
                                resultadoNode.textContent = alvoStr;
                            }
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
                    const fiscalReact = setInterval(() => {
                        ciclos++;
                        if (!document.body.contains(caixa) || ciclos > 120) {
                            clearInterval(fiscalReact);
                            observer.disconnect();
                        } else {
                            forcarValores();
                        }
                    }, 50);

                    clearInterval(cacador);
                });
            }, 100);
        } catch (err) {
            window.CRIS.log(`Erro na rolagem: ${err.message}`, "error");
            console.error(err);
        }
    });
};

document.addEventListener('click', (e) => {
    const rollBtn = e.target.closest('button.roll-button');
    if (!rollBtn) return;

    const rollRect = rollBtn.getBoundingClientRect();
    const yAlvo = rollRect.top + (rollRect.height / 2);

    const nameBtns = Array.from(document.querySelectorAll('button.naked-button.left'));
    const nameBtn = nameBtns.find(btn => {
        const r = btn.getBoundingClientRect();
        return Math.abs((r.top + r.height / 2) - yAlvo) < 22;
    });

    if (!nameBtn) return;

    const nomePericia = nameBtn.textContent.replace(/[+*]/g, '').trim();
    window.CRIS.interceptarRolagem(e, nomePericia, nameBtn, rollBtn);
}, true);