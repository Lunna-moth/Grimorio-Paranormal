window.CRIS = window.CRIS || {};

window.CRIS.calculateRoll = function(nomePericia, nameBtn, rollBtn, condicoesAtuais = {}, context = {}) {
    const attrName = window.CRIS.getSkillAttributeName(nomePericia, nameBtn, rollBtn);
    if (!attrName) return null;

    const attrBtn = window.CRIS.getAttributeBtn(attrName);
    if (attrBtn) window.CRIS.drawBox(attrBtn, '#ff9100', `Atributo: ${attrName}`);

    const baseAttr = window.CRIS.getAttributeValue(attrName);
    const isMeleeAttack = Boolean(
        context.isMeleeAttack || (context.treatCombatSkillsAsAttack && /luta/i.test(nomePericia))
    );
    const isAttack = Boolean(
        context.isAttack || isMeleeAttack || (context.treatCombatSkillsAsAttack && /pontaria/i.test(nomePericia))
    );

    const penalidade = window.CRIS.getConditionPenalty(attrName, condicoesAtuais, {
        nomePericia,
        isAttack,
        isMeleeAttack
    });

    const modDice = window.CRIS.testMod ? (window.CRIS.testMod.dice || 0) : 0;
    const modFlat = window.CRIS.testMod ? (window.CRIS.testMod.flat || 0) : 0;

    const effectiveAttr = baseAttr + penalidade + modDice;

    const keepLowest = effectiveAttr <= 0;
    const numDados = effectiveAttr > 0 ? effectiveAttr : Math.abs(effectiveAttr) + 2;

    window.CRIS.log(
        `[${nomePericia} | ${attrName}] Base: ${baseAttr} | Cond: ${penalidade} | Vant/Desv: ${modDice} | Efetivo: ${effectiveAttr} -> ${numDados}d20 (${keepLowest ? 'Menor' : 'Maior'})`,
        "info"
    );

    const { rolls, kept } = window.CRIS.rollDice(numDados, keepLowest);
    const { treino, outros } = window.CRIS.getSkillModifiers(rollBtn);
    const total = kept + treino + outros + modFlat;

    return {
        attrName,
        baseAttr,
        penalidade,
        effectiveAttr,
        numDados,
        keepLowest,
        rolls,
        kept,
        treino,
        outros,
        modDice,
        modFlat,
        total
    };
};
