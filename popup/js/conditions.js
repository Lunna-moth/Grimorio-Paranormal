// C.R.I.S. — gerenciamento das condições persistidas no popup
window.CRISPopupConditions = {
  init() {
    const condIds = [
      'abalado', 'agarrado', 'apavorado', 'asfixiado', 'atordoado', 'caido', 'cego',
      'confuso', 'debilitado', 'desprevenido', 'doente', 'em_chamas', 'enjoado',
      'enlouquecendo', 'enredado', 'envenenado', 'esmorecido', 'exausto', 'fascinado',
      'fatigado', 'fraco', 'frustrado', 'imovel', 'inconsciente', 'indefeso', 'lento',
      'machucado', 'morrendo', 'ofuscado', 'paralisado', 'pasmo', 'perturbado',
      'petrificado', 'sangrando', 'surdo', 'surpreendido', 'vulneravel'
    ];
    const inputs = Object.fromEntries(condIds.map((id) => [id, document.getElementById(`cond-${id}`)]));
    const escalation = {
      debilitado: 'inconsciente',
      fraco: 'debilitado',
      frustrado: 'esmorecido',
      fatigado: 'exausto',
      exausto: 'inconsciente'
    };
    let previous = {};

    const readForm = () => Object.fromEntries(condIds.map((id) => [id, Boolean(inputs[id]?.checked)]));
    const syncInputs = (conditions) => {
      condIds.forEach((id) => { if (inputs[id]) inputs[id].checked = Boolean(conditions[id]); });
    };
    const save = (conditions = readForm()) => {
      previous = { ...conditions };
      CRISPopupStorage.set({ condicoes: conditions });
    };

    CRISPopupStorage.get(['condicoes'], (result) => {
      const conditions = result.condicoes || {};
      previous = { ...conditions };
      syncInputs(conditions);
    });

    Object.entries(escalation).forEach(([source, destination]) => {
      const input = inputs[source];
      if (!input) return;
      input.addEventListener('change', (event) => {
        const current = readForm();
        if (event.target.checked && previous[source]) {
          current[source] = false;
          current[destination] = true;
          syncInputs(current);
        }
        save(current);
      });
    });

    condIds.forEach((id) => {
      if (Object.hasOwn(escalation, id) || !inputs[id]) return;
      inputs[id].addEventListener('change', () => save());
    });

    const saveButton = document.getElementById('save-btn');
    if (saveButton) {
      saveButton.addEventListener('click', () => {
        save();
        const originalText = saveButton.textContent;
        saveButton.textContent = 'Salvo!';
        setTimeout(() => { saveButton.textContent = originalText; }, 1000);
      });
    }
  }
};
