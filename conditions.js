// conditions.js
window.CRIS = window.CRIS || {};

window.CRIS.state = {
    debugMode: false
};

chrome.storage.local.get(['debugMode'], (result) => {
    window.CRIS.state.debugMode = result.debugMode || false;
});

chrome.storage.onChanged.addListener((changes) => {
    if (changes.debugMode) window.CRIS.state.debugMode = changes.debugMode.newValue;
});

// Função de Log no Painel
window.CRIS.log = function(msg, type = "info") {
    if (!window.CRIS.state.debugMode) return;
    console.log(`[C.R.I.S. Auto] ${msg}`);
    
    let panel = document.getElementById("cris-log-panel");
    if (!panel) {
        panel = document.createElement("div");
        panel.id = "cris-log-panel";
        panel.style.cssText = `
            position: fixed; bottom: 20px; left: 20px; z-index: 2147483647;
            width: 350px; max-height: 300px; overflow-y: auto; padding: 15px;
            background: rgba(0, 0, 0, 0.9); color: #fff; font-family: monospace;
            font-size: 12px; border: 1px solid #00e5ff; border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.5); display: flex; flex-direction: column;
            pointer-events: none;
        `;
        panel.innerHTML = `<div style="color:#00e5ff; font-weight:bold; margin-bottom:5px; border-bottom:1px solid #333; padding-bottom:5px;">⚡ C.R.I.S. Auto Log</div>`;
        document.body.appendChild(panel);
    }
    
    const line = document.createElement("div");
    line.style.color = type === "error" ? "#ff5252" : type === "success" ? "#00e676" : type === "warn" ? "#ffb300" : "#fff";
    line.style.margin = "3px 0";
    line.innerText = `> ${msg}`;
    panel.appendChild(line);
    panel.scrollTop = panel.scrollHeight;
};

// Função de Desenho do Debug Visual (Adicionada aqui para consertar o erro)
window.CRIS.drawBox = function(el, color, label) {
    if (!el || !window.CRIS.state.debugMode) return;
    
    const rect = el.getBoundingClientRect();
    const box = document.createElement('div');
    box.className = 'cris-debug-box';
    box.style.cssText = `
        position: fixed;
        top: ${rect.top}px;
        left: ${rect.left}px;
        width: ${rect.width}px;
        height: ${rect.height}px;
        border: 2px solid ${color};
        background: ${color}33;
        pointer-events: none;
        z-index: 2147483646;
        transition: opacity 0.3s ease;
        border-radius: 4px;
    `;
    if (label) {
        const lbl = document.createElement('span');
        lbl.innerText = label;
        lbl.style.cssText = `
            position: absolute; 
            top: -18px; 
            left: -2px; 
            color: #000; 
            font-size: 10px; 
            font-weight: bold; 
            background: ${color}; 
            padding: 2px 6px;
            border-radius: 4px 4px 0 0;
            font-family: sans-serif;
        `;
        box.appendChild(lbl);
    }
    document.body.appendChild(box);
    
    setTimeout(() => {
        box.style.opacity = '0';
        setTimeout(() => box.remove(), 300);
    }, 3000);
};