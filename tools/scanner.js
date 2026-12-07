// scanner.js
(function () {
  // Só roda se estivermos na página correta do C.R.I.S.
  if (!window.location.href.includes("crisordemparanormal.com")) return;

  console.log("%c[C.R.I.S. Automation] Scanner carregado. Aguardando clique...", "color:#00e5ff; font-weight:bold;");

  // Função para baixar o arquivo
  function baixarArquivo(conteudo, nomeArquivo) {
    const blob = new Blob([conteudo], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = nomeArquivo;
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  // Função que faz o scan e gera o JSON
  function executarScan() {
    console.log("Iniciando scan...");
    const dados = {
      url: window.location.href,
      data: new Date().toISOString(),
      inputs: [],
      buttons: []
    };

    // 1. Extrair Inputs
    const fields = document.querySelectorAll("input, select, textarea");
    fields.forEach((el, i) => {
      // Tenta adivinhar o "label" (nome do campo) olhando para o texto ao redor
      let contextoTexto = "";
      const labelPai = el.closest("label");
      if (labelPai) {
        contextoTexto = labelPai.textContent.trim();
      } else if (el.previousElementSibling) {
        contextoTexto = el.previousElementSibling.textContent.trim();
      } else if (el.parentElement) {
        // Pega o texto do pai, mas limita a 50 caracteres para não virar bagunça
        contextoTexto = el.parentElement.textContent.trim().slice(0, 50);
      }

      dados.inputs.push({
        index: i,
        tag: el.tagName,
        type: el.type,
        name: el.name || null,
        id: el.id || null,
        placeholder: el.placeholder || null,
        ariaLabel: el.getAttribute("aria-label") || null,
        value: el.value,
        contexto: contextoTexto, // Ajuda MUITO a identificar qual perícia/atributo é
        classes: el.className
      });
    });

    // 2. Extrair Botões
    const btns = document.querySelectorAll("button, [role='button'], a");
    btns.forEach((el, i) => {
      dados.buttons.push({
        index: i,
        tag: el.tagName,
        text: (el.textContent || "").trim().slice(0, 50),
        id: el.id || null,
        ariaLabel: el.getAttribute("aria-label") || null,
        classes: el.className
      });
    });

    // 3. Gerar e baixar o arquivo
    const jsonString = JSON.stringify(dados, null, 2);
    baixarArquivo(jsonString, "cris_dom_scan.json");

    console.log(`✅ Scan concluído! ${dados.inputs.length} inputs e ${dados.buttons.length} botões encontrados.`);
    alert(`Scan concluído!\n\nForam encontrados:\n- ${dados.inputs.length} campos (inputs)\n- ${dados.buttons.length} botões\n\nO arquivo "cris_dom_scan.json" foi baixado.`);
  }

  // Cria um botão flutuante na tela para facilitar
  function criarBotao() {
    if (document.getElementById("cris-scan-btn")) return;
    
    const btn = document.createElement("button");
    btn.id = "cris-scan-btn";
    btn.innerText = "🔍 Baixar Scan C.R.I.S.";
    btn.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 2147483647;
      padding: 10px 16px;
      background: #00e5ff;
      color: #000;
      font-weight: bold;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(0,0,0,0.5);
      font-family: sans-serif;
      transition: transform 0.2s;
    `;
    btn.onmouseover = () => btn.style.transform = "scale(1.05)";
    btn.onmouseout = () => btn.style.transform = "scale(1)";
    
    btn.onclick = executarScan;
    document.body.appendChild(btn);
  }

  // Espera o site carregar para criar o botão
  setTimeout(criarBotao, 2000);
})();