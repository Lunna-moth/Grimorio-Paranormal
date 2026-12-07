// C.R.I.S. — módulos da etapa 4
window.CRIS = window.CRIS || {};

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
