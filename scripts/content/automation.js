// automation.js — coordena a atualização periódica das interfaces C.R.I.S.
window.CRIS = window.CRIS || {};

const syncAllUI = () => {
    window.CRIS.createUIButton();
    window.CRIS.createSkillsFilterUI();
    window.CRIS.createTestModifierUI();
};

syncAllUI();
setInterval(syncAllUI, 1500);
setInterval(window.CRIS.removeAds, 1000);
