window.CRIS = window.CRIS || {};

// Penalidades em d20 por condição (ordem alfabética)
window.CRIS.getConditionPenalty = function(attrName, condicoesAtuais = {}, context = {}) {
    let penalidade = 0;
    const isAttack = Boolean(context.isAttack || context.isMeleeAttack);
    const isMeleeAttack = Boolean(context.isMeleeAttack);
    const nomePericia = context.nomePericia || '';

    // 1. Abalado: -1d20 em testes
    if (condicoesAtuais.abalado) penalidade -= 1;

    // 2. Agarrado: -1d20 em testes de ataque
    if (condicoesAtuais.agarrado && isAttack) penalidade -= 1;

    // 3. Apavorado: -2d20 em testes de perícia
    if (condicoesAtuais.apavorado) penalidade -= 2;

    // 6. Caído: -2d20 em ataques corpo a corpo
    if (condicoesAtuais.caido && isMeleeAttack) penalidade -= 2;

    // 7. Cego: -2d20 em testes de perícias baseadas em AGI ou FOR
    if (condicoesAtuais.cego && ['AGI', 'FOR'].includes(attrName)) penalidade -= 2;

    // 9. Debilitado ou 18. Exausto: -2d20 em AGI, FOR e VIG
    if ((condicoesAtuais.debilitado || condicoesAtuais.exausto) && ['AGI', 'FOR', 'VIG'].includes(attrName)) {
        penalidade -= 2;
    }

    // 10. Desprevenido: -1d20 em Reflexos
    if (condicoesAtuais.desprevenido && nomePericia === 'Reflexos') penalidade -= 1;

    // 15. Enredado: -1d20 em testes de ataque
    if (condicoesAtuais.enredado && isAttack) penalidade -= 1;

    // 17. Esmorecido: -2d20 em INT e PRE
    if (condicoesAtuais.esmorecido && ['INT', 'PRE'].includes(attrName)) penalidade -= 2;

    // 19. Fascinado: -2d20 em Percepção
    if (condicoesAtuais.fascinado && nomePericia === 'Percepção') penalidade -= 2;

    // 20. Fatigado ou 21. Fraco: -1d20 em AGI, FOR e VIG
    if ((condicoesAtuais.fatigado || condicoesAtuais.fraco) && ['AGI', 'FOR', 'VIG'].includes(attrName)) {
        penalidade -= 1;
    }

    // 22. Frustrado: -1d20 em INT e PRE
    if (condicoesAtuais.frustrado && ['INT', 'PRE'].includes(attrName)) penalidade -= 1;

    // 29. Ofuscado: -1d20 em testes de ataque e de Percepção
    if (condicoesAtuais.ofuscado && (isAttack || nomePericia === 'Percepção')) penalidade -= 1;

    // 35. Surdo: -2d20 em Iniciativa
    if (condicoesAtuais.surdo && nomePericia === 'Iniciativa') penalidade -= 2;

    return penalidade;
};

window.CRIS.logActiveConditionNotes = function(nomePericia, condicoesAtuais = {}) {
    if (condicoesAtuais.abalado) {
        window.CRIS.log(`Abalado ativo: -1d20 em testes.`, "warn");
    }
    if (condicoesAtuais.agarrado) {
        window.CRIS.log(`Agarrado ativo: desprevenido, imóvel, só armas leves e -1d20 em ataques.`, "warn");
    }
    if (condicoesAtuais.apavorado) {
        window.CRIS.log(`Apavorado ativo: -2d20 em perícias; deve fugir da fonte do medo ou não se aproximar.`, "warn");
    }
    if (condicoesAtuais.asfixiado) {
        const vig = window.CRIS.getAttributeValue('VIG');
        window.CRIS.log(`Asfixiado ativo: fôlego por ${vig} rodadas (VIG); depois Fortitude DT 5 + 5/teste; falha = inconsciente e -1d6 PV/rodada.`, "warn");
    }
    if (condicoesAtuais.atordoado) {
        window.CRIS.log(`Atordoado ativo (mental): desprevenido e sem ações.`, "warn");
    }
    if (condicoesAtuais.caido) {
        window.CRIS.log(`Caído ativo: -2d20 em ataques corpo a corpo, deslocamento 1,5m, Defesa -5 vs CaC e +5 vs à distância.`, "warn");
    }
    if (condicoesAtuais.cego) {
        const obsNote = nomePericia === 'Percepção' ? ' (não pode fazer Percepção para observar)' : '';
        window.CRIS.log(`Cego ativo (sentidos): desprevenido, lento, -2d20 AGI/FOR e alvos com camuflagem total${obsNote}.`, "warn");
    }
    if (condicoesAtuais.confuso) {
        const d6 = window.CRIS.rollDie(6);
        const dirHint = d6 === 1 ? ` (1d8 direção: ${window.CRIS.rollDie(8)})` : '';
        window.CRIS.log(`Confuso ativo (mental) — 1d6: [${d6}]${dirHint} (1: 1d8 dir | 2-3: sem ações/balbuciar | 4-5: ataca mais próximo ou a si mesmo | 6: encerra).`, "warn");
    }
    if (condicoesAtuais.debilitado) {
        window.CRIS.log(`Debilitado ativo: -2d20 em AGI, FOR e VIG (repetir = inconsciente).`, "warn");
    }
    if (condicoesAtuais.desprevenido) {
        window.CRIS.log(`Desprevenido ativo: -5 na Defesa e -1d20 em Reflexos.`, "warn");
    }
    if (condicoesAtuais.doente) {
        window.CRIS.log(`Doente ativo: sob efeito de uma doença.`, "warn");
    }
    if (condicoesAtuais.em_chamas) {
        const fogoD6 = window.CRIS.rollDie(6);
        window.CRIS.log(`Em Chamas ativo: [${fogoD6}] de dano de fogo no início do turno (1d6); ação padrão apaga com as mãos ou imersão em água apaga.`, "warn");
    }
    if (condicoesAtuais.enjoado) {
        window.CRIS.log(`Enjoado ativo: apenas 1 ação padrão ou de movimento por rodada.`, "warn");
    }
    if (condicoesAtuais.enlouquecendo) {
        window.CRIS.log(`Enlouquecendo ativo: 3 turnos na cena = insano (NPC); encerra com Diplomacia (DT 20 + 5/vez) ou cura >= 1 SAN.`, "warn");
    }
    if (condicoesAtuais.enredado) {
        window.CRIS.log(`Enredado ativo (paralisia): lento, vulnerável e -1d20 em ataques.`, "warn");
    }
    if (condicoesAtuais.envenenado) {
        window.CRIS.log(`Envenenado ativo: segue efeito/dano recorrente da descrição do veneno (duração na descrição ou cena; dano recorrente acumula).`, "warn");
    }
    if (condicoesAtuais.esmorecido) {
        window.CRIS.log(`Esmorecido ativo (mental): -2d20 em INT e PRE.`, "warn");
    }
    if (condicoesAtuais.exausto) {
        window.CRIS.log(`Exausto ativo (fadiga): debilitado (-2d20 AGI/FOR/VIG), lento e vulnerável; repetir = inconsciente.`, "warn");
    }
    if (condicoesAtuais.fascinado) {
        window.CRIS.log(`Fascinado ativo (mental): -2d20 em Percepção e sem ações exceto observar a fonte; ação hostil ou balançar (ação padrão) encerra.`, "warn");
    }
    if (condicoesAtuais.fatigado) {
        window.CRIS.log(`Fatigado ativo (fadiga): fraco (-1d20 AGI/FOR/VIG) e vulnerável; repetir = exausto.`, "warn");
    }
    if (condicoesAtuais.fraco) {
        window.CRIS.log(`Fraco ativo: -1d20 em AGI, FOR e VIG (repetir = debilitado).`, "warn");
    }
    if (condicoesAtuais.frustrado) {
        window.CRIS.log(`Frustrado ativo (mental): -1d20 em INT e PRE (repetir = esmorecido).`, "warn");
    }
    if (condicoesAtuais.imovel) {
        window.CRIS.log(`Imóvel ativo (paralisia): deslocamento reduzido a 0m.`, "warn");
    }
    if (condicoesAtuais.inconsciente) {
        window.CRIS.log(`Inconsciente ativo: indefeso e sem ações/reações; balançar gasta ação padrão.`, "warn");
    }
    if (condicoesAtuais.indefeso) {
        window.CRIS.log(`Indefeso ativo: desprevenido, -10 na Defesa, falha automática em Reflexos e sujeito a golpe de misericórdia.`, "warn");
    }
    if (condicoesAtuais.lento) {
        window.CRIS.log(`Lento ativo (paralisia): deslocamento pela metade (arredondado p/ 1,5m); não pode correr nem fazer investida.`, "warn");
    }
    if (condicoesAtuais.machucado) {
        window.CRIS.log(`Machucado ativo: metade ou menos dos PV totais.`, "warn");
    }
    if (condicoesAtuais.morrendo) {
        window.CRIS.log(`Morrendo ativo: 0 PV; 3 turnos na cena = morte; Medicina DT 20 + 5/vez estabiliza.`, "warn");
    }
    if (condicoesAtuais.ofuscado) {
        window.CRIS.log(`Ofuscado ativo (sentidos): -1d20 em testes de ataque e Percepção.`, "warn");
    }
    if (condicoesAtuais.paralisado) {
        window.CRIS.log(`Paralisado ativo (paralisia): imóvel, indefeso e apenas ações puramente mentais.`, "warn");
    }
    if (condicoesAtuais.pasmo) {
        window.CRIS.log(`Pasmo ativo (mental): não pode fazer ações.`, "warn");
    }
    if (condicoesAtuais.perturbado) {
        window.CRIS.log(`Perturbado ativo: na 1ª vez na cena, recebe um efeito de insanidade (p. 111).`, "warn");
    }
    if (condicoesAtuais.petrificado) {
        window.CRIS.log(`Petrificado ativo: inconsciente e resistência a dano 10.`, "warn");
    }
    if (condicoesAtuais.sangrando) {
        const d20 = window.CRIS.rollDie(20);
        const danoSangue = d20 < 20 ? window.CRIS.rollDie(6) : 0;
        const resumo = d20 >= 20
            ? `d20=[${d20}] (teste automático de referência DT 20: estabilizado)`
            : `d20=[${d20}] (<20: perde ${d20 === 1 ? '1d6' : danoSangue} PV [1d6: ${danoSangue}] e continua sangrando)`;
        window.CRIS.log(`Sangrando ativo — início do turno: ${resumo}; ou Medicina DT 20 (ação completa).`, "warn");
    }
    if (condicoesAtuais.surdo) {
        window.CRIS.log(`Surdo ativo (sentidos): sem Percepção para ouvir, -2d20 em Iniciativa e condição ruim para rituais.`, "warn");
    }
    if (condicoesAtuais.surpreendido) {
        window.CRIS.log(`Surpreendido ativo: desprevenido e não pode fazer ações.`, "warn");
    }
    if (condicoesAtuais.vulneravel) {
        window.CRIS.log(`Vulnerável ativo: -2 na Defesa.`, "warn");
    }
};
