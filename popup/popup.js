// C.R.I.S. — inicializador da interface do popup
// Cada módulo é responsável por uma parte independente da interface.
document.addEventListener('DOMContentLoaded', () => {
  window.CRISPopupTabs.init();
  window.CRISPopupConditions.init();
  window.CRISPopupSettings.init();
});
