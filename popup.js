document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach((c) => c.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(btn.dataset.tab).classList.add('active');
    });
  });

  const condIds = [
    'abalado',
    'agarrado',
    'apavorado',
    'asfixiado',
    'atordoado',
    'caido',
    'cego',
    'confuso',
    'debilitado',
    'desprevenido',
    'doente',
    'em_chamas',
    'enjoado',
    'enlouquecendo',
    'enredado',
    'envenenado',
    'esmorecido',
    'exausto',
    'fascinado',
    'fatigado',
    'fraco',
    'frustrado',
    'imovel',
    'inconsciente',
    'indefeso',
    'lento',
    'machucado',
    'morrendo',
    'ofuscado',
    'paralisado',
    'pasmo',
    'perturbado',
    'petrificado',
    'sangrando',
    'surdo',
    'surpreendido',
    'vulneravel'
  ];

  const condInputs = {};
  condIds.forEach((id) => {
    condInputs[id] = document.getElementById(`cond-${id}`);
  });

  const debugModeInput = document.getElementById('debug-mode');
  const saveBtn = document.getElementById('save-btn');

  let estadoAnteriorCondicoes = {};

  const lerEstadoDoForm = () => {
    const condicoes = {};
    condIds.forEach((id) => {
      condicoes[id] = condInputs[id] ? Boolean(condInputs[id].checked) : false;
    });
    return condicoes;
  };

  const sincronizarInputs = (condicoes) => {
    condIds.forEach((id) => {
      if (condInputs[id]) condInputs[id].checked = Boolean(condicoes[id]);
    });
  };

  const salvarCondicoes = (condicoesObj) => {
    const condicoes = condicoesObj || lerEstadoDoForm();
    estadoAnteriorCondicoes = { ...condicoes };
    chrome.storage.local.set({ condicoes });
  };

  chrome.storage.local.get(['condicoes', 'debugMode'], (result) => {
    const condicoes = result.condicoes || {};
    estadoAnteriorCondicoes = { ...condicoes };
    sincronizarInputs(condicoes);
    if (debugModeInput) debugModeInput.checked = Boolean(result.debugMode);
  });

  // Escalonamento de condições repetidas:
  // debilitado -> inconsciente
  // fraco -> debilitado
  // frustrado -> esmorecido
  // fatigado -> exausto
  // exausto -> inconsciente
  const escalonamento = {
    debilitado: 'inconsciente',
    fraco: 'debilitado',
    frustrado: 'esmorecido',
    fatigado: 'exausto',
    exausto: 'inconsciente'
  };

  Object.keys(escalonamento).forEach((origem) => {
    const input = condInputs[origem];
    if (!input) return;

    input.addEventListener('change', (e) => {
      const atuais = lerEstadoDoForm();
      if (e.target.checked && estadoAnteriorCondicoes[origem]) {
        const destino = escalonamento[origem];
        atuais[origem] = false;
        atuais[destino] = true;
        sincronizarInputs(atuais);
      }
      salvarCondicoes(atuais);
    });
  });

  condIds.forEach((id) => {
    if (Object.prototype.hasOwnProperty.call(escalonamento, id)) return;
    if (condInputs[id]) {
      condInputs[id].addEventListener('change', () => salvarCondicoes());
    }
  });

  if (saveBtn) {
    saveBtn.addEventListener('click', () => {
      salvarCondicoes();
      const textoOriginal = saveBtn.textContent;
      saveBtn.textContent = 'Salvo!';
      setTimeout(() => {
        saveBtn.textContent = textoOriginal;
      }, 1000);
    });
  }

  if (debugModeInput) {
    debugModeInput.addEventListener('change', (e) => {
      chrome.storage.local.set({ debugMode: e.target.checked });
    });
  }
});