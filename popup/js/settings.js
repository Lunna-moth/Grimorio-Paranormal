// C.R.I.S. — preferências gerais do popup
window.CRISPopupSettings = {
  init() {
    const debugInput = document.getElementById('debug-mode');
    if (!debugInput) return;

    CRISPopupStorage.get(['debugMode'], (result) => {
      debugInput.checked = Boolean(result.debugMode);
    });
    debugInput.addEventListener('change', (event) => {
      CRISPopupStorage.set({ debugMode: event.target.checked });
    });
  }
};
