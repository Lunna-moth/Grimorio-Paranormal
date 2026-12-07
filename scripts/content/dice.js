window.CRIS = window.CRIS || {};

window.CRIS.rollDie = function(sides) {
    return Math.floor(Math.random() * sides) + 1;
};

window.CRIS.rollDice = function(count, keepLowest) {
    const rolls = [];
    const qtd = Math.max(1, count);
    for (let i = 0; i < qtd; i++) {
        rolls.push(window.CRIS.rollDie(20));
    }
    const kept = keepLowest ? Math.min(...rolls) : Math.max(...rolls);
    return { rolls, kept };
};
