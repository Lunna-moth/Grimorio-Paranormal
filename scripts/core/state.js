// C.R.I.S. — estado compartilhado dos content scripts
window.CRIS = window.CRIS || {};
window.CRIS.state = window.CRIS.state || { debugMode: false };

// Carrega a preferência persistida sem substituir outras propriedades do estado.
if (window.CRIS.storage) {
    window.CRIS.storage.get(['debugMode'], (result) => {
        window.CRIS.state.debugMode = Boolean(result.debugMode);
    });
    window.CRIS.storage.onChanged((changes) => {
        if (Object.prototype.hasOwnProperty.call(changes, 'debugMode')) {
            window.CRIS.state.debugMode = Boolean(changes.debugMode.newValue);
        }
    });
}
