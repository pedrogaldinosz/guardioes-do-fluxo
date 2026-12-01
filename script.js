// =========================================================
// AUTO-SCALE INTELIGENTE (PADRONIZAÇÃO 1280x720 EM QUALQUER TELA)
// =========================================================
function atualizarEscalaGabineteArcade() {
    const larguraBase = 1400;
    const alturaBase = 760;
    const margemSeguranca = 0.96;

    const escalaX = (window.innerWidth * margemSeguranca) / larguraBase;
    const escalaY = (window.innerHeight * margemSeguranca) / alturaBase;
    const escalaFinal = Math.min(escalaX, escalaY, 1.35);

    document.documentElement.style.setProperty('--escala-arcade', escalaFinal.toFixed(4));
}

window.addEventListener('resize', atualizarEscalaGabineteArcade);
window.addEventListener('DOMContentLoaded', atualizarEscalaGabineteArcade);
atualizarEscalaGabineteArcade();

// Função utilitária que garante que NUNCA duas telas fiquem abertas juntas
function mostrarApenasTela(idTelaAlvo) {
    const idsTelas = [
        'tela-preloader',
        'tela-inicio',
        'tela-codex',
        'tela-config',
        'tela-campanha',
        'modal-cutscene',
        'tela-selecao',
        'tela-jogo',
        'tela-fim-jogo'
    ];
    idsTelas.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            if (id === idTelaAlvo) el.classList.remove('hidden');
            else el.classList.add('hidden');
        }
    });
}

(function iniciarPreloaderArcade() {
    mostrarApenasTela('tela-preloader');

    const listaAssets = [
        'assets/bg_ciclotron.png', 'assets/bg_usina.png', 'assets/bg_forja.png',
        'assets/bg_boreal.png', 'assets/bg_nucleo.png', 'assets/bg_valetech.png', 'assets/mapa_campanha.png',
        'assets/lorentz.png', 'assets/faraday.png', 'assets/ampere.png',
        'assets/wilhelm.png', 'assets/ohm.png',
        'assets/fernandes.png', 'assets/fernandes_body.png', 'assets/fernandes_body_atk.png',
        'assets/lorentz_body.png', 'assets/lorentz_body_atk.png',
        'assets/faraday_body.png', 'assets/faraday_body_atk.png',
        'assets/ampere_body.png', 'assets/ampere_body_atk.png',
        'assets/wilhelm_body.png', 'assets/wilhelm_body_atk.png',
        'assets/ohm_body.png', 'assets/ohm_body_atk.png',
        'assets/iconejogo.png', 'assets/pv.png', 'assets/en.png', 'assets/ult.png',
        'assets/atk.png', 'assets/dfs.png', 'assets/cadeado.png',
        'assets/icon_duelo.png', 'assets/icon_modocampanha.png',
        'assets/icon_manualdecampo.png', 'assets/icon_configuracoes.png',
        'assets/icon_estrelas.png', 'assets/icon_conquistas.png', 'assets/icon_pausa.png',
        'assets/icon_sfxon.png', 'assets/icon_sfxoff.png',
        'assets/icon_musicon.png', 'assets/icon_musicoff.png', 'assets/icon_resetardados.png',
        'assets/icon_classe.png', 'assets/icon_local.png', 'assets/icon_pontos.png', 'assets/icon_dominio.png',
        'assets/icone_seta.png', 'assets/icon_ia.png', 'assets/icon_rever.png', 'assets/icon_valetech.png'
    ];

    let carregados = 0;
    let preloaderConcluido = false;
    const total = listaAssets.length;
    const TEMPO_MINIMO_MS = 1800;
    const inicioBoot = performance.now();

    const barraFill = document.getElementById('barra-preloader-fill');
    const txtPct = document.getElementById('preloader-pct');
    const txtArquivo = document.getElementById('preloader-status-arquivo');
    const telaPreloader = document.getElementById('tela-preloader');

    if (!telaPreloader) {
        mostrarApenasTela('tela-inicio');
        return;
    }

    const revelarCaixaPreloader = () => {
        atualizarEscalaGabineteArcade();
        telaPreloader.classList.add('fontes-carregadas');
    };

    if (document.fonts && document.fonts.ready) {
        Promise.race([
            document.fonts.ready,
            new Promise(resolve => setTimeout(resolve, 600))
        ]).then(revelarCaixaPreloader);
    } else {
        setTimeout(revelarCaixaPreloader, 150);
    }

    function finalizarBoot() {
        const decorrido = performance.now() - inicioBoot;
        const esperaRestante = Math.max(0, TEMPO_MINIMO_MS - decorrido);

        setTimeout(() => {
            if (barraFill) barraFill.style.width = '100%';
            if (txtPct) txtPct.innerText = '100%';
            if (txtArquivo) txtArquivo.innerText = "Arena pronta!";

            setTimeout(() => {
                telaPreloader.classList.add('preloader-fade-out');
                setTimeout(() => {
                    mostrarApenasTela('tela-inicio');
                    if (typeof atualizarContadoresMenuInicio === 'function') {
                        atualizarContadoresMenuInicio();
                    }
                }, 550);
            }, 500);
        }, esperaRestante);
    }

    function registrarProgresso(caminho) {
        if (preloaderConcluido) return;
        carregados++;
        const pct = Math.min(99, Math.round((carregados / total) * 100));
        if (barraFill) barraFill.style.width = `${pct}%`;
        if (txtPct) txtPct.innerText = `${pct}%`;
        if (txtArquivo) {
            txtArquivo.innerText = `Carregando (${carregados}/${total})...`;
        }

        if (carregados >= total) {
            preloaderConcluido = true;
            finalizarBoot();
        }
    }

    listaAssets.forEach(src => {
        const img = new Image();
        img.onload = () => registrarProgresso(src);
        img.onerror = () => registrarProgresso(src);
        img.src = src;
    });
})();

// ==========================================
// 1. VARIÁVEIS GLOBAIS E INICIALIZAÇÃO
// ==========================================
let guardioesData = [];
let jogadorAtual = null;
let inimigoAtual = null;
let protecaoJogador = 0;
let protecaoInimigo = 0;
let numeroTurno = 1;
let faradayModoDefesaAtivo = false;
let modoCampanhaAtivo = false;
let faseAtualCampanha = 1;
let pvPersistenteJogador = 100;
let faseAtual = 1;
let turnoDoJogador = true;
let jogoPausado = false;
let maxPvJogador = 100;
let maxPvInimigo = 100;
let efeitoCanvas = null;
let acertosSeguidosLorentz = 0;
let tomouDanoUltOhm = false;

const conquistasSalvas = JSON.parse(localStorage.getItem('guardioes_conquistas') || '{}');
const progressoCampanhaSalvo = JSON.parse(localStorage.getItem('guardioes_campanha') || '{"faseMax": 1, "estrelas": {}}');

function salvarProgressoCampanha(faseVencida, estrelasObtidas) {
    if (faseVencida >= progressoCampanhaSalvo.faseMax) {
        progressoCampanhaSalvo.faseMax = Math.min(5, faseVencida + 1);
    }
    progressoCampanhaSalvo.estrelas[faseVencida] = Math.max(progressoCampanhaSalvo.estrelas[faseVencida] || 0, estrelasObtidas);
    localStorage.setItem('guardioes_campanha', JSON.stringify(progressoCampanhaSalvo));
}

function desbloquearConquista(id, titulo, descricao) {
    if (conquistasSalvas[id]) return;
    conquistasSalvas[id] = true;
    localStorage.setItem('guardioes_conquistas', JSON.stringify(conquistasSalvas));

    const toast = document.getElementById('toast-conquista');
    const descEl = document.getElementById('nome-conquista-toast');
    if (toast && descEl) {
        descEl.innerText = `${titulo}: ${descricao}`;
        toast.classList.remove('hidden');
        audioManager.tocarVitoria();
        setTimeout(() => toast.classList.add('hidden'), 4000);
    }
}

// DADOS IMERSIVOS DOS 5 SETORES DA CAMPANHA (BIOMAS, FÍSICA E NARRATIVA)
const estagiosCampanha = {
    1: {
        setor: "1. CICLOTRON DE PARTÍCULAS",
        nomeCurto: "Ciclotron",
        bg: "assets/bg_ciclotron.png",
        subtitulo: "Fronteira Externa da Anomalia",
        lore: "Um túnel de aceleração subatômica onde feixes de íons vagam em alta velocidade sob um campo magnético constante.",
        campoB: 3,
        sentido: "entrando",
        corTema: "#00e5ff",
        overlayCor: "rgba(0, 180, 255, 0.05)",
        clima: "ions",
        efeitoTitulo: "VÁCUO DE ACELERAÇÃO",
        efeitoResumo: "+15% Dano Básico | -15% Escudos",
        falaDerrota: "Cálculos impecáveis! Você dominou a deflexão magnética. Siga para a Usina de Indução, mas cuidado: Faraday inverteu a polaridade do campo lá!"
    },
    2: {
        setor: "2. USINA DE INDUÇÃO",
        nomeCurto: "Usina",
        bg: "assets/bg_usina.png",
        subtitulo: "Geradores de Fluxo Variável",
        lore: "Enormes turbinas giram no coração energético da cidade. Aqui o campo magnético emerge do solo com força ampliada.",
        campoB: 4,
        sentido: "saindo",
        corTema: "#2ecc71",
        overlayCor: "rgba(46, 204, 113, 0.05)",
        clima: "fluxo",
        efeitoTitulo: "CORRENTES DE FOUCAULT",
        efeitoResumo: "+1 EN/turno | Descanso cura só 6 PV",
        falaDerrota: "Você rompeu minha Espira Defensiva! O caminho para a Forja Ferro-Magnética de Ampère está aberto. A densidade do campo lá dentro é sufocante!"
    },
    3: {
        setor: "3. FORJA FERRO-MAGNÉTICA",
        nomeCurto: "Forja",
        bg: "assets/bg_forja.png",
        subtitulo: "Fundição de Núcleo Pesado",
        lore: "Câmara industrial aquecida onde solenoides gigantescos e núcleos de ferro fundido multiplicam as linhas de força.",
        campoB: 5,
        sentido: "entrando",
        corTema: "#ff5252",
        overlayCor: "rgba(255, 60, 60, 0.05)",
        clima: "forja",
        efeitoTitulo: "CALOR DE CURIE & FERRO",
        efeitoResumo: "+15% Escudos | -4 PV ao usar ULT",
        falaDerrota: "Agh... Nem mesmo meu núcleo de ferro conteve seu avanço! Suba até o Observatório Boreal; Wilhelm guarda a rota para o reator central."
    },
    4: {
        setor: "4. OBSERVATÓRIO BOREAL",
        nomeCurto: "Boreal",
        bg: "assets/bg_boreal.png",
        subtitulo: "Torre de Magnetometria de Weber",
        lore: "No topo gelado da cidade, o frio criogênico cria supercondutividade nas bobinas, mas congela circuitos instáveis.",
        campoB: 3,
        sentido: "saindo",
        corTema: "#f1c40f",
        overlayCor: "rgba(24, 255, 255, 0.05)",
        clima: "aurora",
        efeitoTitulo: "FRIO SUPERCONDUTOR (0 Ω)",
        efeitoResumo: "-1 EN Custo | -1 EN e -4 PV ao errar",
        falaDerrota: "Suas leituras de campo foram precisas sob a nevasca! Você chegou ao fim da jornada: Ohm aguarda você no Núcleo de Alta Tensão."
    },
    5: {
        setor: "5. NÚCLEO DE ALTA TENSÃO",
        nomeCurto: "Núcleo",
        bg: "assets/bg_nucleo.png",
        subtitulo: "Epicentro do Pulso de Œrsted",
        lore: "O reator mestre onde a anomalia começou. Descargas extremas de plasma testam o limite absoluto da Lei de Ohm.",
        campoB: 6,
        sentido: "entrando",
        corTema: "#e040fb",
        overlayCor: "rgba(224, 64, 251, 0.05)",
        clima: "plasma",
        efeitoTitulo: "TEMPESTADE DE PLASMA",
        efeitoResumo: "+20% Dano ULT | -6 PV ao errar previsão",
        falaDerrota: "Inacreditável... Você controlou a resistência máxima sem queimar o circuito! A Arena reconhece você como o verdadeiro Mestre do Fluxo!"
    }
};

// DIÁLOGOS DA CAMPANHA COM PROGRESSÃO DE HISTÓRIA
const dialogosCampanha = {
    1: [
        { quem: 'boss', fala: "Alto lá! O Pulso de Œrsted desestabilizou o Ciclotron. Só deixarei você avançar se provar que domina a Força de Lorentz!" },
        { quem: 'player', fala: "Eu conheço as leis deste setor! Ajustarei minha carga e velocidade para curvar meus disparos com precisão!" }
    ],
    2: [
        { quem: 'boss', fala: "Você passou pelo Ciclotron, mas aqui na Usina de Indução o campo magnético SAI do solo (⊙)! Minha Espira reflete qualquer amador." },
        { quem: 'player', fala: "Percebi a inversão das linhas de campo! Calcularei o ângulo exato do fluxo para superar sua barreira, Faraday!" }
    ],
    3: [
        { quem: 'boss', fala: "Bem-vindo ao calor da Forja Ferro-Magnética! Com núcleo de ferro e espiras no máximo, meu Eletroímã esmagará sua guarda!" },
        { quem: 'player', fala: "O campo aqui é denso, Ampère, mas sei exatamente como a corrente e as espiras multiplicam essa força!" }
    ],
    4: [
        { quem: 'boss', fala: "Poucos chegam ao Observatório Boreal. Sob esta aurora magnética, fios ocultos desviam qualquer agulha." },
        { quem: 'player', fala: "Quanto maior a distância do condutor, menor o campo B. Nenhuma tempestade magnética vai esconder sua posição, Wilhelm!" }
    ],
    5: [
        { quem: 'boss', fala: "Então você alcançou o Núcleo de Alta Tensão... Eu sou Ohm! Aqui a potência é extrema: um erro na resistência e seu circuito queimará!" },
        { quem: 'player', fala: "Este é o confronto final para estabilizar o Pulso de Œrsted! Manterei a corrente segura e vencerei seu Curto-Circuito!" }
    ]
};

const telaInicio = document.getElementById('tela-inicio');
const telaSelecao = document.getElementById('tela-selecao');
const telaJogo = document.getElementById('tela-jogo');
const telaFimJogo = document.getElementById('tela-fim-jogo');

const btnIniciar = document.getElementById('btn-iniciar');
const btnVoltarInicio = document.getElementById('btn-voltar-inicio');
const btnJogarNovamente = document.getElementById('btn-jogar-novamente');
const listaGuardioes = document.getElementById('lista-guardioes');
const painelFeedback = document.getElementById('painel-feedback');

const btnConfig = document.getElementById('btn-config');
const telaConfig = document.getElementById('tela-config');
const btnVoltarConfig = document.getElementById('btn-voltar-config');
const btnToggleSfx = document.getElementById('btn-toggle-sfx');
const btnToggleBgm = document.getElementById('btn-toggle-bgm');

const painelAcoes = document.getElementById('painel-acoes');
const inputsDinamicos = document.getElementById('inputs-dinamicos');
const btnConfirmar = document.getElementById('btn-confirmar-parametros');

if (btnConfig) {
    btnConfig.addEventListener('click', () => {
        audioManager.tocarClique();
        telaInicio.classList.add('hidden');
        telaConfig.classList.remove('hidden');
    });
}
if (btnVoltarConfig) {
    btnVoltarConfig.addEventListener('click', () => {
        audioManager.tocarClique();
        telaConfig.classList.add('hidden');
        telaInicio.classList.remove('hidden');
    });
}

const btnPausaSfx = document.getElementById('btn-pausa-sfx');
const btnPausaBgm = document.getElementById('btn-pausa-bgm');

function atualizarBotoesAudioUI() {
    const iconeSfx = audioManager.somAtivado ? "assets/icon_sfxon.png" : "assets/icon_sfxoff.png";
    const htmlSfx = `<img src="${iconeSfx}" class="icone-btn-config" alt="SFX">`;

    const iconeBgm = audioManager.musicaAtivada ? "assets/icon_musicon.png" : "assets/icon_musicoff.png";
    const htmlBgm = `<img src="${iconeBgm}" class="icone-btn-config" alt="BGM">`;

    [btnToggleSfx, btnPausaSfx].forEach(btn => {
        if (!btn) return;
        btn.innerHTML = htmlSfx;
        btn.title = audioManager.somAtivado ? "Silenciar SFX" : "Ativar SFX";
        btn.classList.toggle('mutado', !audioManager.somAtivado);
    });

    [btnToggleBgm, btnPausaBgm].forEach(btn => {
        if (!btn) return;
        btn.innerHTML = htmlBgm;
        btn.title = audioManager.musicaAtivada ? "Silenciar BGM" : "Ativar BGM";
        btn.classList.toggle('mutado', !audioManager.musicaAtivada);
    });
}

function alternarSfxGlobal() {
    audioManager.somAtivado = !audioManager.somAtivado;
    atualizarBotoesAudioUI();
    audioManager.tocarClique();
}

function alternarBgmGlobal() {
    audioManager.musicaAtivada = !audioManager.musicaAtivada;
    atualizarBotoesAudioUI();
    if (audioManager.musicaAtivada) audioManager.iniciarBGM();
    else audioManager.pararBGM();
    audioManager.tocarClique();
}

if (btnToggleSfx) btnToggleSfx.addEventListener('click', alternarSfxGlobal);
if (btnPausaSfx) btnPausaSfx.addEventListener('click', alternarSfxGlobal);

if (btnToggleBgm) btnToggleBgm.addEventListener('click', alternarBgmGlobal);
if (btnPausaBgm) btnPausaBgm.addEventListener('click', alternarBgmGlobal);

document.addEventListener('click', () => {
    if (audioManager.musicaAtivada && !audioManager.intervaloMusica) {
        audioManager.iniciarBGM();
    }
}, { once: true });

if (btnIniciar) {
    btnIniciar.addEventListener('click', () => {
        audioManager.tocarClique();
        modoCampanhaAtivo = false;
        renderizarSelecao();
        telaInicio.classList.add('hidden');
        telaSelecao.classList.remove('hidden');
    });
}

const btnCampanha = document.getElementById('btn-campanha');
if (btnCampanha) {
    btnCampanha.addEventListener('click', () => {
        audioManager.tocarClique();
        abrirModoCampanha();
    });
}

const btnVoltarCampanha = document.getElementById('btn-voltar-campanha');
if (btnVoltarCampanha) {
    btnVoltarCampanha.addEventListener('click', () => {
        audioManager.tocarClique();
        document.getElementById('tela-campanha').classList.add('hidden');
        telaInicio.classList.remove('hidden');
    });
}

if (btnVoltarInicio) {
    btnVoltarInicio.addEventListener('click', () => {
        audioManager.tocarClique();
        if (audioManager.pararDublagem) audioManager.pararDublagem();
        telaSelecao.classList.add('hidden');
        if (modoCampanhaAtivo) {
            document.getElementById('tela-campanha').classList.remove('hidden');
        } else {
            telaInicio.classList.remove('hidden');
        }
    });
}

if (btnJogarNovamente) {
    btnJogarNovamente.addEventListener('click', () => {
        audioManager.tocarClique();
        if (audioManager.pararDublagem) audioManager.pararDublagem();
        telaFimJogo.classList.add('hidden');
        renderizarSelecao();
        telaSelecao.classList.remove('hidden');
        if (audioManager.musicaAtivada) audioManager.iniciarBGM();
    });
}

let guardiaoSelecionadoP1 = null;
let guardiaoSelecionadoCPU = null;
let mapaSelecionadoLivre = 1;
let estagioCenarioAtual = 1;
let travarCliquesSelecao = false;
const ordemChefesCampanha = ['lorentz', 'faraday', 'ampere', 'wilhelm', 'ohm'];

// Fallback idêntico ao teu cards.json caso o navegador bloqueie o fetch via file://
const DADOS_CARDS_FALLBACK = [
    { id: "lorentz", nome: "Lorentz", classe: "Propulsor (Ataque)", pv: 100, retrato: "assets/lorentz.png" },
    { id: "faraday", nome: "Faraday", classe: "Indutora (Defesa)", pv: 110, retrato: "assets/faraday.png" },
    { id: "ampere",  nome: "Ampère",  classe: "Magnetista (Controle)", pv: 100, retrato: "assets/ampere.png" },
    { id: "wilhelm", nome: "Wilhelm", classe: "Polarizador (Controle)", pv: 85, retrato: "assets/wilhelm.png" },
    { id: "ohm",     nome: "Ohm",     classe: "Engenheiro (Ataque)", pv: 95, retrato: "assets/ohm.png" },
    { id: "fernandes", nome: "Fernandes", classe: "Estrategista (Defesa)", pv: 120, retrato: "assets/fernandes.png" }
];

// CARREGA OS GUARDIÕES (SEM ERRO DE CORS NO F12 AO ABRIR VIA FILE://)
if (window.location.protocol === 'file:') {
    guardioesData = DADOS_CARDS_FALLBACK;
    renderizarSelecao();
} else {
    fetch('cards.json')
        .then(response => {
            if (!response.ok) throw new Error("HTTP " + response.status);
            return response.json();
        })
        .then(data => {
            guardioesData = (Array.isArray(data) && data.length > 0) ? data : DADOS_CARDS_FALLBACK;
            renderizarSelecao();
        })
        .catch(() => {
            guardioesData = DADOS_CARDS_FALLBACK;
            renderizarSelecao();
        });
}

function atualizarPainelLateralVS(lado, guardiao, animar = false) {
    const isP1 = lado === 'p1';
    const cardBox = document.getElementById(isP1 ? 'vs-card-p1' : 'vs-card-cpu');
    const imgEl = document.getElementById(isP1 ? 'vs-img-p1' : 'vs-img-cpu');
    const placeholderEl = document.getElementById(isP1 ? 'vs-placeholder-p1' : 'vs-placeholder-cpu');
    const nomeEl = document.getElementById(isP1 ? 'vs-nome-p1' : 'vs-nome-cpu');
    const classeEl = document.getElementById(isP1 ? 'vs-classe-p1' : 'vs-classe-cpu');

    if (!cardBox || !imgEl || !nomeEl || !classeEl) return;

    if (!guardiao) {
        cardBox.classList.add('vazio');
        imgEl.classList.add('hidden');
        imgEl.classList.remove('anim-selecao-p1', 'anim-selecao-cpu');
        if (placeholderEl) placeholderEl.classList.remove('hidden');
        nomeEl.innerText = "AGUARDANDO...";
        classeEl.innerText = isP1 ? "Escolha o Guardião" : "Escolha o Oponente";
        return;
    }

    cardBox.classList.remove('vazio');
    if (placeholderEl) placeholderEl.classList.add('hidden');
    imgEl.src = `assets/${guardiao.id}_body.png`;
    imgEl.classList.remove('hidden');
    nomeEl.innerText = guardiao.nome.toUpperCase();
    const bonusPvLat = window.obterBonusUpgradeGuardiao ? window.obterBonusUpgradeGuardiao(guardiao.id).pvExtra : 0;
    classeEl.innerHTML = `
        <span class="vs-pill-classe">${guardiao.classe}</span>
        <span class="vs-pill-pv"><img src="assets/pv.png" class="icone-hud" alt="PV"> ${guardiao.pv + bonusPvLat} PV</span>
    `;

    if (animar) {
        const classeAnim = isP1 ? 'anim-selecao-p1' : 'anim-selecao-cpu';
        imgEl.classList.remove(classeAnim);
        void imgEl.offsetWidth;
        imgEl.classList.add(classeAnim);

        const idsComVozSelecao = ['ampere', 'wilhelm', 'ohm', 'lorentz', 'faraday'];
        if (isP1 && idsComVozSelecao.includes(guardiao.id) && audioManager.tocarDublagem) {
            audioManager.tocarDublagem(`${guardiao.id}_selecao`);
        }
    }
}

function renderizarSelecao() {
    if (!listaGuardioes) return;
    travarCliquesSelecao = false;
    guardiaoSelecionadoP1 = null;

    if (modoCampanhaAtivo) {
        const idBoss = ordemChefesCampanha[faseAtualCampanha - 1];
        guardiaoSelecionadoCPU = guardioesData.find(g => g.id === idBoss) || guardioesData[0];
        mapaSelecionadoLivre = faseAtualCampanha;
    } else {
        guardiaoSelecionadoCPU = null;
        mapaSelecionadoLivre = null;
    }

    atualizarPainelLateralVS('p1', null, false);
    atualizarPainelLateralVS('cpu', guardiaoSelecionadoCPU, modoCampanhaAtivo);
    atualizarInterfaceCardsEMapas();
}

function fernandesEstaDesbloqueado() {
    return !!conquistasSalvas['mestre_fluxo'] || (progressoCampanhaSalvo.estrelas && progressoCampanhaSalvo.estrelas[5] > 0);
}

function atualizarInterfaceCardsEMapas() {
    if (!listaGuardioes) return;
    listaGuardioes.innerHTML = '';

    const instrucaoEl = document.getElementById('instrucao-selecao');
    const secaoMapas = document.getElementById('secao-mapas-selecao');
    const listaMapas = document.getElementById('lista-mapas-selecao');

    if (telaSelecao) {
        telaSelecao.classList.remove('modo-escolha-cpu', 'modo-escolha-mapa');
        if (!modoCampanhaAtivo) {
            if (guardiaoSelecionadoP1 && !guardiaoSelecionadoCPU) {
                telaSelecao.classList.add('modo-escolha-cpu');
            } else if (guardiaoSelecionadoP1 && guardiaoSelecionadoCPU) {
                telaSelecao.classList.add('modo-escolha-mapa');
            }
        }
    }

    if (instrucaoEl) {
        const s1 = guardiaoSelecionadoP1 ? 'feito' : 'ativo';
        const s2 = guardiaoSelecionadoCPU ? 'feito' : (guardiaoSelecionadoP1 ? 'ativo' : '');
        const s3 = mapaSelecionadoLivre ? 'feito' : ((guardiaoSelecionadoP1 && guardiaoSelecionadoCPU) ? 'ativo' : '');

        instrucaoEl.innerHTML = `
            <div class="stepper-selecao">
                <span class="step-item ${s1}"><i>1</i> ${guardiaoSelecionadoP1 ? guardiaoSelecionadoP1.nome.toUpperCase() : 'SEU GUARDIÃO'}</span>
                <span class="step-sep"></span>
                <span class="step-item ${s2}"><i>2</i> ${guardiaoSelecionadoCPU ? guardiaoSelecionadoCPU.nome.toUpperCase() : 'OPONENTE'}</span>
                <span class="step-sep"></span>
                <span class="step-item ${s3}"><i>3</i> ${mapaSelecionadoLivre ? estagiosCampanha[mapaSelecionadoLivre].nomeCurto.toUpperCase() : 'ARENA'}</span>
            </div>
        `;
    }

    const idBossCampanha = modoCampanhaAtivo ? ordemChefesCampanha[faseAtualCampanha - 1] : null;

    guardioesData.forEach(guardiao => {
        const isP1 = guardiaoSelecionadoP1 && guardiaoSelecionadoP1.id === guardiao.id;
        const isCPU = guardiaoSelecionadoCPU && guardiaoSelecionadoCPU.id === guardiao.id;
        const bloqueadoSecreto = (guardiao.id === 'fernandes') && !fernandesEstaDesbloqueado();
        const bloqueadoCampanha = (modoCampanhaAtivo && guardiao.id === idBossCampanha) || bloqueadoSecreto;
        const bonusPvUpgrade = window.obterBonusUpgradeGuardiao ? window.obterBonusUpgradeGuardiao(guardiao.id).pvExtra : 0;

        const card = document.createElement('div');
        card.className = `card-guardiao ${isP1 ? 'selecionado-p1' : ''} ${isCPU ? 'selecionado-cpu' : ''} ${bloqueadoCampanha ? 'bloqueado' : ''}`;

        let badgeHTML = '';
        if (bloqueadoSecreto) badgeHTML = '<span class="badge-selecao-card secreto">CAMPANHA</span>';
        else if (isP1) badgeHTML = '<span class="badge-selecao-card p1">VOCÊ</span>';
        else if (isCPU) badgeHTML = '<span class="badge-selecao-card cpu">INIMIGO</span>';

        card.innerHTML = `
            ${badgeHTML}
            <div style="position: relative; display: inline-block;">
                <img src="${guardiao.retrato}" alt="${guardiao.nome}">
                ${bloqueadoCampanha ? '<img src="assets/cadeado.png" class="cadeado-overlay-selecao" alt="Bloqueado">' : ''}
            </div>
            <h3>${guardiao.nome}</h3>
            <p class="classe-card-selecao">${guardiao.classe}</p>
            ${bonusPvUpgrade > 0 ? `<span class="badge-pv-upgrade-card">+${bonusPvUpgrade} PV</span>` : ''}
        `;

        if (!bloqueadoCampanha) {
            card.addEventListener('click', () => {
                if (travarCliquesSelecao) return;
                audioManager.tocarClique();

                if (modoCampanhaAtivo) {
                    guardiaoSelecionadoP1 = isP1 ? null : guardiao;
                    atualizarPainelLateralVS('p1', guardiaoSelecionadoP1, !!guardiaoSelecionadoP1);
                    atualizarInterfaceCardsEMapas();
                    return;
                }

                if (isP1) {
                    guardiaoSelecionadoP1 = null;
                    atualizarPainelLateralVS('p1', null, false);
                } else if (isCPU) {
                    guardiaoSelecionadoCPU = null;
                    atualizarPainelLateralVS('cpu', null, false);
                } else if (!guardiaoSelecionadoP1) {
                    guardiaoSelecionadoP1 = guardiao;
                    atualizarPainelLateralVS('p1', guardiao, true);
                } else {
                    guardiaoSelecionadoCPU = guardiao;
                    atualizarPainelLateralVS('cpu', guardiao, true);
                }

                atualizarInterfaceCardsEMapas();
            });
        }
        listaGuardioes.appendChild(card);
    });

    if (secaoMapas && listaMapas) {
        const tituloMapas = secaoMapas.querySelector('.titulo-secao-mapas');
        if (modoCampanhaAtivo) {
    secaoMapas.classList.remove('aguardando-lutadores');
    secaoMapas.classList.add('pronto-para-mapa');
    if (tituloMapas) tituloMapas.innerText = `ARENA • ${estagiosCampanha[faseAtualCampanha].nomeCurto.toUpperCase()}`;
} else if (guardiaoSelecionadoP1 && guardiaoSelecionadoCPU) {
    secaoMapas.classList.remove('aguardando-lutadores');
    secaoMapas.classList.add('pronto-para-mapa');
    if (tituloMapas) tituloMapas.innerText = "ESCOLHA A ARENA";
} else {
    secaoMapas.classList.add('aguardando-lutadores');
    secaoMapas.classList.remove('pronto-para-mapa');
    if (tituloMapas) tituloMapas.innerText = "ARENAS";
}

        listaMapas.innerHTML = '';
        for (let m = 1; m <= 5; m++) {
            let barraInfoMapa = document.getElementById('info-mapa-selecao-ativa');
        if (!barraInfoMapa) {
            barraInfoMapa = document.createElement('div');
            barraInfoMapa.id = 'info-mapa-selecao-ativa';
            barraInfoMapa.className = 'info-mapa-selecao-ativa';
            secaoMapas.appendChild(barraInfoMapa);
        }
        const mapaAtivoNum = modoCampanhaAtivo ? faseAtualCampanha : mapaSelecionadoLivre;
        const dadosAtivo = mapaAtivoNum ? estagiosCampanha[mapaAtivoNum] : null;
        if (dadosAtivo) {
            const simbAtivo = dadosAtivo.sentido === 'entrando' ? '⊗ Entrando' : '⊙ Saindo';
            barraInfoMapa.style.borderColor = dadosAtivo.corTema;
            barraInfoMapa.innerHTML = `
                <strong style="color:${dadosAtivo.corTema};">${dadosAtivo.efeitoTitulo} • B = ${dadosAtivo.campoB} T (${simbAtivo})</strong>
                <span>${dadosAtivo.efeitoResumo}</span>
            `;
        } else {
            barraInfoMapa.style.borderColor = '#22384f';
            barraInfoMapa.innerHTML = `
                <strong style="color:#95a5a6;">CONDIÇÃO DA ARENA</strong>
                <span>Selecione uma arena para visualizar os detalhes técnicos.</span>
            `;
        }
            const dadosMapa = estagiosCampanha[m];
            const cardMapa = document.createElement('div');
            const isMapaAtivo = modoCampanhaAtivo ? (m === faseAtualCampanha) : (mapaSelecionadoLivre === m);
            const bloqueadoNoArcade = modoCampanhaAtivo && (m !== faseAtualCampanha);

            cardMapa.className = `card-mapa-selecao ${isMapaAtivo ? 'mapa-selecionado' : ''} ${bloqueadoNoArcade ? 'mapa-bloqueado-arcade' : ''}`;
            const simboloMapa = dadosMapa.sentido === 'entrando' ? '⊗' : '⊙';
            cardMapa.style.setProperty('--cor-mapa', dadosMapa.corTema);
            cardMapa.innerHTML = `
                <div class="thumb-mapa-wrapper">
                    <img src="${dadosMapa.bg}" alt="${dadosMapa.nomeCurto}" class="img-thumb-mapa">
                    ${bloqueadoNoArcade ? '<img src="assets/cadeado.png" class="cadeado-overlay-mapa" alt="Bloqueado">' : ''}
                </div>
                <span>${dadosMapa.nomeCurto}</span>
            `;

            if (!modoCampanhaAtivo) {
                cardMapa.addEventListener('click', () => {
                    if (travarCliquesSelecao || !guardiaoSelecionadoP1 || !guardiaoSelecionadoCPU) return;
                    audioManager.tocarClique();
                    mapaSelecionadoLivre = m;
                    atualizarInterfaceCardsEMapas();
                });
            }
            listaMapas.appendChild(cardMapa);
        }
    }

    if (window.atualizarEstadoBotaoComecarSelecao) {
        window.atualizarEstadoBotaoComecarSelecao();
    }
}

let timerTypewriterCutscene = null;
let digitandoCutsceneAtivo = false;

function iniciarCutsceneCampanha(numeroFase, jogador, boss, callbackFim) {
    const modalCutscene = document.getElementById('modal-cutscene');
    const dialogos = dialogosCampanha[numeroFase] || [];
    if (!modalCutscene || dialogos.length === 0) {
        callbackFim();
        return;
    }

    if (telaSelecao) telaSelecao.classList.add('hidden');

    const biomaCutscene = estagiosCampanha[numeroFase] || estagiosCampanha[1];
    const bgEl = document.getElementById('cutscene-bg-arena');
    if (bgEl) bgEl.style.backgroundImage = `url('${biomaCutscene.bg}')`;

    document.getElementById('cutscene-estagio-tag').innerText = `${biomaCutscene.setor} • ${biomaCutscene.subtitulo.toUpperCase()}`;

    const imgJogador = document.getElementById('cutscene-img-jogador');
    const imgBoss = document.getElementById('cutscene-img-boss');
    if (imgJogador) imgJogador.src = `assets/${jogador.id}_body.png`;
    if (imgBoss) imgBoss.src = `assets/${boss.id}_body.png`;

    const ladoPlayer = document.getElementById('cutscene-lado-player');
    const ladoBoss = document.getElementById('cutscene-lado-boss');
    const caixaDialogo = document.getElementById('cutscene-caixa-dialogo');
    const tagFalante = document.getElementById('cutscene-speaker-ativo');
    const txtProgresso = document.getElementById('cutscene-progresso-fala');
    const textoAtivo = document.getElementById('cutscene-texto-ativo');
    const btnAvancar = document.getElementById('btn-avancar-dialogo');

    let indiceFala = 0;

    const renderizarFalaComTypewriter = () => {
        if (timerTypewriterCutscene) clearInterval(timerTypewriterCutscene);
        if (audioManager.pararDublagem) audioManager.pararDublagem();

        const falaAtual = dialogos[indiceFala];
        const isBoss = falaAtual.quem === 'boss';
        const ultimaFala = indiceFala === dialogos.length - 1;

        if (ladoBoss) ladoBoss.classList.toggle('falando', isBoss);
        if (ladoPlayer) ladoPlayer.classList.toggle('falando', !isBoss);

        if (caixaDialogo) {
            caixaDialogo.classList.toggle('falando-boss', isBoss);
            caixaDialogo.classList.toggle('falando-player', !isBoss);
        }

        if (tagFalante) {
            tagFalante.innerText = isBoss
                ? `${boss.nome.toUpperCase()} • OPONENTE`
                : `${jogador.nome.toUpperCase()} • VOCÊ`;
        }

        if (txtProgresso) txtProgresso.innerText = `${indiceFala + 1} / ${dialogos.length}`;

        if (btnAvancar) {
            btnAvancar.innerHTML = ultimaFala
                ? `LUTAR <img src="assets/icone_seta.png" class="icone-seta-ui" alt=">">`
                : `AVANÇAR <img src="assets/icone_seta.png" class="icone-seta-ui" alt=">">`;
        }

        if (isBoss) {
            const idsComVozInicio = ['ampere', 'wilhelm', 'ohm', 'lorentz', 'faraday'];
            if (idsComVozInicio.includes(boss.id) && audioManager.tocarDublagem) {
                audioManager.tocarDublagem(`${boss.id}_iniciofase`);
            }
        }

        textoAtivo.textContent = "";
        let charIndex = 0;
        let textoAcumulado = "";
        digitandoCutsceneAtivo = true;

        timerTypewriterCutscene = setInterval(() => {
            if (charIndex < falaAtual.fala.length) {
                const letra = falaAtual.fala.charAt(charIndex);
                textoAcumulado += letra;
                textoAtivo.textContent = textoAcumulado;
                if (charIndex % 2 === 0 && letra !== ' ' && audioManager.tocarBlipTexto) {
                    audioManager.tocarBlipTexto(falaAtual.quem);
                }
                charIndex++;
            } else {
                clearInterval(timerTypewriterCutscene);
                timerTypewriterCutscene = null;
                digitandoCutsceneAtivo = false;
            }
        }, 24);
    };

    renderizarFalaComTypewriter();
    modalCutscene.classList.remove('hidden');

    btnAvancar.onclick = () => {
        audioManager.tocarClique();
        const falaAtual = dialogos[indiceFala];

        if (digitandoCutsceneAtivo) {
            if (timerTypewriterCutscene) clearInterval(timerTypewriterCutscene);
            timerTypewriterCutscene = null;
            textoAtivo.textContent = falaAtual.fala;
            digitandoCutsceneAtivo = false;
            return;
        }

        indiceFala++;
        if (indiceFala < dialogos.length) {
            renderizarFalaComTypewriter();
        } else {
            if (timerTypewriterCutscene) clearInterval(timerTypewriterCutscene);
            timerTypewriterCutscene = null;
            if (audioManager.pararDublagem) audioManager.pararDublagem();
            btnAvancar.onclick = null;
            modalCutscene.classList.add('hidden');
            callbackFim();
        }
    };
}

// ==========================================
// MOTOR DE TEMPO PAUSÁVEL (TIMERS E CANVAS)
// ==========================================
let timersBatalha = [];
let idLoopAnimacao = null;
let tempoAcumuladoArena = 0;
let ultimoTimestampArena = performance.now();

setInterval(() => {
    if (jogoPausado || timersBatalha.length === 0) return;
    for (let i = timersBatalha.length - 1; i >= 0; i--) {
        const t = timersBatalha[i];
        t.restante -= 25;
        if (t.restante <= 0) {
            timersBatalha.splice(i, 1);
            try { t.callback(); } catch (err) { console.error(err); }
        }
    }
}, 25);

function agendarTimerBatalha(callback, delayMs) {
    const id = Symbol('timer');
    timersBatalha.push({ id, callback, restante: delayMs });
    return id;
}

function cancelarTimerBatalha(id) {
    timersBatalha = timersBatalha.filter(t => t.id !== id);
}

function limparTimersBatalha() {
    timersBatalha = [];
    if (timerTypewriterDica) {
        clearInterval(timerTypewriterDica);
        timerTypewriterDica = null;
    }
    if (typeof particulasImpacto !== 'undefined') particulasImpacto = [];
    document.querySelectorAll('#arena-container .dano-flutuante, #arena-container .callout-tatico').forEach(el => el.remove());
}

function pararLoopAnimacaoArena() {
    if (idLoopAnimacao) {
        cancelAnimationFrame(idLoopAnimacao);
        idLoopAnimacao = null;
    }
}

function obterTempoArena() {
    const agora = performance.now();
    if (!jogoPausado) {
        tempoAcumuladoArena += (agora - ultimoTimestampArena);
    }
    ultimoTimestampArena = agora;
    return tempoAcumuladoArena;
}

function definirEstadoPausa(pausar) {
    jogoPausado = pausar;
    ultimoTimestampArena = performance.now();
    const splash = document.getElementById('splash-turno');
    if (telaJogo) telaJogo.classList.toggle('jogo-pausado-ativo', pausar);
    if (splash) splash.classList.toggle('jogo-pausado-ativo', pausar);
}

// 2. CONFIGURAÇÃO DA BATALHA E HUD

function adicionarLog(mensagem, tipo = 'neutro') {
    const logContainer = document.getElementById('log-batalha');
    if (!logContainer) return;

    const mensagemFormatada = mensagem
        .replace(/dano/gi, '<img src="assets/atk.png" class="icone-hud" alt="Atk"> dano')
        .replace(/ataque/gi, '<img src="assets/atk.png" class="icone-hud" alt="Atk"> ataque')
        .replace(/escudo/gi, '<img src="assets/dfs.png" class="icone-hud" alt="Def"> escudo')
        .replace(/defesa/gi, '<img src="assets/dfs.png" class="icone-hud" alt="Def"> defesa')
        .replace(/PV/g, '<img src="assets/pv.png" class="icone-hud" alt="PV"> PV')
        .replace(/ULTIMATO/gi, '<img src="assets/ult.png" class="icone-hud" alt="Ult"> ULTIMATO')
        .replace(/EN/g, '<img src="assets/en.png" class="icone-hud" alt="EN"> EN');

    const novaLinha = document.createElement('p');
    novaLinha.className = `log-linha ${tipo}`;
    novaLinha.innerHTML = `>> ${mensagemFormatada}`;

    logContainer.appendChild(novaLinha);
    while (logContainer.children.length > 4) logContainer.removeChild(logContainer.firstChild);
    logContainer.scrollTop = logContainer.scrollHeight;
}

function atualizarCardArenaBatalha(bioma) {
    if (!telaJogo || !bioma) return;
    let card = document.getElementById('painel-info-arena-batalha');
    if (!card) {
        card = document.createElement('div');
        card.id = 'painel-info-arena-batalha';
        card.className = 'painel-arena-batalha-fixo';
        telaJogo.appendChild(card);
    }

    const partes = (bioma.efeitoResumo || "").split('|');
    const txtBonus = (partes[0] || "").replace(/Bônus:\s*/i, '').trim();
    const txtNerf = (partes[1] || "").replace(/Penalidade:\s*/i, '').trim();
    const simb = bioma.sentido === 'entrando' ? '⊗ Entrando' : '⊙ Saindo';

    card.style.borderColor = bioma.corTema;
    card.innerHTML = `
        <div class="arena-card-topo">
            <span class="arena-card-tag" style="color:${bioma.corTema}; border-color:${bioma.corTema};">ARENA ATIVA</span>
            <span class="arena-card-nome">${bioma.nomeCurto.toUpperCase()}</span>
        </div>
        <div class="arena-card-campo">
            <span>Campo Magnético</span>
            <strong style="color:${bioma.corTema};">B = ${bioma.campoB} T (${simb})</strong>
        </div>
        <div class="arena-card-efeito bonus">
            <i>BÔNUS</i>
            <span>${txtBonus}</span>
        </div>
        <div class="arena-card-efeito nerf">
            <i>PENALIDADE</i>
            <span>${txtNerf}</span>
        </div>
    `;
}

function iniciarBatalha(guardiaoEscolhido) {
    limparTimersBatalha();
    definirEstadoPausa(false);
    if (audioManager.pararDublagem) audioManager.pararDublagem();

    jogadorAtual = guardiaoEscolhido;
    numeroTurno = 1;
    ultimoTurnoDescansoIA = -5;
    acertosSeguidosLorentz = 0;
    tomouDanoUltOhm = false;

    const boxBalao = document.getElementById('balao-dica-jogador');
    if (boxBalao) boxBalao.classList.add('hidden');

    const fasePrevisao = document.getElementById('fase-previsao');
    const faseConfiguracao = document.getElementById('fase-configuracao');
    if (fasePrevisao) fasePrevisao.classList.add('hidden');
    if (faseConfiguracao) faseConfiguracao.classList.remove('hidden');
    if (inputsDinamicos) inputsDinamicos.innerHTML = '';

    if (modoCampanhaAtivo) {
        inimigoAtual = obterInimigoCampanha(jogadorAtual.id);
        estagioCenarioAtual = faseAtualCampanha;
    } else {
        if (guardiaoSelecionadoCPU) {
            inimigoAtual = guardiaoSelecionadoCPU;
        } else {
            const inimigosPossiveis = guardioesData.filter(g => g.id !== jogadorAtual.id);
            inimigoAtual = inimigosPossiveis[Math.floor(Math.random() * inimigosPossiveis.length)];
        }
        estagioCenarioAtual = mapaSelecionadoLivre || 1;
    }

    const bioma = estagiosCampanha[estagioCenarioAtual] || estagiosCampanha[1];
    arenaAtual.campoB = bioma.campoB;
    arenaAtual.sentido = bioma.sentido;
    inicializarClimaBioma();
    atualizarCardArenaBatalha(bioma);

    const setElementText = (id, text) => {
        const el = document.getElementById(id);
        if (el) el.innerText = text;
    };

    const spriteJogadorBody = document.getElementById('sprite-jogador-body');
    const spriteInimigoBody = document.getElementById('sprite-inimigo-body');
    const spriteJogadorPeq = document.getElementById('sprite-jogador-peq');
    const spriteInimigoPeq = document.getElementById('sprite-inimigo-peq');

    if (spriteJogadorPeq) spriteJogadorPeq.src = jogadorAtual.retrato;
    if (spriteInimigoPeq) spriteInimigoPeq.src = inimigoAtual.retrato;

    if (spriteJogadorBody) {
        spriteJogadorBody.src = `assets/${jogadorAtual.id}_body.png`;
        spriteJogadorBody.className = "sprite-grande idle-esq sprite-batalha-jogador";
    }
    if (spriteInimigoBody) {
        spriteInimigoBody.src = `assets/${inimigoAtual.id}_body.png`;
        spriteInimigoBody.className = "sprite-grande idle-dir sprite-batalha-inimigo";
    }

    const hudJSub = document.querySelector('.hud-jogador .classe-sub');
    const hudISub = document.querySelector('.hud-inimigo .classe-sub');
    if (hudJSub) hudJSub.innerText = jogadorAtual.classe || "Guardião";
    if (hudISub) hudISub.innerText = inimigoAtual.classe || "Oponente";

    setElementText('nome-jogador', jogadorAtual.nome);
    maxPvJogador = jogadorAtual.pv;
    let pvInicialJogador = maxPvJogador;
    if (modoCampanhaAtivo && faseAtualCampanha > 1) {
        pvInicialJogador = Math.min(maxPvJogador, pvPersistenteJogador);
    }
    setElementText('pv-jogador', pvInicialJogador);
    setElementText('en-jogador', "10");
    setElementText('foco-jogador', "0");

    setElementText('nome-inimigo', inimigoAtual.nome);
    setElementText('pv-inimigo', inimigoAtual.pv);
    setElementText('en-inimigo', "10");
    setElementText('foco-inimigo', "0");

    protecaoJogador = 0;
    protecaoInimigo = 0;
    faseAtual = 1;
    turnoDoJogador = true;

    const textoFase = document.getElementById('fase-atual');
    if (textoFase) {
        textoFase.innerText = `TURNO 0${numeroTurno} • SUA VEZ`;
        textoFase.className = "texto-turno-jogador";
    }

    if (painelAcoes) painelAcoes.classList.add('hidden');
    if (painelFeedback) painelFeedback.classList.add('hidden');

    telaJogo.classList.remove('turno-inimigo-ativo');
    telaSelecao.classList.add('hidden');
    telaJogo.classList.remove('hidden');

    efeitoCanvas = null;
    maxPvInimigo = inimigoAtual.pv;

    const logContainer = document.getElementById('log-batalha');
    if (logContainer) logContainer.innerHTML = '';

    const textoInicioBatalha = modoCampanhaAtivo
        ? `Campanha [Fase ${faseAtualCampanha}/5 - ${bioma.nomeCurto}]: ${jogadorAtual.nome} vs ${inimigoAtual.nome}!`
        : `Duelo Livre [${bioma.nomeCurto}]: ${jogadorAtual.nome} vs ${inimigoAtual.nome}!`;

    adicionarLog(textoInicioBatalha, 'neutro');
    adicionarLog(`[Condição da Arena] ${bioma.efeitoTitulo}: ${bioma.efeitoResumo}`, 'neutro');
    atualizarHUD();

    if (!idLoopAnimacao) {
        loopAnimacao();
    }

    mostrarSequenciaInicioCombate();
}

function criarTextoFlutuante(texto, isJogador, tipo = 'dano') {
    const el = document.createElement('div');
    el.innerText = texto;
    el.className = `dano-flutuante ${tipo}`;
    el.style.left = isJogador ? '20%' : '80%';

    const container = document.getElementById('arena-container');
    if (container) {
        container.appendChild(el);
        agendarTimerBatalha(() => el.remove(), 1200);
    }
}

function criarCalloutTatico(texto, isJogador, cor = '#f1c40f') {
    const el = document.createElement('div');
    el.innerText = texto;
    el.className = 'callout-tatico';
    el.style.left = isJogador ? '23%' : '77%';
    el.style.borderColor = cor;
    el.style.color = cor;
    el.style.boxShadow = `3px 3px 0px #000, 0 0 12px ${cor}66`;

    const container = document.getElementById('arena-container');
    if (container) {
        container.appendChild(el);
        agendarTimerBatalha(() => el.remove(), 1350);
    }
}

function atualizarBadgeEscudoNoHud(seletorHud, idBadge, valorProtecao) {
    const hud = document.querySelector(seletorHud);
    if (!hud) return;

    let badge = document.getElementById(idBadge);
    if (!badge) {
        badge = document.createElement('div');
        badge.id = idBadge;
        badge.className = 'badge-escudo-hud hidden';
        hud.appendChild(badge);
    }

    if (valorProtecao > 0) {
        const pctEscudo = Math.round(valorProtecao * 100);
        badge.innerHTML = `<img src="assets/dfs.png" class="icone-hud" alt="Escudo"><span>${pctEscudo}%</span>`;
        badge.classList.remove('hidden');
    } else {
        badge.classList.add('hidden');
    }
}

const nomesHabilidadesGuardioes = {
    lorentz: { basica: "DISPARO CURVO", subBasica: "Força de Lorentz (1-8 EN)", ult: "TRILHO DE FORÇA" },
    faraday: { basica: "ESPIRA DE LENZ", subBasica: "Ataque ou Barreira (2-6 EN)", ult: "GERADOR MANUAL" },
    ampere:  { basica: "ELETROÍMÃ", subBasica: "Solenoide N·i (2-10 EN)", ult: "INVERSÃO POLAR" },
    wilhelm: { basica: "BÚSSOLA DE WEBER", subBasica: "Triangulação (3-7 EN)", ult: "POLOS OPOSTOS" },
    ohm:     { basica: "MONTAR CIRCUITO", subBasica: "Lei de Ohm (3-5 EN)", ult: "CURTO CONTROLADO" },
    fernandes: { basica: "PLACAS ACELERADORAS", subBasica: "Campo Elétrico (1-8 EN)", ult: "DESCARGA DE CAPACITOR" }
};

function atualizarMenuComandosPokemon() {
    const painelCmd = document.getElementById('menu-comandos-pokemon');
    const statusTxt = document.getElementById('status-comandos-txt');
    const btnBasico = document.getElementById('btn-cmd-basico');
    const btnUlt = document.getElementById('btn-cmd-ult');
    const btnDescanso = document.getElementById('btn-cmd-descansar');

    if (!painelCmd || !jogadorAtual) return;

    const infoHab = nomesHabilidadesGuardioes[jogadorAtual.id] || nomesHabilidadesGuardioes.lorentz;
    const ultJ = parseInt(document.getElementById('foco-jogador')?.innerText || "0", 10);
    const podeAgir = (turnoDoJogador && faseAtual === 1);

    document.getElementById('nome-cmd-basico').innerHTML = `<span class="kbd-atalho">1</span>${infoHab.basica}`;
    document.getElementById('sub-cmd-basico').innerText = infoHab.subBasica;
    document.getElementById('nome-cmd-ult').innerHTML = `<span class="kbd-atalho">2</span>ULT: ${infoHab.ult}`;
    document.getElementById('sub-cmd-ult').innerText = ultJ >= 3 ? "PRONTO PARA DISPARAR!" : `Carga de Foco: ${ultJ} / 3`;

    const tituloDescanso = btnDescanso ? btnDescanso.querySelector('.titulo-cmd-poke') : null;
    if (tituloDescanso) tituloDescanso.innerHTML = `<span class="kbd-atalho">3</span>DESCANSAR`;
    painelCmd.classList.toggle('comandos-inativos', !podeAgir);

    if (statusTxt) {
        if (!turnoDoJogador) statusTxt.innerText = "AGUARDANDO TURNO INIMIGO...";
        else if (faseAtual !== 1) statusTxt.innerText = "CALIBRANDO PARÂMETROS...";
        else statusTxt.innerText = "ESCOLHA A AÇÃO";
    }

    if (btnBasico) btnBasico.disabled = !podeAgir;
    if (btnDescanso) btnDescanso.disabled = !podeAgir;
    if (btnUlt) btnUlt.disabled = !(podeAgir && ultJ >= 3);
}

function atualizarHUD() {
    const pvJ = parseInt(document.getElementById('pv-jogador').innerText, 10) || 0;
    const pvI = parseInt(document.getElementById('pv-inimigo').innerText, 10) || 0;
    const enJ = parseInt(document.getElementById('en-jogador').innerText, 10) || 0;
    const enI = parseInt(document.getElementById('en-inimigo').innerText, 10) || 0;
    const ultJ = parseInt(document.getElementById('foco-jogador').innerText, 10) || 0;
    const ultI = parseInt(document.getElementById('foco-inimigo').innerText, 10) || 0;

    const barraPvJ = document.getElementById('barra-pv-jogador');
    const barraPvI = document.getElementById('barra-pv-inimigo');
    const barraFantasmaJ = document.getElementById('barra-pv-fantasma-jogador');
    const barraFantasmaI = document.getElementById('barra-pv-fantasma-inimigo');

    const pctJ = Math.max(0, Math.min(100, (pvJ / maxPvJogador) * 100));
    const pctI = Math.max(0, Math.min(100, (pvI / maxPvInimigo) * 100));

    if (barraPvJ) {
        barraPvJ.style.width = `${pctJ}%`;
        barraPvJ.classList.toggle('critico', pctJ <= 30);
    }
    if (barraFantasmaJ) barraFantasmaJ.style.width = `${pctJ}%`;

    if (barraPvI) {
        barraPvI.style.width = `${pctI}%`;
        barraPvI.classList.toggle('critico', pctI <= 30);
    }
    if (barraFantasmaI) barraFantasmaI.style.width = `${pctI}%`;

    const barraEnJ = document.getElementById('barra-en-jogador');
    const barraEnI = document.getElementById('barra-en-inimigo');
    if (barraEnJ) barraEnJ.style.width = `${(enJ / 10) * 100}%`;
    if (barraEnI) barraEnI.style.width = `${(enI / 10) * 100}%`;

    for (let i = 1; i <= 3; i++) {
        const uj = document.getElementById(`ult-j-${i}`);
        const ui = document.getElementById(`ult-i-${i}`);
        if (uj) uj.classList.toggle('cheio', i <= ultJ);
        if (ui) ui.classList.toggle('cheio', i <= ultI);
    }

    atualizarBadgeEscudoNoHud('.hud-jogador', 'badge-escudo-jogador', protecaoJogador);
    atualizarBadgeEscudoNoHud('.hud-inimigo', 'badge-escudo-inimigo', protecaoInimigo);

    const hudJ = document.querySelector('.hud-jogador');
    const hudI = document.querySelector('.hud-inimigo');
    if (hudJ) hudJ.classList.toggle('ult-pronta-hud', ultJ >= 3);
    if (hudI) hudI.classList.toggle('ult-pronta-hud-inimigo', ultI >= 3);

    atualizarMenuComandosPokemon();
}

let timerSplashAtivo = null;
let timerSequenciaLuta = null;

function mostrarSplash(texto, cor, duracao = 1400) {
    const splash = document.getElementById('splash-turno');
    if (!splash) return;

    if (timerSplashAtivo) cancelarTimerBatalha(timerSplashAtivo);

    splash.classList.remove('animar-splash');
    splash.innerHTML = `<span class="splash-texto-interno">${texto}</span>`;
    splash.style.borderColor = cor;
    splash.style.color = cor;
    splash.style.boxShadow = `0 0 35px ${cor}66, inset 0 0 25px ${cor}44`;
    splash.classList.remove('hidden');

    void splash.offsetWidth;
    splash.classList.add('animar-splash');

    timerSplashAtivo = agendarTimerBatalha(() => {
        splash.classList.remove('animar-splash');
        splash.classList.add('hidden');
        timerSplashAtivo = null;
    }, duracao);
}

function mostrarSequenciaInicioCombate() {
    if (timerSequenciaLuta) cancelarTimerBatalha(timerSequenciaLuta);
    mostrarSplash("PREPARAR...", "#f1c40f", 950);

    timerSequenciaLuta = agendarTimerBatalha(() => {
        audioManager.tocarAtaque();
        mostrarSplash("BATALHAR!", "#2ecc71", 1150);
        if (telaJogo) {
            telaJogo.classList.add('shake-leve');
            agendarTimerBatalha(() => telaJogo.classList.remove('shake-leve'), 300);
        }
    }, 980);
}

// ==========================================
// 3. CONTROLE DE TURNOS E COMANDOS POKÉMON
// ==========================================
let modoUltimatoSelecionado = false;

function validarEN(custo) {
    // BÔNUS DO OBSERVATÓRIO BOREAL (Fase 4): Frio Supercondutor reduz o custo em -1 EN (mínimo 1)
    let custoFinal = custo;
    if (estagioCenarioAtual === 4) {
        custoFinal = Math.max(1, custo - 1);
    }

    const enAtual = parseInt(document.getElementById('en-jogador').innerText, 10);
    const txtEn = document.getElementById('custo-en');
    if (!txtEn) return;
    txtEn.innerText = estagioCenarioAtual === 4 ? `${custoFinal} (-1)` : custoFinal;

    if (custoFinal > enAtual) {
        txtEn.style.color = '#e74c3c';
        btnConfirmar.disabled = true;
        btnConfirmar.innerText = "EN INSUFICIENTE";
    } else {
        txtEn.style.color = estagioCenarioAtual === 4 ? '#18ffff' : '#ecf0f1';
        btnConfirmar.disabled = false;
        btnConfirmar.innerText = "CONFIRMAR";
    }
}

const btnCmdBasico = document.getElementById('btn-cmd-basico');
const btnCmdUlt = document.getElementById('btn-cmd-ult');
const btnCmdDescansar = document.getElementById('btn-cmd-descansar');
const btnVoltarComandos = document.getElementById('btn-voltar-comandos');

if (btnCmdBasico) {
    btnCmdBasico.addEventListener('click', () => {
        if (jogoPausado || !turnoDoJogador || faseAtual !== 1) return;
        audioManager.tocarClique();
        modoUltimatoSelecionado = false;
        faseAtual = 3;
        document.getElementById('fase-previsao').classList.add('hidden');
        document.getElementById('fase-configuracao').classList.remove('hidden');
        painelAcoes.classList.remove('hidden');
        gerarInputsPorGuardiao(jogadorAtual.id);
        atualizarMenuComandosPokemon();
    });
}

if (btnCmdUlt) {
    btnCmdUlt.addEventListener('click', () => {
        const ultAtual = parseInt(document.getElementById('foco-jogador').innerText, 10) || 0;
        if (jogoPausado || !turnoDoJogador || faseAtual !== 1 || ultAtual < 3) return;
        audioManager.tocarClique();
        modoUltimatoSelecionado = true;
        faseAtual = 3;
        document.getElementById('fase-previsao').classList.add('hidden');
        document.getElementById('fase-configuracao').classList.remove('hidden');
        painelAcoes.classList.remove('hidden');
        gerarInputsUlt(jogadorAtual.id);
        atualizarMenuComandosPokemon();
    });
}

if (btnVoltarComandos) {
    btnVoltarComandos.addEventListener('click', () => {
        if (jogoPausado) return;
        audioManager.tocarClique();
        faseAtual = 1;
        painelAcoes.classList.add('hidden');
        atualizarMenuComandosPokemon();
    });
}

function acionarDescansoJogador() {
    if (jogoPausado || !turnoDoJogador || faseAtual !== 1) return;
    audioManager.tocarClique();
    faseAtual = 5;
    painelAcoes.classList.add('hidden');
    document.getElementById('fase-previsao').classList.add('hidden');
    atualizarMenuComandosPokemon();

    const pvMax = jogadorAtual.pv;
    const pvAtual = parseInt(document.getElementById('pv-jogador').innerText, 10);
    let cura = (estagioCenarioAtual === 2) ? 6 : 10; // Na Usina (2), correntes parasitas reduzem a cura para 6 PV
    if (pvAtual + cura > pvMax) cura = pvMax - pvAtual;

    document.getElementById('pv-jogador').innerText = pvAtual + cura;
    if (cura > 0) criarTextoFlutuante("+" + cura, true, "cura");
    aplicarEfeitoCuraVisual(true);

    const enAtual = parseInt(document.getElementById('en-jogador').innerText, 10);
    const energiaRecuperada = 4;
    const novoEn = Math.min(10, enAtual + energiaRecuperada);
    document.getElementById('en-jogador').innerText = novoEn;

    document.getElementById('feedback-titulo').innerText = "Descanso Tático";
    document.getElementById('feedback-causa').innerText = "Você focou em recuperar suas forças e estabilizar o circuito!";
    document.getElementById('feedback-dano').innerHTML = `<img src="assets/pv.png" class="icone-hud" alt="PV"> Cura: +${cura}`;
    document.getElementById('feedback-foco').innerHTML = `<img src="assets/en.png" class="icone-hud" alt="EN"> Energia: +${energiaRecuperada}`;

    adicionarLog(`Descanso Tático: +${cura} PV e +${energiaRecuperada} EN recuperados.`, 'jogador');

    painelFeedback.classList.remove('hidden', 'erro', 'painel-flutuante-direito');
    painelFeedback.classList.add('sucesso', 'painel-flutuante-esquerdo');
    atualizarHUD();

    agendarTimerBatalha(() => {
        painelFeedback.classList.add('hidden');
        passarTurno();
    }, 3500);
}

if (btnCmdDescansar) {
    btnCmdDescansar.addEventListener('click', acionarDescansoJogador);
}

// RENDERIZADOR DO SIMULADOR VISUAL DE TELEMETRIA FÍSICA
function atualizarSimuladorTelemetria(pct, nivelTexto, cor, linha1, linha2 = "") {
    let box = document.getElementById('simulador-telemetria');
    if (!box && inputsDinamicos) {
        box = document.createElement('div');
        box.id = 'simulador-telemetria';
        box.className = 'simulador-telemetria-box';
        inputsDinamicos.appendChild(box);
    }
    if (!box) return;

    const pctLimpo = Math.max(8, Math.min(100, Math.round(pct)));
    box.style.borderColor = cor;
    box.innerHTML = `
        <div class="simulador-cabecalho">
            <span class="simulador-tag">TELEMETRIA</span>
            <span class="simulador-badge-nivel" style="border-color:${cor}; color:${cor};">${nivelTexto}</span>
        </div>
        <div class="simulador-barra-container">
            <div class="simulador-barra-fill" style="width:${pctLimpo}%; background-color:${cor};"></div>
        </div>
        <div class="simulador-dados-texto">${linha1}</div>
        ${linha2 ? `<div class="simulador-dados-texto" style="color:${cor};">${linha2}</div>` : ''}
    `;
}

function classificarPotenciaSimulador(pct) {
    if (pct < 38) return { texto: "BAIXA", cor: "#4da6ff" };
    if (pct < 75) return { texto: "MODERADA", cor: "#2ecc71" };
    return { texto: "CRÍTICA", cor: "#f1c40f" };
}

function gerarInputsPorGuardiao(idGuardiao) {
    inputsDinamicos.innerHTML = '';
    inputsDinamicos.classList.remove('hidden');
    const txtPergunta = document.getElementById('texto-pregunta-previsao');
    if (txtPergunta) txtPergunta.innerText = "Configure os parâmetros:";

    if (idGuardiao === 'lorentz') {
        document.getElementById('nome-habilidade').innerText = "Disparo Curvo (Básica)";
        inputsDinamicos.innerHTML = `
            <div class="parametro-fisica"><label>Carga (q)</label><select id="input-carga"><option value="1">Positiva (+)</option><option value="-1">Negativa (-)</option></select></div>
            <div class="parametro-fisica"><label>Vel. (v): <span id="valor-v">3</span></label><input type="range" id="input-v" min="1" max="8" value="3"></div>
        `;
        const atualizarSimLorentz = () => {
            const v = parseInt(document.getElementById('input-v').value, 10) || 1;
            const q = parseInt(document.getElementById('input-carga').value, 10) || 1;
            document.getElementById('valor-v').innerText = v;
            validarEN(v);

            const res = calcularDisparoCurvo(v, q);
            const pct = (res.dano / 25) * 100;
            const niv = classificarPotenciaSimulador(pct);
            const sinalQ = q > 0 ? "Positiva (+)" : "Negativa (-)";
            const sentidoCampo = arenaAtual.sentido === 'entrando' ? '⊗ Entrando' : '⊙ Saindo';
            atualizarSimuladorTelemetria(
                pct,
                niv.texto,
                niv.cor,
                `Raio r = ${res.raio.toFixed(1)} m | Campo: ${sentidoCampo}`,
                `Carga ${sinalQ} | Dano Est.: ${res.dano}`
            );
        };
        document.getElementById('input-v').addEventListener('input', atualizarSimLorentz);
        document.getElementById('input-carga').addEventListener('change', atualizarSimLorentz);
        atualizarSimLorentz();
    }
    else if (idGuardiao === 'faraday') {
        document.getElementById('nome-habilidade').innerText = "Estratégia de Faraday";
        inputsDinamicos.innerHTML = `
            <div class="parametro-fisica" style="margin-bottom: 6px;">
                <label style="color: #f1c40f; font-weight: bold;">Escolha a Ação:</label>
            </div>
            <div style="display: flex; gap: 8px; justify-content: center;">
                <button type="button" class="btn-retro" id="btn-faraday-atacar" style="flex: 1; font-size: 0.6rem; padding: 8px;" onclick="escolherAcaoFaraday('atacar')">ATACAR</button>
                <button type="button" class="btn-retro" id="btn-faraday-defender" style="flex: 1; font-size: 0.6rem; padding: 8px;" onclick="escolherAcaoFaraday('defender')">DEFENDER</button>
            </div>
            <div id="container-params-faraday" style="margin-top: 8px;"></div>
        `;
        escolherAcaoFaraday('atacar');
    }
    else if (idGuardiao === 'ampere') {
        document.getElementById('nome-habilidade').innerText = "Eletroímã (Básica)";
        inputsDinamicos.innerHTML = `
            <div class="parametro-fisica"><label>Espiras (N): <span id="valor-n">2</span></label><input type="range" id="input-n" min="1" max="4" value="2"></div>
            <div class="parametro-fisica"><label>Corrente (i): <span id="valor-i">2</span>A</label><input type="range" id="input-i" min="1" max="4" value="2"></div>
            <div class="parametro-fisica"><label>Núcleo</label><select id="input-nucleo"><option value="1">Ar (0 EN)</option><option value="3">Ferro (+2 EN | +Blindagem)</option></select></div>
        `;
        const atualizarEnergia = () => {
            const n = parseInt(document.getElementById('input-n').value, 10);
            const i = parseInt(document.getElementById('input-i').value, 10);
            const fatorNuc = parseInt(document.getElementById('input-nucleo').value, 10);
            const custoNucleo = fatorNuc === 3 ? 2 : 0;
            document.getElementById('valor-n').innerText = n;
            document.getElementById('valor-i').innerText = i;
            validarEN(n + i + custoNucleo);

            const res = calcularEletroima(n, i, fatorNuc);
            const pct = (res.dano / 26) * 100;
            const niv = classificarPotenciaSimulador(pct);
            const extraEscudo = res.escudo > 0 ? ` | Escudo: ${Math.round(res.escudo * 100)}%` : '';
            atualizarSimuladorTelemetria(
                pct,
                niv.texto,
                niv.cor,
                `Campo Solenoide: B = ${res.campoB} un. (${fatorNuc === 3 ? 'Ferro' : 'Ar'})`,
                `Dano Est.: ${res.dano}${extraEscudo}`
            );
        };
        document.getElementById('input-n').addEventListener('input', atualizarEnergia);
        document.getElementById('input-i').addEventListener('input', atualizarEnergia);
        document.getElementById('input-nucleo').addEventListener('change', atualizarEnergia);
        atualizarEnergia();
    }
    else if (idGuardiao === 'wilhelm') {
        document.getElementById('nome-habilidade').innerText = "Bússola (Básica)";
        inputsDinamicos.innerHTML = `
            <div class="parametro-fisica"><label>Agulhas: <span id="valor-agu">2</span></label><input type="range" id="input-agu" min="1" max="3" value="2"></div>
        `;
        const atualizarSimWilhelm = () => {
            const agu = parseInt(document.getElementById('input-agu').value, 10) || 1;
            document.getElementById('valor-agu').innerText = agu;
            const res = calcularBussolaWilhelm(agu);
            validarEN(res.custo);

            const pct = (res.dano / 25) * 100;
            const niv = classificarPotenciaSimulador(pct);
            atualizarSimuladorTelemetria(
                pct,
                niv.texto,
                niv.cor,
                `Triangulação de Œrsted: ${agu} Agulha(s)`,
                `Dano Est.: ${res.dano} ${agu === 3 ? '| Precisão Crítica!' : ''}`
            );
        };
        document.getElementById('input-agu').addEventListener('input', atualizarSimWilhelm);
        atualizarSimWilhelm();
    }
    else if (idGuardiao === 'ohm') {
        document.getElementById('nome-habilidade').innerText = "Montar Circuito (Básica)";
        inputsDinamicos.innerHTML = `
            <div class="parametro-fisica"><label>Resistência (R) [Fonte V = 12 V]</label>
            <select id="input-r">
                <option value="3">3 Ω (Seguro | 4 EN)</option>
                <option value="2">2 Ω (Alta Potência | 5 EN)</option>
                <option value="6">6 Ω (Estável + Escudo | 3 EN)</option>
                <option value="1.5">1.5 Ω (Arco > 6A | 5 EN)</option>
            </select></div>
        `;
        const atualizarSimOhm = () => {
            const r = parseFloat(document.getElementById('input-r').value) || 3;
            const res = calcularCurtoControlado(r);
            validarEN(res.custo);
            const pct = Math.min(100, (res.dano / 25) * 100);
            const niv = res.queima ? { texto: "SOBRECARGA", cor: "#e74c3c" } : classificarPotenciaSimulador(pct);
            const extraEscudo = res.escudo > 0 ? ` | Escudo: +25%` : '';
            atualizarSimuladorTelemetria(
                pct,
                niv.texto,
                niv.cor,
                `Tensão V = 12 V | R = ${r} Ω (Fusível: máx 6 A)`,
                `Dano Est.: ${res.dano}${extraEscudo}`
            );
        };
        document.getElementById('input-r').addEventListener('change', atualizarSimOhm);
        atualizarSimOhm();
        }
        else if (idGuardiao === 'fernandes') {
        document.getElementById('nome-habilidade').innerText = "Placas Aceleradoras (Básica)";
        // Sorteia a posição do alvo (1 a 4 células, acima ou abaixo do eixo)
        window.alvoFernandesAtual = {
            altura: Math.floor(Math.random() * 4) + 1,
            direcao: Math.random() > 0.5 ? 'cima' : 'baixo'
        };
        const dirTxt = window.alvoFernandesAtual.direcao === 'cima' ? 'ACIMA' : 'ABAIXO';

        inputsDinamicos.innerHTML = `
            <div class="parametro-fisica box-alvo-fernandes">
                <label>Alvo: <strong>${window.alvoFernandesAtual.altura} cél. ${dirTxt}</strong> (Δy = 0,5·V)</label>
            </div>
            <div class="parametro-fisica"><label>Placa Superior</label><select id="input-placa-f"><option value="1">Positiva (+) [E para baixo]</option><option value="-1">Negativa (−) [E para cima]</option></select></div>
            <div class="parametro-fisica"><label>Carga (q)</label><select id="input-carga-f"><option value="1">Positiva (+)</option><option value="-1">Negativa (−)</option></select></div>
            <div class="parametro-fisica"><label>Tensão (V): <span id="valor-v-f">4</span> V</label><input type="range" id="input-v-f" min="1" max="8" value="4"></div>
        `;
        const atualizarSimFernandes = () => {
            const v = parseInt(document.getElementById('input-v-f').value, 10) || 1;
            const placa = parseInt(document.getElementById('input-placa-f').value, 10) || 1;
            const q = parseInt(document.getElementById('input-carga-f').value, 10) || 1;
            document.getElementById('valor-v-f').innerText = v;
            validarEN(v);

            const res = calcularPlacasAceleradoras(v, placa, q, window.alvoFernandesAtual);
            const pct = (res.dano / 26) * 100;
            const niv = res.dano === 0 ? { texto: "FORA DO ALVO", cor: "#e74c3c" } : classificarPotenciaSimulador(pct);
            atualizarSimuladorTelemetria(
                pct,
                niv.texto,
                niv.cor,
                `Campo E = ${v} V/m | Desvio Δy = ${res.desvioCelulas.toFixed(1)} cél.`,
                `Dano Est.: ${res.dano} (${res.statusPrecisao})`
            );
        };
        document.getElementById('input-v-f').addEventListener('input', atualizarSimFernandes);
        document.getElementById('input-placa-f').addEventListener('change', atualizarSimFernandes);
        document.getElementById('input-carga-f').addEventListener('change', atualizarSimFernandes);
        atualizarSimFernandes();
    }
    }

function escolherAcaoFaraday(tipo) {
    audioManager.tocarClique();
    const containerParams = document.getElementById('container-params-faraday');
    const btnAtacar = document.getElementById('btn-faraday-atacar');
    const btnDefender = document.getElementById('btn-faraday-defender');

    if (tipo === 'atacar') {
        faradayModoDefesaAtivo = false;
        if (btnAtacar) btnAtacar.style.borderColor = '#f1c40f';
        if (btnDefender) btnDefender.style.borderColor = '#4da6ff';

        containerParams.innerHTML = `
            <div class="parametro-fisica"><label>Área da Espira (A): <span id="valor-a">3</span></label><input type="range" id="input-a" min="1" max="6" value="3"></div>
            <div class="parametro-fisica"><label>Ângulo (θ): <span id="valor-angulo">0</span>°</label><input type="range" id="input-angulo" min="0" max="75" step="15" value="0"></div>
        `;
        const atualizarSimFaradayAtk = () => {
            const a = parseInt(document.getElementById('input-a').value, 10) || 3;
            const ang = parseInt(document.getElementById('input-angulo').value, 10) || 0;
            document.getElementById('valor-a').innerText = a;
            document.getElementById('valor-angulo').innerText = ang;

            const res = calcularInducaoFaraday(a, ang);
            validarEN(res.custo);

            const pct = (res.dano / 25) * 100;
            const niv = classificarPotenciaSimulador(pct);
            const txtEscudo = res.escudo > 0 ? ` | Escudo: +${Math.round(res.escudo * 100)}%` : ' | Ataque Puro';
            atualizarSimuladorTelemetria(
                pct,
                niv.texto,
                niv.cor,
                `Fluxo Φ = B·A·cos(${ang}°): ${res.fluxoPct}%`,
                `Dano Est.: ${res.dano}${txtEscudo}`
            );
        };
        document.getElementById('input-a').addEventListener('input', atualizarSimFaradayAtk);
        document.getElementById('input-angulo').addEventListener('input', atualizarSimFaradayAtk);
        atualizarSimFaradayAtk();
    } else {
        faradayModoDefesaAtivo = true;
        if (btnAtacar) btnAtacar.style.borderColor = '#4da6ff';
        if (btnDefender) btnDefender.style.borderColor = '#f1c40f';

        containerParams.innerHTML = `
            <div class="parametro-fisica" style="padding: 8px;">
                <p style="font-size: 1.15rem; color: #2ecc71;">Barreira de Lenz Máxima</p>
                <p style="font-size: 1.05rem; color: #aaa;">Bloqueia 55% do dano inimigo e induz +1 de Foco (ULT).</p>
            </div>
        `;
        validarEN(3);
        atualizarSimuladorTelemetria(
            85,
            "BARREIRA",
            "#2ecc71",
            "Lei de Lenz: Corrente Oposta Máxima",
            "Mitigação: 55% + Ganha +1 Carga de ULT"
        );
    }
}

function gerarInputsUlt(idGuardiao) {
    inputsDinamicos.innerHTML = '';
    inputsDinamicos.classList.remove('hidden');
    const txtPergunta = document.getElementById('texto-pregunta-previsao');
    if (txtPergunta) txtPergunta.innerText = "Configure os parâmetros da ULT:";

    if (idGuardiao === 'faraday') {
        document.getElementById('nome-habilidade').innerText = "ULT: Gerador Manual";
        inputsDinamicos.innerHTML = `
            <div class="parametro-fisica"><label>Vel. Giro (ω): <span id="valor-omega">4</span></label><input type="range" id="input-omega" min="1" max="5" value="4"></div>
            <div class="parametro-fisica"><label>Área (A): <span id="valor-a-ult">4</span></label><input type="range" id="input-a-ult" min="1" max="5" value="4"></div>
        `;
        const atualizaFaradayUlt = () => {
            const omega = parseInt(document.getElementById('input-omega').value, 10);
            const a = parseInt(document.getElementById('input-a-ult').value, 10);
            document.getElementById('valor-omega').innerText = omega;
            document.getElementById('valor-a-ult').innerText = a;
            validarEN(Math.max(3, Math.round((omega + a) / 1.6)));

            const res = calcularGeradorManual(omega, a);
            const pct = (res.dano / 36) * 100;
            atualizarSimuladorTelemetria(
                pct,
                "ULTIMATO",
                "#ff00ff",
                `Giro ω = ${omega} rad/s | Área A = ${a}`,
                `Dano Induzido: ${res.dano} + Escudo de 30%`
            );
        };
        document.getElementById('input-omega').addEventListener('input', atualizaFaradayUlt);
        document.getElementById('input-a-ult').addEventListener('input', atualizaFaradayUlt);
        atualizaFaradayUlt();
    }
    else if (idGuardiao === 'lorentz') {
        document.getElementById('nome-habilidade').innerText = "ULT: Trilho de Força";
        inputsDinamicos.innerHTML = `
            <div class="parametro-fisica"><label>Corrente (i): <span id="valor-i-trilho">5</span>A</label><input type="range" id="input-i-trilho" min="2" max="6" value="5"></div>
            <div class="parametro-fisica"><label>Ângulo (θ): <span id="valor-ang-trilho">90</span>°</label><input type="range" id="input-ang-trilho" min="15" max="90" step="15" value="90"></div>
        `;
        const atualizaLorentzUlt = () => {
            const i = parseInt(document.getElementById('input-i-trilho').value, 10);
            const ang = parseInt(document.getElementById('input-ang-trilho').value, 10);
            document.getElementById('valor-i-trilho').innerText = i;
            document.getElementById('valor-ang-trilho').innerText = ang;
            validarEN(i);

            const res = calcularTrilhoForca(i, ang);
            const pct = (res.dano / 36) * 100;
            atualizarSimuladorTelemetria(
                pct,
                "ULTIMATO",
                "#ff00ff",
                `Força Magnética: F = ${res.forca.toFixed(1)} N`,
                `Dano Balístico Estimado: ${res.dano}`
            );
        };
        document.getElementById('input-i-trilho').addEventListener('input', atualizaLorentzUlt);
        document.getElementById('input-ang-trilho').addEventListener('input', atualizaLorentzUlt);
        atualizaLorentzUlt();
    }
    else if (idGuardiao === 'ampere') {
        document.getElementById('nome-habilidade').innerText = "ULT: Inversão de Polaridade";
        inputsDinamicos.innerHTML = `
            <div class="parametro-fisica"><label>Espiras (N): <span id="valor-n-inv">3</span></label><input type="range" id="input-n-inv" min="1" max="4" value="3"></div>
            <div class="parametro-fisica"><label>Corrente (i): <span id="valor-i-inv">3</span>A</label><input type="range" id="input-i-inv" min="1" max="4" value="3"></div>
        `;
        const atualizaInv = () => {
            const n = parseInt(document.getElementById('input-n-inv').value, 10);
            const i = parseInt(document.getElementById('input-i-inv').value, 10);
            document.getElementById('valor-n-inv').innerText = n;
            document.getElementById('valor-i-inv').innerText = i;
            validarEN(Math.max(4, n + i - 1));

            const danoUlt = Math.min(36, (n + i) * 4 + arenaAtual.campoB);
            const pct = (danoUlt / 36) * 100;
            atualizarSimuladorTelemetria(
                pct,
                "ULTIMATO",
                "#ff00ff",
                `Colapso de Polaridade (N=${n}, i=${i}A)`,
                `Dano Magnético: ${danoUlt} + Escudo de 30%`
            );
        };
        document.getElementById('input-n-inv').addEventListener('input', atualizaInv);
        document.getElementById('input-i-inv').addEventListener('input', atualizaInv);
        atualizaInv();
    }
    else if (idGuardiao === 'wilhelm') {
        document.getElementById('nome-habilidade').innerText = "ULT: Polos Opostos";
        inputsDinamicos.innerHTML = `
            <div class="parametro-fisica"><label>Polo da Peça</label><select id="input-polo-ult"><option value="N">Norte (Repulsão Explosiva)</option><option value="S">Sul (Atração + Dreno EN)</option></select></div>
            <div class="parametro-fisica"><label>Distância (d): <span id="valor-d-ult">1</span>m</label><input type="range" id="input-d-ult" min="1" max="3" value="1"></div>
        `;
        const atualizaWilhelmUlt = () => {
            const d = parseInt(document.getElementById('input-d-ult').value, 10);
            const polo = document.getElementById('input-polo-ult').value;
            document.getElementById('valor-d-ult').innerText = d;
            const res = calcularPolosOpostosUlt(polo, d);
            validarEN(res.custo);

            const pct = (res.dano / 36) * 100;
            atualizarSimuladorTelemetria(
                pct,
                "ULTIMATO",
                "#ff00ff",
                `Força Dipolar F ∝ 1/d² (d = ${d}m)`,
                `Dano: ${res.dano} ${res.drenoEn > 0 ? `| Drena +${res.drenoEn} EN` : '| Impacto Máximo'}`
            );
        };
        document.getElementById('input-d-ult').addEventListener('input', atualizaWilhelmUlt);
        document.getElementById('input-polo-ult').addEventListener('change', atualizaWilhelmUlt);
        atualizaWilhelmUlt();
    }
    else if (idGuardiao === 'ohm') {
        document.getElementById('nome-habilidade').innerText = "ULT: Curto Controlado";
        inputsDinamicos.innerHTML = `
            <div class="parametro-fisica"><label>Resistência (R)</label>
            <select id="input-r-curto">
                <option value="1">1 Ω (Curto Total | 6 EN)</option>
                <option value="2">2 Ω (Descarga Alta | 5 EN)</option>
                <option value="4">4 Ω (Descarga + Escudo | 4 EN)</option>
                <option value="6">6 Ω (Descarga + Cura | 3 EN)</option>
            </select></div>
        `;
        const atualizaOhmUlt = () => {
            const r = parseInt(document.getElementById('input-r-curto').value, 10);
            const res = calcularUltOhm(r);
            validarEN(res.custo);
            const pct = (res.dano / 38) * 100;
            atualizarSimuladorTelemetria(
                pct,
                "SOBRECARGA",
                "#ff00ff",
                `Corrente de Descarga: i = ${res.corrente.toFixed(1)} A`,
                `Dano: ${res.dano} ${res.extraTxt}`
            );
        };
        document.getElementById('input-r-curto').addEventListener('change', atualizaOhmUlt);
        atualizaOhmUlt();
        }

        else if (idGuardiao === 'fernandes') {
        document.getElementById('nome-habilidade').innerText = "ULT: Descarga de Capacitor";
        inputsDinamicos.innerHTML = `
            <div class="parametro-fisica"><label>Área (A): <span id="valor-a-cap">3</span></label><input type="range" id="input-a-cap" min="1" max="3" value="3"></div>
            <div class="parametro-fisica"><label>Distância (d): <span id="valor-d-cap">1</span></label><input type="range" id="input-d-cap" min="1" max="3" value="1"></div>
            <div class="parametro-fisica"><label>Tensão (V): <span id="valor-v-cap">5</span> V</label><input type="range" id="input-v-cap" min="1" max="6" value="5"></div>
            <div class="parametro-fisica"><label>Meio</label><select id="input-diel-cap"><option value="1">Ar (κ = 1 | 0 EN)</option><option value="2">Dielétrico (κ = 2 | +2 EN)</option></select></div>
        `;
        const atualizarCapUlt = () => {
            const A = parseInt(document.getElementById('input-a-cap').value, 10) || 1;
            const d = parseInt(document.getElementById('input-d-cap').value, 10) || 1;
            const V = parseInt(document.getElementById('input-v-cap').value, 10) || 1;
            const k = parseInt(document.getElementById('input-diel-cap').value, 10) || 1;
            document.getElementById('valor-a-cap').innerText = A;
            document.getElementById('valor-d-cap').innerText = d;
            document.getElementById('valor-v-cap').innerText = V;

            const res = calcularDescargaCapacitor(A, d, V, k);
            validarEN(res.custo);
            const pct = (res.dano / 38) * 100;
            atualizarSimuladorTelemetria(
                pct,
                "CAPACITOR",
                "#ff00ff",
                `C = ${res.capacitancia.toFixed(1)} F | Energia U = ${res.energiaU.toFixed(1)} J`,
                `Surto Elétrico Estimado: ${res.dano} Dano`
            );
        };
        ['input-a-cap', 'input-d-cap', 'input-v-cap'].forEach(id => document.getElementById(id).addEventListener('input', atualizarCapUlt));
        document.getElementById('input-diel-cap').addEventListener('change', atualizarCapUlt);
        atualizarCapUlt();
    }
    }

// SISTEMA DE PERGUNTAS DE PREVISÃO DINÂMICAS

let perguntaDinamicaAtual = null;

function embaralharOpcoesPrevisao(lista) {
    return Math.random() > 0.5 ? [lista[0], lista[1]] : [lista[1], lista[0]];
}

function gerarPerguntaDinamica(idGuardiao) {
    if (idGuardiao === 'lorentz') {
        const v = parseInt(document.getElementById('input-v')?.value || "3", 10);
        const q = parseInt(document.getElementById('input-carga')?.value || "1", 10);
        const res = calcularDisparoCurvo(v, q);
        const txtCarga = q > 0 ? "Positiva (+)" : "Negativa (-)";
        const txtSentido = arenaAtual.sentido === 'entrando' ? "entrando (⊗)" : "saindo (⊙)";

        const variacoes = [
            {
                pergunta: `Com carga ${txtCarga} e campo B ${txtSentido}, a partícula desvia para:`,
                opcoes: embaralharOpcoesPrevisao([
                    { texto: "Cima", valor: "cima" },
                    { texto: "Baixo", valor: "baixo" }
                ]),
                correta: res.desvio,
                dano: res.dano,
                escudo: 0,
                desvioCanvas: res.desvio,
                msgAcerto: `Acertou! Pela Regra da Mão Direita, o disparo curvo (r=${res.raio.toFixed(1)}m) desviou para ${res.desvio}!`,
                msgErro: `Errou! Com carga ${txtCarga} e campo ${txtSentido}, a partícula desviou para ${res.desvio}.`,
                dicaErro: arenaAtual.sentido === 'entrando'
                    ? "Pela Regra da Mão Direita (F = q·v × B), com o campo B ENTRANDO na tela (⊗): carga positiva (+) desvia para CIMA e negativa (-) para BAIXO!"
                    : "Atenção ao cenário! Neste setor o campo B está SAINDO da tela (⊙): carga positiva (+) desvia para BAIXO e negativa (-) desvia para CIMA!"
            },
            {
                pergunta: `Você ajustou v = ${v} (raio r = ${res.raio.toFixed(1)}m). Se a velocidade DOBRAR neste campo, o raio r:`,
                opcoes: embaralharOpcoesPrevisao([
                    { texto: "Dobra (curva mais aberta)", valor: "dobra" },
                    { texto: "Cai pela metade", valor: "metade" }
                ]),
                correta: "dobra",
                dano: res.dano,
                escudo: 0,
                desvioCanvas: res.desvio,
                msgAcerto: `Acertou! Como r = m·v / (|q|·B), dobrar a velocidade dobra o raio da trajetória!`,
                msgErro: `Errou! O raio é diretamente proporcional à velocidade (r = m·v / |q|·B).`,
                dicaErro: "Na equação do Ciclotron (r = m·v / |q|·B), o raio r é diretamente proporcional à velocidade v. Quanto mais rápida a partícula, maior o raio da curva!"
            },
            {
                pergunta: `Mantendo v = ${v}, se a intensidade do campo magnético (B = ${arenaAtual.campoB} T) AUMENTAR, o raio r:`,
                opcoes: embaralharOpcoesPrevisao([
                    { texto: "Diminui (curva fechada)", valor: "diminui" },
                    { texto: "Aumenta (curva aberta)", valor: "aumenta" }
                ]),
                correta: "diminui",
                dano: res.dano,
                escudo: 0,
                desvioCanvas: res.desvio,
                msgAcerto: `Acertou! Um campo magnético B mais intenso curva a partícula com mais força, reduzindo o raio r!`,
                msgErro: `Errou! O raio r é inversamente proporcional ao campo magnético B (r = m·v / |q|·B).`,
                dicaErro: "O campo magnético B fica no denominador da fórmula (r = m·v / |q|·B). Portanto, quanto maior o campo B, mais fechada é a curva (menor o raio r)!"
            },
            {
                pergunta: `A força magnética atua sempre perpendicularmente à velocidade (v = ${v}). O módulo da velocidade:`,
                opcoes: embaralharOpcoesPrevisao([
                    { texto: "Permanece constante", valor: "constante" },
                    { texto: "Aumenta continuamente", valor: "aumenta" }
                ]),
                correta: "constante",
                dano: res.dano,
                escudo: 0,
                desvioCanvas: res.desvio,
                msgAcerto: `Acertou! A força magnética muda apenas a direção do vetor velocidade, mantendo seu módulo constante!`,
                msgErro: `Errou! Como F é perpendicular a v, a força magnética não realiza trabalho e não altera a rapidez.`,
                dicaErro: "A Força de Lorentz é sempre perpendicular ao deslocamento da carga. Por isso, ela curva a trajetória (força centrípeta), mas mantém o módulo da velocidade constante!"
            }
        ];
        return variacoes[Math.floor(Math.random() * variacoes.length)];
    }

    if (idGuardiao === 'faraday') {
        const a = parseInt(document.getElementById('input-a')?.value || "3", 10);
        const ang = parseInt(document.getElementById('input-angulo')?.value || "0", 10);
        const res = calcularInducaoFaraday(a, ang);

        const variacoes = [
            {
                pergunta: `Com a espira em θ = ${ang}° (fluxo de ${res.fluxoPct}%), se inclinarmos até 90°, o fluxo magnético (Φ):`,
                opcoes: embaralharOpcoesPrevisao([
                    { texto: "Diminui até zero", valor: "diminui" },
                    { texto: "Aumenta ao máximo", valor: "aumenta" }
                ]),
                correta: "diminui",
                dano: res.dano,
                escudo: res.escudo,
                msgAcerto: `Acertou! O fluxo (${res.fluxoPct}%) induziu ${res.dano} de dano${res.escudo > 0 ? ` e +${Math.round(res.escudo * 100)}% de Escudo!` : '!'}`,
                msgErro: `Errou! Em θ = 90°, cos(90°) = 0, logo as linhas não atravessam a espira e o fluxo cai a zero.`,
                dicaErro: "Pela fórmula Φ = B · A · cos(θ), o fluxo magnético é máximo em θ = 0° (cos 0° = 1) e diminui até zero quando a espira chega a 90° (cos 90° = 0)!"
            },
            {
                pergunta: `Você calibrou Área A = ${a}. Se aumentarmos a área da espira sob o mesmo campo B, o fluxo Φ:`,
                opcoes: embaralharOpcoesPrevisao([
                    { texto: "Aumenta proporcionalmente", valor: "aumenta" },
                    { texto: "Diminui pela metade", valor: "diminui" }
                ]),
                correta: "aumenta",
                dano: res.dano,
                escudo: res.escudo,
                msgAcerto: `Acertou! Maior área A capta mais linhas de campo magnético, induzindo ${res.dano} de dano!`,
                msgErro: `Errou! O fluxo magnético Φ = B·A·cos(θ) é diretamente proporcional à área A da espira.`,
                dicaErro: "O fluxo magnético mede quantas linhas de campo atravessam a área da espira (Φ = B·A·cos θ). Quanto maior a Área A, maior o fluxo captado!"
            },
            {
                pergunta: `Pela Lei de Lenz, a corrente elétrica induzida na espira de Faraday cria um campo magnético que:`,
                opcoes: embaralharOpcoesPrevisao([
                    { texto: "Se opõe à variação do fluxo", valor: "opoe" },
                    { texto: "Sempre anula a gravidade", valor: "gravidade" }
                ]),
                correta: "opoe",
                dano: res.dano,
                escudo: res.escudo,
                msgAcerto: `Acertou! A oposição da Lei de Lenz canalizou ${res.dano} de dano${res.escudo > 0 ? ` e +${Math.round(res.escudo * 100)}% de Escudo!` : '!'}`,
                msgErro: `Errou! O sinal negativo na Lei de Faraday-Lenz (ε = -ΔΦ/Δt) indica oposição à variação do fluxo.`,
                dicaErro: "A Lei de Lenz afirma que a corrente induzida sempre gera um campo magnético que se opõe à variação do fluxo que a produziu (conservação da energia)!"
            },
            {
                pergunta: `Para que a espira (A = ${a}) capte 100% do fluxo magnético possível na arena, o ângulo θ deve ser:`,
                opcoes: embaralharOpcoesPrevisao([
                    { texto: "0° (cos 0° = 1)", valor: "zero" },
                    { texto: "90° (cos 90° = 0)", valor: "noventa" }
                ]),
                correta: "zero",
                dano: res.dano,
                escudo: res.escudo,
                msgAcerto: `Acertou! Em θ = 0° o vetor normal é paralelo ao campo B, maximizando o fluxo magnético!`,
                msgErro: `Errou! O cosseno é máximo em 0° (cos 0° = 1) e nulo em 90° (cos 90° = 0).`,
                dicaErro: "Como Φ = B·A·cos(θ), o fluxo atinge 100% quando θ = 0° (pois cos 0° = 1). Inclinar a espira reduz o cosseno mas converte parte da energia em escudo!"
            }
        ];
        return variacoes[Math.floor(Math.random() * variacoes.length)];
    }

    if (idGuardiao === 'ampere') {
        const n = parseInt(document.getElementById('input-n')?.value || "2", 10);
        const i = parseInt(document.getElementById('input-i')?.value || "2", 10);
        const nucleo = parseInt(document.getElementById('input-nucleo')?.value || "1", 10);
        const res = calcularEletroima(n, i, nucleo);

        const variacoes = [
            {
                pergunta: `Com N = ${n} espiras e i = ${i} A (B = ${res.campoB} un.), se dobrarmos a corrente (i), o campo B:`,
                opcoes: embaralharOpcoesPrevisao([
                    { texto: "Dobra de intensidade", valor: "dobra" },
                    { texto: "Não muda", valor: "igual" }
                ]),
                correta: "dobra",
                dano: res.dano,
                escudo: res.escudo,
                msgAcerto: `Acertou! O Solenoide de Ampère (B=${res.campoB}) causou ${res.dano} de dano${res.escudo > 0 ? ' + 20% Blindagem!' : '!'}`,
                msgErro: `Errou! Pela Lei de Ampère (B = μ·n·i), o campo B é diretamente proporcional à corrente i.`,
                dicaErro: "No interior de um solenoide (B = μ·N·i / L), o campo magnético B é diretamente proporcional à corrente i. Se a corrente dobra, o campo também dobra!"
            },
            {
                pergunta: `Você configurou núcleo de ${nucleo === 3 ? 'Ferro' : 'Ar'}. Inserir Ferro no interior do solenoide faz o campo B:`,
                opcoes: embaralharOpcoesPrevisao([
                    { texto: "Multiplicar intensamente", valor: "multiplica" },
                    { texto: "Cair para zero", valor: "zero" }
                ]),
                correta: "multiplica",
                dano: res.dano,
                escudo: res.escudo,
                msgAcerto: `Acertou! A alta permeabilidade magnética do ferro amplificou o Eletroímã de Ampère!`,
                msgErro: `Errou! O ferro é ferromagnético e alinha seus domínios, multiplicando a intensidade do campo B.`,
                dicaErro: "Materiais ferromagnéticos (como o ferro) possuem alta permeabilidade magnética (μ), alinhando seus domínios magnéticos e multiplicando a força do eletroímã!"
            },
            {
                pergunta: `Seu eletroímã possui N = ${n} espiras. Se reduzirmos o número de espiras pela metade, o campo B:`,
                opcoes: embaralharOpcoesPrevisao([
                    { texto: "Cai pela metade", valor: "metade" },
                    { texto: "Quadruplica", valor: "quadruplica" }
                ]),
                correta: "metade",
                dano: res.dano,
                escudo: res.escudo,
                msgAcerto: `Acertou! Cada espira contribui somando linhas de campo; metade das espiras gera metade do campo B!`,
                msgErro: `Errou! O campo magnético do solenoide é diretamente proporcional ao número N de espiras.`,
                dicaErro: "Pela Lei de Ampère aplicada ao solenoide, cada espira soma seu campo magnético ao conjunto. Reduzir N pela metade reduz o campo B pela metade!"
            },
            {
                pergunta: `Se Ampère inverter o sentido da corrente elétrica (i = ${i} A) nas espiras, os polos Norte e Sul:`,
                opcoes: embaralharOpcoesPrevisao([
                    { texto: "Se invertem imediatamente", valor: "invertem" },
                    { texto: "Continuam na mesma posição", valor: "iguais" }
                ]),
                correta: "invertem",
                dano: res.dano,
                escudo: res.escudo,
                msgAcerto: `Acertou! A polaridade do eletroímã depende do sentido da corrente pela Regra da Mão Direita!`,
                msgErro: `Errou! Inverter o sentido da corrente no solenoide inverte o sentido do vetor campo magnético B.`,
                dicaErro: "Pela Regra da Mão Direita de Ampère, os dedos acompanham a corrente nas espiras e o polegar aponta o Polo Norte. Inverter a corrente inverte os polos!"
            }
        ];
        return variacoes[Math.floor(Math.random() * variacoes.length)];
    }

    if (idGuardiao === 'wilhelm') {
        const agu = parseInt(document.getElementById('input-agu')?.value || "2", 10);
        const res = calcularBussolaWilhelm(agu);

        const variacoes = [
            {
                pergunta: `Com ${agu} agulha(s) de Weber: ao AUMENTAR a distância (r) até o fio condutor, o campo magnético (B):`,
                opcoes: embaralharOpcoesPrevisao([
                    { texto: "Diminui (B ∝ 1/r)", valor: "diminui" },
                    { texto: "Aumenta (B ∝ r)", valor: "aumenta" }
                ]),
                correta: "diminui",
                dano: res.dano,
                escudo: 0,
                msgAcerto: `Acertou! Wilhelm triangulou o decaimento B ∝ 1/r com ${agu} agulha(s), causando ${res.dano} de dano!`,
                msgErro: `Errou! Pela Lei de Biot-Savart (B = μ₀·i / 2πr), o campo diminui conforme nos afastamos do fio.`,
                dicaErro: "Pela Lei de Biot-Savart (B = μ₀·i / 2π·r), a intensidade do campo magnético B é inversamente proporcional à distância r. Mais longe do fio, menor é o campo!"
            },
            {
                pergunta: `Ao redor de um fio retilíneo com corrente, as linhas de campo que orientam as ${agu} agulha(s) têm formato:`,
                opcoes: embaralharOpcoesPrevisao([
                    { texto: "Circular concêntrico ao fio", valor: "circular" },
                    { texto: "Retilíneo paralelo ao fio", valor: "paralelo" }
                ]),
                correta: "circular",
                dano: res.dano,
                escudo: 0,
                msgAcerto: `Acertou! As bússolas de Wilhelm alinham-se tangencialmente às linhas circulares ao redor do condutor!`,
                msgErro: `Errou! O experimento de Œrsted e Weber mostra que o campo forma círculos concêntricos ao redor do fio.`,
                dicaErro: "Uma corrente elétrica em um fio retilíneo cria linhas de indução magnética circulares e concêntricas ao redor do fio. As agulhas apontam tangentes a esses círculos!"
            },
            {
                pergunta: `Se o Polo Norte do magnetômetro de Wilhelm apontar para o Polo SUL do alvo, a interação será de:`,
                opcoes: embaralharOpcoesPrevisao([
                    { texto: "Atração magnética", valor: "atracao" },
                    { texto: "Repulsão magnética", valor: "repulsao" }
                ]),
                correta: "atracao",
                dano: res.dano,
                escudo: 0,
                msgAcerto: `Acertou! Polos opostos (Norte e Sul) se atraem, guiando o disparo de ${res.dano} de dano!`,
                msgErro: `Errou! No magnetismo, polos de mesmo nome se repelem e polos opostos (Norte e Sul) se atraem.`,
                dicaErro: "Princípio fundamental dos dipolos magnéticos: polos iguais (Norte-Norte ou Sul-Sul) se repelem, enquanto polos opostos (Norte-Sul) se atraem!"
            },
            {
                pergunta: `Se a corrente elétrica no fio oculto TRIPLICAR a uma mesma distância r, a intensidade do campo B nas agulhas:`,
                opcoes: embaralharOpcoesPrevisao([
                    { texto: "Triplica de intensidade", valor: "triplica" },
                    { texto: "Cai para um terço", valor: "terco" }
                ]),
                correta: "triplica",
                dano: res.dano,
                escudo: 0,
                msgAcerto: `Acertou! Como B = μ₀·i / (2πr), triplicar a corrente triplica o campo magnético detectado!`,
                msgErro: `Errou! A uma distância r fixa, o campo B gerado por um fio é diretamente proporcional à corrente i.`,
                dicaErro: "Na equação do fio condutor (B = μ₀·i / 2π·r), a corrente i está no numerador. Se a corrente triplica, o campo magnético B também fica 3 vezes mais forte!"
            }
        ];
        return variacoes[Math.floor(Math.random() * variacoes.length)];
    }

    if (idGuardiao === 'fernandes') {
        const v = parseInt(document.getElementById('input-v-f')?.value || "4", 10);
        const placa = parseInt(document.getElementById('input-placa-f')?.value || "1", 10);
        const q = parseInt(document.getElementById('input-carga-f')?.value || "1", 10);
        const alvo = window.alvoFernandesAtual || { altura: 2, direcao: 'baixo' };
        const res = calcularPlacasAceleradoras(v, placa, q, alvo);
        const txtPlaca = placa > 0 ? "Positiva (+)" : "Negativa (−)";
        const txtQ = q > 0 ? "Positiva (+)" : "Negativa (−)";

        const variacoes = [
            {
                pergunta: `Com placa superior ${txtPlaca} e carga ${txtQ}, a partícula desvia para a placa de:`,
                opcoes: embaralharOpcoesPrevisao([
                    { texto: "Cima", valor: "cima" },
                    { texto: "Baixo", valor: "baixo" }
                ]),
                correta: res.desvioDir,
                dano: res.dano,
                escudo: 0,
                desvioCanvas: res.desvioDir,
                msgAcerto: `Acertou! A trajetória parabólica (Δy=${res.desvioCelulas.toFixed(1)}) desviou para ${res.desvioDir} (${res.statusPrecisao})!`,
                msgErro: `Errou! Com placa superior ${txtPlaca} e carga ${txtQ}, a força elétrica F = q·E empurrou a partícula para ${res.desvioDir}.`,
                dicaErro: "O campo elétrico E sempre sai da placa positiva (+) para a negativa (−). Carga positiva (+) segue o sentido de E; carga negativa (−) vai no sentido contrário!"
            },
            {
                pergunta: `Você ajustou V = ${v} V (desvio Δy = ${res.desvioCelulas.toFixed(1)}). Se dobrarmos a tensão V, o desvio vertical:`,
                opcoes: embaralharOpcoesPrevisao([
                    { texto: "Dobra (proporcional a V)", valor: "dobra" },
                    { texto: "Quadruplica", valor: "quadruplica" }
                ]),
                correta: "dobra",
                dano: res.dano,
                escudo: 0,
                desvioCanvas: res.desvioDir,
                msgAcerto: `Acertou! Como E = V/d e o tempo de travessia é fixo, o desvio Δy = 0,5·V dobra ao dobrar V!`,
                msgErro: `Errou! O campo elétrico e a aceleração vertical são diretamente proporcionais à tensão V.`,
                dicaErro: "Entre placas paralelas, E = V/d e F = q·E. Dobrando a tensão V, a aceleração vertical dobra e o desvio Δy também DOBRA!"
            },
            {
                pergunta: `Diferente da Força de Lorentz (magnética), o campo elétrico uniforme entre as placas faz a partícula:`,
                opcoes: embaralharOpcoesPrevisao([
                    { texto: "Acelerar em trajetória parabólica", valor: "parabola" },
                    { texto: "Apenas curvar em círculo", valor: "circulo" }
                ]),
                correta: "parabola",
                dano: res.dano,
                escudo: 0,
                desvioCanvas: res.desvioDir,
                msgAcerto: `Acertou! O campo elétrico realiza trabalho, acelera a partícula na vertical e desenha uma parábola!`,
                msgErro: `Errou! A força magnética faz círculo sem mudar o módulo de v; a força elétrica acelera a carga em parábola.`,
                dicaErro: "Contraste essencial: o campo magnético apenas curva a partícula em círculo; já o campo elétrico uniforme acelera a carga constantemente na vertical, formando uma PARÁBOLA!"
            },
            {
                pergunta: `Se a partícula atravessar uma Gaiola de Faraday (blindagem eletrostática), o campo elétrico interno:`,
                opcoes: embaralharOpcoesPrevisao([
                    { texto: "É nulo e ela segue reta", valor: "nulo" },
                    { texto: "Dobra de intensidade", valor: "dobra" }
                ]),
                correta: "nulo",
                dano: res.dano,
                escudo: 0,
                desvioCanvas: res.desvioDir,
                msgAcerto: `Acertou! Em blindagem eletrostática (Gaiola de Faraday), E = 0 no interior e não há deflexão!`,
                msgErro: `Errou! No interior de um condutor em equilíbrio eletrostático (Gaiola de Faraday), o campo elétrico é nulo.`,
                dicaErro: "Na Gaiola de Faraday (Zona de Blindagem metálica), as cargas ficam na superfície externa e o campo elétrico interno é NULO, fazendo a partícula seguir em linha reta!"
            }
        ];
        return variacoes[Math.floor(Math.random() * variacoes.length)];
    }
    
    // OHM
    const r = parseFloat(document.getElementById('input-r')?.value || "3");
    const res = calcularCurtoControlado(r);
    const queimaria = res.queima ? 'sim' : 'nao';
    const iCorreta = res.corrente.toFixed(1).replace('.0', '');
    const iIncorreta = (r === 2) ? "3" : "6";

    const variacoesOhm = [
        {
            pergunta: `Com tensão V = 12 V e R = ${r} Ω, a corrente ultrapassará o limite de 6 A do fusível?`,
            opcoes: embaralharOpcoesPrevisao([
                { texto: "Sim (Passa de 6 A)", valor: "sim" },
                { texto: "Não (Até 6 A)", valor: "nao" }
            ]),
            correta: queimaria,
            dano: res.dano,
            escudo: res.escudo,
            msgAcerto: `Acertou! Com i = ${res.corrente.toFixed(1)} A, Ohm liberou ${res.dano} de dano${res.escudo > 0 ? ' + 25% Escudo!' : '!'}`,
            msgErro: `Errou! Pela Lei de Ohm (i = 12 / ${r}), a corrente gerada é de ${res.corrente.toFixed(1)} A.`,
            dicaErro: "Pela 1ª Lei de Ohm (i = V / R), divida a tensão (12 V) pela resistência R escolhida. Se o resultado for maior que 6 A (como em R = 1.5 Ω → 8 A), o fusível entra em sobrecarga!"
        },
        {
            pergunta: `Pela 1ª Lei de Ohm (i = V / R), qual é a corrente exata para V = 12 V e R = ${r} Ω?`,
            opcoes: embaralharOpcoesPrevisao([
                { texto: `i = ${iCorreta} A`, valor: "correta" },
                { texto: `i = ${iIncorreta} A`, valor: "errada" }
            ]),
            correta: "correta",
            dano: res.dano,
            escudo: res.escudo,
            msgAcerto: `Cálculo exato! i = 12 V / ${r} Ω = ${iCorreta} A, disparando ${res.dano} de dano!`,
            msgErro: `Errou! Dividindo V = 12 V por R = ${r} Ω, a corrente correta é ${iCorreta} A.`,
            dicaErro: `Para achar a corrente elétrica, basta dividir a tensão pela resistência: i = V / R = 12 / ${r} = ${iCorreta} A!`
        },
        {
            pergunta: `Mantendo a fonte em V = 12 V, se reduzirmos a resistência R (hoje ${r} Ω), a potência elétrica (P = V·i):`,
            opcoes: embaralharOpcoesPrevisao([
                { texto: "Aumenta (maior corrente)", valor: "aumenta" },
                { texto: "Diminui (menor corrente)", valor: "diminui" }
            ]),
            correta: "aumenta",
            dano: res.dano,
            escudo: res.escudo,
            msgAcerto: `Acertou! Menor resistência sob tensão constante eleva a corrente e a potência (P = V²/R)!`,
            msgErro: `Errou! Como P = V² / R, diminuir a resistência R aumenta a corrente e a potência dissipada.`,
            dicaErro: "Em um circuito com tensão V constante (12 V), diminuir a resistência R faz passar mais corrente (i = V/R), aumentando a potência elétrica (P = V·i)!"
        },
        {
            pergunta: `Se associarmos outro resistor em SÉRIE ao seu resistor de ${r} Ω, a resistência total e a corrente vão:`,
            opcoes: embaralharOpcoesPrevisao([
                { texto: "R aumenta e corrente cai", valor: "serie" },
                { texto: "R diminui e corrente sobe", valor: "paralelo" }
            ]),
            correta: "serie",
            dano: res.dano,
            escudo: res.escudo,
            msgAcerto: `Acertou! Em série as resistências se somam (R_eq = R1 + R2), reduzindo a corrente total!`,
            msgErro: `Errou! Na associação em série, a resistência equivalente aumenta e a corrente diminui.`,
            dicaErro: "Na associação em SÉRIE, as resistências se somam (R_eq = R₁ + R₂), dificultando a passagem da corrente elétrica!"
        }
    ];
    return variacoesOhm[Math.floor(Math.random() * variacoesOhm.length)];
}

// PERGUNTAS DINÂMICAS DOS ULTIMATOS (3 POR GUARDIÃO)

let perguntaDinamicaUltAtual = null;

function gerarPerguntaDinamicaUlt(idGuardiao) {
    if (idGuardiao === 'lorentz') {
        const i = parseInt(document.getElementById('input-i-trilho')?.value || "5", 10);
        const ang = parseInt(document.getElementById('input-ang-trilho')?.value || "90", 10);
        const res = calcularTrilhoForca(i, ang);

        const variacoes = [
            {
                pergunta: `ULT [Trilho de Força]: Com i = ${i} A e θ = ${ang}°, em qual ângulo a força magnética (F = B·i·L·sen θ) atinge o valor MÁXIMO?`,
                opcoes: embaralharOpcoesPrevisao([
                    { texto: "90° (sen 90° = 1)", valor: "noventa" },
                    { texto: "0° (sen 0° = 0)", valor: "zero" }
                ]),
                correta: "noventa",
                dicaErro: "No Trilho de Força (F = B·i·L·sen θ), a força magnética é máxima quando o condutor é perpendicular ao campo (θ = 90°, pois sen 90° = 1)!"
            },
            {
                pergunta: `ULT [Trilho de Força]: Você gerou F = ${res.forca.toFixed(1)} N com i = ${i} A. Se a corrente no trilho aumentar, a força propulsora:`,
                opcoes: embaralharOpcoesPrevisao([
                    { texto: "Aumenta proporcionalmente", valor: "aumenta" },
                    { texto: "Diminui até zerar", valor: "diminui" }
                ]),
                correta: "aumenta",
                dicaErro: "Pela Lei de Ampère-Lorentz (F = B·i·L·sen θ), a força magnética sobre o condutor é diretamente proporcional à corrente elétrica i!"
            },
            {
                pergunta: `ULT [Trilho de Força]: Se o disparo no trilho fosse paralelo às linhas de campo (θ = 0°), a força magnética seria:`,
                opcoes: embaralharOpcoesPrevisao([
                    { texto: "Nula (F = 0 N)", valor: "nula" },
                    { texto: "Duplicada", valor: "duplicada" }
                ]),
                correta: "nula",
                dicaErro: "Quando a corrente é paralela às linhas de campo magnético (θ = 0°), temos sen 0° = 0, resultando em força magnética nula (F = 0)!"
            }
        ];
        return variacoes[Math.floor(Math.random() * variacoes.length)];
    }

    if (idGuardiao === 'faraday') {
        const omega = parseInt(document.getElementById('input-omega')?.value || "4", 10);
        const A = parseInt(document.getElementById('input-a-ult')?.value || "4", 10);

        const variacoes = [
            {
                pergunta: `ULT [Gerador Manual]: Com giro ω = ${omega} rad/s, girar a espira mais rápido faz a força eletromotriz induzida (ε = -ΔΦ/Δt):`,
                opcoes: embaralharOpcoesPrevisao([
                    { texto: "Aumentar (variação mais rápida)", valor: "aumenta" },
                    { texto: "Cair a zero", valor: "zero" }
                ]),
                correta: "aumenta",
                dicaErro: "Pela Lei de Faraday (ε = -ΔΦ/Δt), quanto maior a velocidade angular ω, mais rápido o fluxo varia no tempo e MAIOR é a tensão induzida!"
            },
            {
                pergunta: `ULT [Gerador Manual]: Você calibrou Área A = ${A}. O Gerador Manual de Faraday converte diretamente:`,
                opcoes: embaralharOpcoesPrevisao([
                    { texto: "Energia mecânica em elétrica", valor: "mecanica" },
                    { texto: "Energia térmica em gravidade", valor: "termica" }
                ]),
                correta: "mecanica",
                dicaErro: "O Gerador de Faraday utiliza a rotação mecânica da espira dentro de um campo magnético para induzir corrente elétrica (energia mecânica → elétrica)!"
            },
            {
                pergunta: `ULT [Gerador Manual]: Na rotação contínua com ω = ${omega} rad/s e área A = ${A}, a corrente induzida no gerador é:`,
                opcoes: embaralharOpcoesPrevisao([
                    { texto: "Alternada (muda de sentido)", valor: "alternada" },
                    { texto: "Estática sem movimento", valor: "estatica" }
                ]),
                correta: "alternada",
                dicaErro: "Conforme a espira dá meia-volta no campo magnético, o fluxo ora aumenta, ora diminui, gerando uma corrente elétrica alternada!"
            }
        ];
        return variacoes[Math.floor(Math.random() * variacoes.length)];
    }

    if (idGuardiao === 'ampere') {
        const n = parseInt(document.getElementById('input-n-inv')?.value || "3", 10);
        const i = parseInt(document.getElementById('input-i-inv')?.value || "3", 10);

        const variacoes = [
            {
                pergunta: `ULT [Inversão Polar]: Ao inverter abruptamente o sentido da corrente (i = ${i} A) nas ${n} espiras, o campo magnético B:`,
                opcoes: embaralharOpcoesPrevisao([
                    { texto: "Inverte seus polos (Norte ⇄ Sul)", valor: "inverte" },
                    { texto: "Mantém os mesmos polos", valor: "mantem" }
                ]),
                correta: "inverte",
                dicaErro: "Pela Regra da Mão Direita de Ampère, inverter o sentido da corrente elétrica nas espiras inverte imediatamente os polos Norte e Sul do solenoide!"
            },
            {
                pergunta: `ULT [Inversão Polar]: Na sobrecarga com N = ${n} e i = ${i} A, a intensidade do campo no solenoide depende diretamente de:`,
                opcoes: embaralharOpcoesPrevisao([
                    { texto: "Produto N · i (espiras × corrente)", valor: "produto" },
                    { texto: "Apenas da temperatura externa", valor: "temperatura" }
                ]),
                correta: "produto",
                dicaErro: "Na equação do solenoide (B = μ·N·i / L), a intensidade do campo magnético é diretamente proporcional ao produto N · i (ampère-espira)!"
            },
            {
                pergunta: `ULT [Inversão Polar]: No interior do solenoide de Ampère (N = ${n}, i = ${i} A), as linhas de campo magnético são:`,
                opcoes: embaralharOpcoesPrevisao([
                    { texto: "Praticamente paralelas e uniformes", valor: "uniformes" },
                    { texto: "Inexistentes (campo nulo)", valor: "nulo" }
                ]),
                correta: "uniformes",
                dicaErro: "No interior de um solenoide longo percorrido por corrente, as linhas de indução magnética são retas, paralelas e distribuídas de modo uniforme!"
            }
        ];
        return variacoes[Math.floor(Math.random() * variacoes.length)];
    }

    if (idGuardiao === 'wilhelm') {
        const polo = document.getElementById('input-polo-ult')?.value || 'N';
        const d = parseInt(document.getElementById('input-d-ult')?.value || "1", 10);

        const variacoes = [
            {
                pergunta: `ULT [Polos Opostos]: Com distância d = ${d} m, reduzir a distância entre os dipolos faz a força magnética (F ∝ 1/d²):`,
                opcoes: embaralharOpcoesPrevisao([
                    { texto: "Crescer intensamente", valor: "cresce" },
                    { texto: "Diminuir até sumir", valor: "diminui" }
                ]),
                correta: "cresce",
                dicaErro: "A força entre dipolos magnéticos varia com o inverso do quadrado da distância (F ∝ 1/d²). Quanto menor a distância d, muito maior é o impacto!"
            },
            polo === 'N' ? {
                pergunta: `ULT [Polos Opostos]: Você escolheu Polo Norte (Repulsão Explosiva). Para repelir o alvo, os polos enfrentados devem ser:`,
                opcoes: embaralharOpcoesPrevisao([
                    { texto: "Iguais (Norte com Norte)", valor: "iguais" },
                    { texto: "Opostos (Norte com Sul)", valor: "opostos" }
                ]),
                correta: "iguais",
                dicaErro: "No magnetismo, polos de mesmo nome (Norte-Norte ou Sul-Sul) geram força de REPULSÃO, enquanto polos opostos se atraem!"
            } : {
                pergunta: `ULT [Polos Opostos]: Você escolheu Polo Sul (Atração + Dreno). Para atrair o alvo, os polos enfrentados devem ser:`,
                opcoes: embaralharOpcoesPrevisao([
                    { texto: "Opostos (Sul com Norte)", valor: "opostos" },
                    { texto: "Iguais (Sul com Sul)", valor: "iguais" }
                ]),
                correta: "opostos",
                dicaErro: "Para gerar ATRAÇÃO magnética e drenar energia, os polos interagentes devem ser opostos (Polo Sul com Polo Norte)!"
            },
            {
                pergunta: `ULT [Polos Opostos]: Se um ímã dipolar de Weber for partido ao meio durante a colisão, o que acontece com seus polos?`,
                opcoes: embaralharOpcoesPrevisao([
                    { texto: "Surgem dois ímãs com Norte e Sul", valor: "inseparaveis" },
                    { texto: "Fica um polo Norte e outro Sul isolados", valor: "isolados" }
                ]),
                correta: "inseparaveis",
                dicaErro: "Pela inseparabilidade dos polos magnéticos, não existem monopolos isolados: partir um ímã sempre origina dois novos ímãs completos (Norte e Sul)!"
            }
        ];
        return variacoes[Math.floor(Math.random() * variacoes.length)];
    }

    if (idGuardiao === 'fernandes') {
        const A = parseInt(document.getElementById('input-a-cap')?.value || "3", 10);
        const d = parseInt(document.getElementById('input-d-cap')?.value || "1", 10);
        const V = parseInt(document.getElementById('input-v-cap')?.value || "5", 10);

        const variacoes = [
            {
                pergunta: `ULT [Capacitor]: Com V = ${V} V, se dobrarmos a tensão entre as placas, a energia armazenada (U = ½·C·V²):`,
                opcoes: embaralharOpcoesPrevisao([
                    { texto: "Quadruplica (varia com V²)", valor: "quadruplica" },
                    { texto: "Dobra (varia com V)", valor: "dobra" }
                ]),
                correta: "quadruplica",
                dicaErro: "A energia potencial elétrica no capacitor é U = ½·C·V². Como a tensão V está ao quadrado, dobrar V faz a energia QUADRUPLICAR!"
            },
            {
                pergunta: `ULT [Capacitor]: Você ajustou distância d = ${d}. Se afastarmos mais as placas do capacitor, a capacitância (C = κ·A/d):`,
                opcoes: embaralharOpcoesPrevisao([
                    { texto: "Diminui (inversa à distância)", valor: "diminui" },
                    { texto: "Aumenta", valor: "aumenta" }
                ]),
                correta: "diminui",
                dicaErro: "A capacitância C = ε·A/d é inversamente proporcional à distância d. Afastar as placas reduz o campo e DIMINUI a capacitância!"
            },
            {
                pergunta: `ULT [Capacitor]: Com Área A = ${A}, inserir um material dielétrico isolante entre as placas faz a capacitância C:`,
                opcoes: embaralharOpcoesPrevisao([
                    { texto: "Aumentar (multiplica por κ)", valor: "aumenta" },
                    { texto: "Cair para zero", valor: "zero" }
                ]),
                correta: "aumenta",
                dicaErro: "O dielétrico polariza-se internamente e reduz o campo efetivo para uma mesma carga, permitindo armazenar mais energia e AUMENTANDO a capacitância!"
            }
        ];
        return variacoes[Math.floor(Math.random() * variacoes.length)];
    }

    // OHM
    const r = parseInt(document.getElementById('input-r-curto')?.value || "1", 10);
    const res = calcularUltOhm(r);
    const iExata = Math.round(res.corrente);
    const iErrada = r === 1 ? 6 : 12;
    const potExata = 12 * iExata;

    const variacoesOhm = [
        {
            pergunta: `ULT [Curto Controlado]: Com fonte V = 12 V e resistência reduzida para R = ${r} Ω, qual é a corrente de descarga (i = V/R)?`,
            opcoes: embaralharOpcoesPrevisao([
                { texto: `i = ${iExata} A`, valor: "correta" },
                { texto: `i = ${iErrada} A`, valor: "errada" }
            ]),
            correta: "correta",
            dicaErro: `Pela 1ª Lei de Ohm (i = V / R), dividindo a tensão de 12 V pela resistência de ${r} Ω, a corrente de descarga é i = ${iExata} A!`
        },
        {
            pergunta: `ULT [Curto Controlado]: Com V = 12 V e corrente i = ${iExata} A (R = ${r} Ω), qual é a potência elétrica (P = V · i) liberada?`,
            opcoes: embaralharOpcoesPrevisao([
                { texto: `P = ${potExata} W`, valor: "pot_correta" },
                { texto: `P = ${12 + iExata} W`, valor: "pot_errada" }
            ]),
            correta: "pot_correta",
            dicaErro: `A potência elétrica dissipada é o produto da tensão pela corrente (P = V · i). Logo, P = 12 V × ${iExata} A = ${potExata} W!`
        },
        {
            pergunta: `ULT [Curto Controlado]: Por que reduzir a resistência para R = 1 Ω gera o Curto-Circuito de potência máxima (P = V²/R)?`,
            opcoes: embaralharOpcoesPrevisao([
                { texto: "Mínima oposição libera corrente máxima", valor: "minima" },
                { texto: "A resistência apaga a tensão da fonte", valor: "apaga" }
            ]),
            correta: "minima",
            dicaErro: "Em um curto-circuito (R → mínimo), a oposição à passagem de cargas cai drasticamente, elevando a corrente i e a potência dissipada (P = V²/R) ao máximo!"
        }
    ];
    return variacoesOhm[Math.floor(Math.random() * variacoesOhm.length)];
}

if (btnConfirmar) {
    btnConfirmar.addEventListener('click', () => {
        if (jogoPausado) return;
        if (window.modoPvpAtivo && !turnoDoJogador && typeof window.confirmarParametrosPvpP2 === 'function') {
            window.confirmarParametrosPvpP2();
            return;
        }
        audioManager.tocarClique();
        const ultAtiva = modoUltimatoSelecionado && (parseInt(document.getElementById('foco-jogador').innerText, 10) >= 3);

        if (jogadorAtual.id === 'faraday' && faradayModoDefesaAtivo && !ultAtiva) {
            if (audioManager.tocarEscudo) audioManager.tocarEscudo();
            faseAtual = 5;
            painelAcoes.classList.add('hidden');

            const spriteJBody = document.getElementById('sprite-jogador-body');
            const spriteJPeq = document.getElementById('sprite-jogador-peq');

            if (spriteJPeq) {
                spriteJPeq.classList.add('atacar-peq-esq');
                agendarTimerBatalha(() => spriteJPeq.classList.remove('atacar-peq-esq'), 800);
            }
            if (spriteJBody) {
                spriteJBody.src = `assets/faraday_body_atk.png`;
                spriteJBody.className = "sprite-grande atacar-gr-esq sprite-batalha-jogador";
                agendarTimerBatalha(() => {
                    spriteJBody.src = `assets/faraday_body.png`;
                    spriteJBody.className = "sprite-grande idle-esq sprite-batalha-jogador";
                }, 800);
            }

            const enAtual = parseInt(document.getElementById('en-jogador').innerText, 10);
            const custoEsc = estagioCenarioAtual === 4 ? 2 : 3;
            document.getElementById('en-jogador').innerText = Math.max(0, enAtual - custoEsc);
            protecaoJogador = 0.55;

            const focoAtual = parseInt(document.getElementById('foco-jogador').innerText, 10) || 0;
            if (focoAtual < 3) document.getElementById('foco-jogador').innerText = focoAtual + 1;

            painelFeedback.classList.remove('painel-flutuante-direito', 'erro', 'sucesso');
            painelFeedback.classList.add('painel-flutuante-esquerdo', 'sucesso');

            document.getElementById('feedback-titulo').innerText = "Barreira de Lenz!";
            document.getElementById('feedback-causa').innerText = "Faraday posicionou sua espira defensiva, bloqueando 55% do dano e induzindo +1 de Foco!";
            document.getElementById('feedback-dano').innerHTML = `<img src="assets/dfs.png" class="icone-hud" alt="Def"> Proteção: 55%`;
            document.getElementById('feedback-foco').innerHTML = `<img src="assets/ult.png" class="icone-hud" alt="ULT"> Ult: +1 (${custoEsc} EN)`;

            adicionarLog(`Faraday ativou a Barreira de Lenz (55% de mitigação e +1 ULT).`, 'jogador');
            painelFeedback.classList.remove('hidden');
            atualizarHUD();

            agendarTimerBatalha(() => {
                painelFeedback.classList.add('hidden');
                if (!verificarFimDeJogo()) passarTurno();
            }, 3500);
            return;
        }

        faseAtual = 4;
        if (inputsDinamicos) inputsDinamicos.classList.add('hidden');
        document.getElementById('fase-configuracao').classList.add('hidden');
        document.getElementById('fase-previsao').classList.remove('hidden');
        const botoesPrevisao = document.getElementById('botoes-previsao');

        const equacoesPorGuardiao = {
            lorentz: ultAtiva ? "F = B · i · L · sen(θ)" : "F = |q|·v·B  |  r = m·v / (|q|·B)",
            faraday: ultAtiva ? "ε = - ΔΦ / Δt  (Giro ω)" : "Φ = B · A · cos(θ)  |  ε = -ΔΦ/Δt",
            ampere:  ultAtiva ? "B = μ · (N / L) · i  (Polos N ⇄ S)" : "B = μ · (N / L) · i",
            wilhelm: ultAtiva ? "Força Dipolar: F ∝ 1 / d²" : "Biot-Savart: B = μ₀·i / (2π·r)",
            ohm:     ultAtiva ? "i = V / R  |  P = V² / R (12 V)" : "1ª Lei de Ohm: i = V / R  (V = 12 V)",
            fernandes: ultAtiva ? "C = κ · (A / d)  |  U = ½ · C · V²" : "E = V / d  |  F = q·E  |  Δy = 0,5·V"
        };
        const formulaAtual = equacoesPorGuardiao[jogadorAtual.id] || "Eletromagnetismo";

        if (!ultAtiva) {
            perguntaDinamicaAtual = gerarPerguntaDinamica(jogadorAtual.id);
            document.getElementById('texto-pregunta-previsao').innerText = perguntaDinamicaAtual.pergunta;
            botoesPrevisao.innerHTML = `
                <div class="badge-equacao-previsao">${formulaAtual}</div>
                ${perguntaDinamicaAtual.opcoes
                    .map((op, idx) => `<button class="btn-previsao" type="button" onclick="executarAtaque('${op.valor}')"><span class="kbd-atalho">${idx + 1}</span> ${op.texto}</button>`)
                    .join('')}
            `;
        } else {
            perguntaDinamicaUltAtual = gerarPerguntaDinamicaUlt(jogadorAtual.id);
            document.getElementById('texto-pregunta-previsao').innerText = perguntaDinamicaUltAtual.pergunta;
            botoesPrevisao.innerHTML = `
                <div class="badge-equacao-previsao">${formulaAtual}</div>
                ${perguntaDinamicaUltAtual.opcoes
                    .map((op, idx) => `<button class="btn-previsao" type="button" onclick="executarAtaque('${op.valor}')"><span class="kbd-atalho">${idx + 1}</span> ${op.texto}</button>`)
                    .join('')}
            `;
        }
    });
}

// ==========================================
// 4. MOTOR DE FÍSICA E CÁLCULOS BALANCEADOS
// ==========================================
const arenaAtual = { campoB: 3, sentido: 'entrando' };

function calcularDisparoCurvo(v, q) {
    const raio = v / arenaAtual.campoB;
    const desvio = (arenaAtual.sentido === 'entrando') ? (q > 0 ? 'cima' : 'baixo') : (q > 0 ? 'baixo' : 'cima');
    const dano = Math.min(25, Math.round(8 + (v * 1.8) + (arenaAtual.campoB * 0.6)));
    return { raio, desvio, dano };
}

function calcularInducaoFaraday(A, angGraus) {
    const rad = angGraus * (Math.PI / 180);
    const cosVal = Math.cos(rad);
    const sinVal = Math.sin(rad);
    const fluxoPct = Math.round(cosVal * 100);
    const dano = Math.min(25, Math.max(8, Math.round((9 + A * 2.1 + arenaAtual.campoB * 0.5) * (0.45 + 0.55 * cosVal))));
    const escudo = angGraus > 0 ? Number((sinVal * 0.35).toFixed(2)) : 0;
    const custo = Math.max(2, Math.min(6, A));
    return { dano, escudo, fluxoPct, custo };
}

function calcularGeradorManual(omega, A) {
    return { dano: Math.min(36, Math.round(14 + (arenaAtual.campoB * 0.8) + (A * omega * 0.85))) };
}

function calcularTrilhoForca(i, angGraus) {
    const rad = angGraus * (Math.PI / 180);
    const F = arenaAtual.campoB * i * 2 * Math.sin(rad);
    return { forca: F, dano: Math.min(36, Math.max(18, Math.round(14 + F * 0.55))) };
}

function calcularEletroima(n, i, nucleo) {
    const b = nucleo * n * i;
    const bonusFerro = nucleo === 3 ? 4 : 0;
    const dano = Math.min(26, Math.round(9 + (n * 1.8) + (i * 1.8) + bonusFerro));
    const escudo = (nucleo === 3 && b >= 12) ? 0.20 : 0;
    return { campoB: b, dano, escudo };
}

function calcularBussolaWilhelm(agu) {
    const custo = agu === 3 ? 6 : (agu * 2 + 1);
    const bonusCrit = agu === 3 ? 3 : 0;
    const dano = Math.min(25, Math.round(9 + (agu * 4) + (arenaAtual.campoB * 0.5) + bonusCrit));
    return { dano, custo };
}

function calcularPolosOpostosUlt(polo, d) {
    const fatorDistancia = d === 1 ? 1.0 : (d === 2 ? 0.82 : 0.68);
    const base = polo === 'N' ? 36 : 29;
    const dano = Math.round(base * fatorDistancia);
    const drenoEn = polo === 'S' ? 3 : 0;
    const custo = d === 1 ? 6 : (d === 2 ? 5 : 4);
    return { dano, drenoEn, custo };
}

function calcularCurtoControlado(r) {
    const i = 12 / r;
    const p = 12 * i;
    let dano = 18;
    let custo = 4;
    let escudo = 0;

    if (r === 1.5) { dano = 24; custo = 5; }
    else if (r === 2) { dano = 22; custo = 5; }
    else if (r === 3) { dano = 18; custo = 4; }
    else if (r === 6) { dano = 14; custo = 3; escudo = 0.25; }

    return { corrente: i, potencia: p, dano, custo, escudo, queima: i > 6 };
}

function calcularUltOhm(r) {
    const i = 12 / r;
    if (r === 1) return { corrente: i, dano: 38, custo: 6, escudo: 0, cura: 0, extraTxt: "| Curto Máximo!" };
    if (r === 2) return { corrente: i, dano: 33, custo: 5, escudo: 0, cura: 0, extraTxt: "| Alta Descarga" };
    if (r === 4) return { corrente: i, dano: 28, custo: 4, escudo: 0.30, cura: 0, extraTxt: "| +30% Escudo" };
    return { corrente: i, dano: 24, custo: 3, escudo: 0, cura: 10, extraTxt: "| +10 PV Cura" };
}

function calcularPlacasAceleradoras(V, placaSuperior, q, alvo) {
    // Placa superior (+) -> E aponta para baixo. Carga (+) vai com E (baixo); carga (-) vai contra E (cima).
    const desvioDir = (placaSuperior * q > 0) ? 'baixo' : 'cima';
    const desvioCelulas = 0.5 * V;
    const danoCheio = Math.min(26, Math.round(8 + (2.2 * V)));

    let dano = 0;
    let statusPrecisao = "ERROU SENTIDO";

    if (alvo && desvioDir === alvo.direcao) {
        const diff = Math.abs(desvioCelulas - alvo.altura);
        if (diff <= 0.5) {
            dano = danoCheio;
            statusPrecisao = "ALVO EXATO!";
        } else if (diff <= 1.0) {
            dano = Math.round(danoCheio / 2);
            statusPrecisao = "DE RASPÃO (50%)";
        } else {
            dano = 0;
            statusPrecisao = "FORA DA ALTURA";
        }
    }
    return { desvioDir, desvioCelulas, dano, statusPrecisao };
}

function calcularDescargaCapacitor(A, d, V, dieletrico) {
    const C = (A / d) * dieletrico;
    const U = 0.5 * C * V * V;
    const dano = Math.min(38, Math.max(16, Math.round(12 + 0.35 * U)));
    const custo = Math.max(3, Math.min(8, Math.round((A + V) * 0.7) + (dieletrico === 2 ? 2 : 0)));
    return { capacitancia: C, energiaU: U, dano, custo };
}

let timerTypewriterFim = null;

function iniciarTypewriterFim(textoCompleto) {
    if (timerTypewriterFim) clearInterval(timerTypewriterFim);
    const elTexto = document.getElementById('texto-fim-typewriter');
    if (!elTexto) return;

    elTexto.textContent = "";
    let index = 0;
    let acumulado = "";

    timerTypewriterFim = setInterval(() => {
        if (index < textoCompleto.length) {
            const letra = textoCompleto.charAt(index);
            acumulado += letra;
            elTexto.textContent = acumulado;
            if (index % 2 === 0 && letra !== ' ' && audioManager.tocarBlipTexto) {
                audioManager.tocarBlipTexto('fim');
            }
            index++;
        } else {
            clearInterval(timerTypewriterFim);
            timerTypewriterFim = null;
        }
    }, 25);
}

function verificarFimDeJogo() {
    const pvJogador = parseInt(document.getElementById('pv-jogador').innerText, 10) || 0;
    const pvInimigo = parseInt(document.getElementById('pv-inimigo').innerText, 10) || 0;

    if (pvJogador <= 0 || pvInimigo <= 0) {
        const spriteJBody = document.getElementById('sprite-jogador-body');
        const spriteIBody = document.getElementById('sprite-inimigo-body');

        if (telaJogo) {
            telaJogo.classList.add('shake-ativo');
            agendarTimerBatalha(() => telaJogo.classList.remove('shake-ativo'), 600);
        }

        if (pvJogador <= 0) {
            mostrarSplash("DERROTA!", "#e74c3c", 1800);
            if (spriteJBody) spriteJBody.className = "sprite-grande nocaute-gr-esq sprite-batalha-jogador";
            if (spriteIBody && inimigoAtual) {
                spriteIBody.src = `assets/${inimigoAtual.id}_body_atk.png`;
                spriteIBody.className = "sprite-grande vitoria-gr-dir sprite-batalha-inimigo";
            }
            criarExplosaoParticulas(220, 275, '#e74c3c', 45);
            criarParticulasAscendentes(740, 275, '#f1c40f', 30);
        } else {
            mostrarSplash("VITÓRIA!", "#2ecc71", 1800);
            if (spriteIBody) spriteIBody.className = "sprite-grande nocaute-gr-dir sprite-batalha-inimigo";
            if (spriteJBody && jogadorAtual) {
                spriteJBody.src = `assets/${jogadorAtual.id}_body_atk.png`;
                spriteJBody.className = "sprite-grande vitoria-gr-esq sprite-batalha-jogador";
            }
            criarExplosaoParticulas(740, 275, '#e74c3c', 45);
            criarParticulasAscendentes(220, 275, '#f1c40f', 30);
        }

        agendarTimerBatalha(() => {
            pararLoopAnimacaoArena();
            if (telaJogo) telaJogo.classList.add('hidden');
            if (telaFimJogo) telaFimJogo.classList.remove('hidden');

            const tituloFim = document.getElementById('titulo-fim');
            const mensagemFim = document.getElementById('mensagem-fim');
            const btnProx = document.getElementById('btn-proxima-fase');

            if (timerTypewriterFim) clearInterval(timerTypewriterFim);

            if (pvJogador <= 0) {
                adicionarLog("Derrota! O seu Guardião foi vencido.", 'neutro');

                if (tituloFim) {
                    tituloFim.innerText = "DERROTA!";
                    tituloFim.style.color = "#e74c3c";
                    tituloFim.style.textShadow = "3px 3px 0px #000, 0 0 15px rgba(231, 76, 60, 0.6)";
                }

                if (btnProx) btnProx.classList.add('hidden');

                if (modoCampanhaAtivo) {
                    const FalanteFim = jogadorAtual;
                    const nomeExibido = FalanteFim ? FalanteFim.nome.toUpperCase() : "GUARDIÃO";
                    const retratoExibido = FalanteFim ? FalanteFim.retrato : "";
                    const tituloBalao = `${nomeExibido} (CIRCUITO APAGADO):`;
                    const falaQueda = "Meu circuito entrou em colapso diante da sobrecarga... Preciso recalibrar meus parâmetros e tentar novamente!";

                    if (mensagemFim) {
                        const biomaDerrota = estagiosCampanha[faseAtualCampanha] || estagiosCampanha[1];
                        const spriteDestaque = FalanteFim ? `assets/${FalanteFim.id}_body.png` : "";
                        mensagemFim.innerHTML = `
                            <div class="card-fim-campanha derrota" style="--cor-setor-fim: #e74c3c;">
                                <div class="box-sprite-fim-campanha">
                                    <img src="${spriteDestaque}" alt="${nomeExibido}">
                                    <span>${nomeExibido}</span>
                                </div>
                                <div class="corpo-fim-campanha">
                                    <div class="topo-fim-campanha">
                                        <span class="tag-setor-fim">SETOR 0${faseAtualCampanha} • ${biomaDerrota.nomeCurto.toUpperCase()}</span>
                                        <span class="pill-status-derrota">CIRCUITO EM SOBRECARGA</span>
                                    </div>
                                    <div class="dialogo-fim-campanha">
                                        <img src="${retratoExibido}" alt="${nomeExibido}" class="avatar-dialogo-fim">
                                        <div class="texto-dialogo-fim">
                                            <h4>${tituloBalao}</h4>
                                            <p id="texto-fim-typewriter"></p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        `;
                        iniciarTypewriterFim(falaQueda);
                    }
                } else if (mensagemFim) {
                    mensagemFim.innerHTML = "Seu circuito entrou em sobrecarga e foi derrotado!";
                }

                audioManager.pararBGM();
                audioManager.tocarDerrota();

            } else {
                adicionarLog("Vitória! O oponente foi derrotado.", 'neutro');

                if (tituloFim) {
                    tituloFim.innerText = "VITÓRIA!";
                    tituloFim.style.color = "#2ecc71";
                    tituloFim.style.textShadow = "3px 3px 0px #000, 0 0 15px rgba(46, 204, 113, 0.6)";
                }

                if (modoCampanhaAtivo) {
                    const pctPv = pvJogador / maxPvJogador;
                    let estrelas = 1;
                    if (pctPv >= 0.50) estrelas = 2;
                    if (pctPv >= 0.85) estrelas = 3;

                    salvarProgressoCampanha(faseAtualCampanha, estrelas);

                    if (faseAtualCampanha === 2) desbloquearConquista('faraday_shield', 'Mestre da Indução', 'Concluiu a Arena de Faraday!');
                    if (faseAtualCampanha === 3) desbloquearConquista('ampere_master', 'Campo de Ampère', 'Concluiu a Arena de Ampère!');
                    if (faseAtualCampanha === 4) desbloquearConquista('wilhelm_master', 'Fluxo de Weber', 'Concluiu a Arena de Wilhelm!');

                    if (inimigoAtual && inimigoAtual.id === 'ohm' && !tomouDanoUltOhm) {
                        desbloquearConquista('ohm_flawless', 'Curto-Circuito Perfeito', 'Venceu o Ohm sem sofrer dano da Ult!');
                    }

                    const dadosBioma = estagiosCampanha[faseAtualCampanha];
                    const falaPosLuta = (dadosBioma && dadosBioma.falaDerrota) || "Seus conhecimentos de Eletromagnetismo superaram minhas defesas!";
                    const nomeBoss = inimigoAtual ? inimigoAtual.nome.toUpperCase() : "OPONENTE";
                    const retratoBoss = inimigoAtual ? inimigoAtual.retrato : "";

                    if (faseAtualCampanha === 5) {
                        desbloquearConquista('mestre_fluxo', 'Mestre Supremo do Fluxo', 'Zerou a Campanha e estabilizou o Pulso de Œrsted!');
                        if (btnProx) btnProx.classList.add('hidden');

                        if (tituloFim) {
                            tituloFim.innerText = "CAMPANHA CONCLUÍDA!";
                            tituloFim.style.color = "#f1c40f";
                            tituloFim.style.textShadow = "3px 3px 0px #000, 0 0 20px rgba(241, 196, 15, 0.8)";
                        }

                        let totalEstrelasCampanha = 0;
                        for (let f = 1; f <= 5; f++) {
                            totalEstrelasCampanha += (progressoCampanhaSalvo.estrelas[f] || 0);
                        }

                        const nomeHeroi = jogadorAtual ? jogadorAtual.nome.toUpperCase() : "GUARDIÃO";
                        const spriteHeroi = jogadorAtual ? `assets/${jogadorAtual.id}_body_atk.png` : "";
                        const textoEpilogo = `Com a vitória sobre Ohm no Núcleo de Alta Tensão, ${nomeHeroi} recalibrou os 5 setores da cidade e estabilizou definitivamente o Pulso de Œrsted! Você é o novo Mestre Supremo da Arena de Campo!`;

                        if (mensagemFim) {
                            mensagemFim.innerHTML = `
                                <div class="card-epilogo-zeramento">
                                    <div class="topo-certificado-epilogo">
                                        <span class="tag-epilogo-supremo">CERTIFICADO: MESTRE DO FLUXO</span>
                                        <span class="placar-estrelas-epilogo">
                                            <img src="assets/icon_estrelas.png" class="estrela-icone-png estrela-png-legenda on" alt="★">
                                            ESTRELAS: ${totalEstrelasCampanha} / 15
                                        </span>
                                    </div>
                                    <div class="corpo-epilogo-campeao">
                                        <div class="box-heroi-epilogo">
                                            <img src="${spriteHeroi}" alt="${nomeHeroi}">
                                            <span>${nomeHeroi}</span>
                                        </div>
                                        <div class="texto-narrativa-epilogo">
                                            <div>
                                                <h4>EPÍLOGO: O PULSO ESTABILIZADO</h4>
                                                <p id="texto-fim-typewriter"></p>
                                            </div>
                                            <div class="rodape-fala-ohm-epilogo">
                                                "${falaPosLuta}" — ${nomeBoss}
                                            </div>
                                        </div>
                                    </div>
                                    <div class="banner-desbloqueio-fernandes">
                                        <img src="assets/fernandes.png" alt="Fernandes">
                                        <div>
                                            <h5>NOVO GUARDIÃO DESBLOQUEADO: FERNANDES!</h5>
                                            <p>O Estrategista agora está disponível na Sala de Combate e no Manual de Campo!</p>
                                        </div>
                                    </div>
                                </div>
                            `;
                            if (audioManager.tocarDublagem) {
                                audioManager.tocarDublagem('ohm_vitoriafase');
                            }
                            iniciarTypewriterFim(textoEpilogo);
                        }
                    } else {
                        const nomeHeroi = jogadorAtual ? jogadorAtual.nome.toUpperCase() : "GUARDIÃO";
                        const spriteHeroi = jogadorAtual ? `assets/${jogadorAtual.id}_body_atk.png` : "";
                        const corSetor = (dadosBioma && dadosBioma.corTema) || "#2ecc71";
                        const nomeSetor = (dadosBioma && dadosBioma.nomeCurto) ? dadosBioma.nomeCurto.toUpperCase() : `FASE 0${faseAtualCampanha}`;

                        if (mensagemFim) {
                            mensagemFim.innerHTML = `
                                <div class="card-fim-campanha vitoria" style="--cor-setor-fim: ${corSetor};">
                                    <div class="box-sprite-fim-campanha">
                                        <img src="${spriteHeroi}" alt="${nomeHeroi}">
                                        <span>${nomeHeroi}</span>
                                    </div>
                                    <div class="corpo-fim-campanha">
                                        <div class="topo-fim-campanha">
                                            <span class="tag-setor-fim">SETOR 0${faseAtualCampanha} CONCLUÍDO • ${nomeSetor}</span>
                                            <div class="pill-estrelas-fim">
                                                ${gerarEstrelasImgHTML(estrelas, 'estrela-png-fim')}
                                            </div>
                                        </div>
                                        <div class="dialogo-fim-campanha">
                                            <img src="${retratoBoss}" alt="${nomeBoss}" class="avatar-dialogo-fim">
                                            <div class="texto-dialogo-fim">
                                                <h4>${nomeBoss} • CHEFE DO SETOR</h4>
                                                <p id="texto-fim-typewriter"></p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            `;
                            if (audioManager.tocarDublagem && inimigoAtual && ['lorentz', 'faraday', 'ampere', 'wilhelm'].includes(inimigoAtual.id)) {
                                audioManager.tocarDublagem(`${inimigoAtual.id}_vitoriafase`);
                            }
                            iniciarTypewriterFim(falaPosLuta);
                        }

                        if (btnProx) btnProx.classList.remove('hidden');
                    }
                } else {
                    if (btnProx) btnProx.classList.add('hidden');
                    if (mensagemFim) {
                        mensagemFim.innerHTML = "O Guardião adversário foi derrotado!";
                    }
                }

                audioManager.pararBGM();
                audioManager.tocarVitoria();
            }
        }, 2200);
        return true;
    }
    return false;
}

const btnProximaFase = document.getElementById('btn-proxima-fase');
if (btnProximaFase) {
    btnProximaFase.addEventListener('click', () => {
        audioManager.tocarClique();
        if (audioManager.pararDublagem) audioManager.pararDublagem();
        if (telaFimJogo) telaFimJogo.classList.add('hidden');

        if (faseAtualCampanha < 5) {
            faseAtualCampanha++;
            pvPersistenteJogador = Math.min(maxPvJogador, (parseInt(document.getElementById('pv-jogador').innerText, 10) || maxPvJogador) + 20);

            const boss = obterInimigoCampanha(jogadorAtual.id);
            iniciarCutsceneCampanha(faseAtualCampanha, jogadorAtual, boss, () => {
                iniciarBatalha(jogadorAtual);
            });
        }
    });
}

// ==========================================
// 5. EXECUÇÃO DE ATAQUE E ANIMAÇÕES
// ==========================================
const dicasDidaticas = {
    lorentz: "Pela Regra da Mão Direita (F = q·v × B), se o campo entra na tela: carga positiva (+) desvia para CIMA e negativa (-) desvia para BAIXO!",
    faraday: "O fluxo magnético é máximo quando o ângulo θ é 0° (espira perpendicular ao campo, cos 0° = 1). Ao aumentar θ até 90°, o fluxo reduz a zero!",
    ampere: "Pela Lei de Ampère, o campo magnético B no solenoide é diretamente proporcional à corrente i (B = μ·N·i). Se dobrarmos a corrente, o campo B também DOBRA!",
    wilhelm: "Pela Lei de Biot-Savart e os estudos de Weber, a intensidade do campo magnético B é inversamente proporcional à distância r (B ∝ 1/r)!",
    ohm: "Pela Lei de Ohm (i = V/R), quanto menor a resistência R, MAIOR será a corrente i. Se a corrente passar de 6 A, a sobrecarga queima o fusível!",
    fernandes: "No campo elétrico uniforme (E = V/d), a força F = q·E aponta no sentido de E para carga (+) e no oposto para (−), acelerando a partícula em parábola!"
};

let timerTypewriterDica = null;

function exibirDicaDidaticaPersonagem(idGuardiao, textoCustomizado = null) {
    const boxBalao = document.getElementById('balao-dica-jogador');
    const imgAvatar = document.getElementById('img-dica-jogador');
    const txtAutor = document.getElementById('nome-dica-jogador');
    const txtTexto = document.getElementById('texto-dica-typewriter');

    if (!boxBalao || !txtTexto) return;
    if (timerTypewriterDica) clearInterval(timerTypewriterDica);

    const textoDica = textoCustomizado || dicasDidaticas[idGuardiao] || "Lembre-se dos princípios fundamentais do Eletromagnetismo para ajustar os parâmetros com precisão!";

    if (imgAvatar && jogadorAtual) imgAvatar.src = jogadorAtual.retrato;
    if (txtAutor && jogadorAtual) txtAutor.innerText = `${jogadorAtual.nome.toUpperCase()} EXPLICA:`;

    txtTexto.textContent = "";
    boxBalao.classList.remove('hidden');

    let charIndex = 0;
    let acumulado = "";

    timerTypewriterDica = setInterval(() => {
        if (jogoPausado) return;
        if (charIndex < textoDica.length) {
            const letra = textoDica.charAt(charIndex);
            acumulado += letra;
            txtTexto.textContent = acumulado;
            if (charIndex % 2 === 0 && letra !== ' ' && audioManager.tocarBlipTexto) {
                audioManager.tocarBlipTexto('dica');
            }
            charIndex++;
        } else {
            clearInterval(timerTypewriterDica);
            timerTypewriterDica = null;
        }
    }, 20);
}

let ultimoTurnoDescansoIA = -5;

function executarAtaque(previsaoJogador) {
    if (jogoPausado || faseAtual !== 4) return;
    faseAtual = 5;
    painelAcoes.classList.add('hidden');

    const ultAtiva = modoUltimatoSelecionado && (parseInt(document.getElementById('foco-jogador').innerText, 10) >= 3);

    if (ultAtiva) audioManager.tocarUltimato();
    else audioManager.tocarAtaque();

    const txtTitulo = document.getElementById('feedback-titulo');
    const txtCausa = document.getElementById('feedback-causa');
    const txtDano = document.getElementById('feedback-dano');
    const txtFoco = document.getElementById('feedback-foco');

    const spriteJPeq = document.getElementById('sprite-jogador-peq');
    const spriteJBody = document.getElementById('sprite-jogador-body');
    const spriteIPeq = document.getElementById('sprite-inimigo-peq');
    const spriteIBody = document.getElementById('sprite-inimigo-body');

    painelFeedback.classList.remove('painel-flutuante-direito', 'erro', 'sucesso');
    painelFeedback.classList.add('painel-flutuante-esquerdo');

    efeitoCanvas = { tipo: jogadorAtual.id, tempo: 0, isUlt: ultAtiva, params: { previsao: previsaoJogador } };

    let danoFinal = 0;
    let acertouInimigo = false;
    let acertouPrevisao = true;
    let escudoGanhoNoAtaque = 0;

    const custoAplicado = parseInt(document.getElementById('custo-en')?.innerText || "0", 10);
    const enAtual = parseInt(document.getElementById('en-jogador').innerText, 10) || 0;
    document.getElementById('en-jogador').innerText = Math.max(0, enAtual - custoAplicado);

    if (spriteJPeq) {
        spriteJPeq.classList.add('atacar-peq-esq');
        agendarTimerBatalha(() => spriteJPeq.classList.remove('atacar-peq-esq'), 800);
    }
    if (spriteJBody) {
        spriteJBody.src = `assets/${jogadorAtual.id}_body_atk.png`;
        spriteJBody.className = "sprite-grande atacar-gr-esq sprite-batalha-jogador";
        agendarTimerBatalha(() => {
            spriteJBody.src = `assets/${jogadorAtual.id}_body.png`;
            spriteJBody.className = "sprite-grande idle-esq sprite-batalha-jogador";
        }, 800);
    }

    if (ultAtiva) {
        document.getElementById('foco-jogador').innerText = "0";
        if (telaJogo) {
            telaJogo.classList.add('shake-ativo');
            agendarTimerBatalha(() => telaJogo.classList.remove('shake-ativo'), 500);
            if (['ampere', 'wilhelm', 'ohm', 'lorentz', 'faraday'].includes(jogadorAtual.id) && audioManager.tocarDublagem) {
            audioManager.tocarDublagem(`${jogadorAtual.id}_ult`);
        }
        }

        const pUlt = perguntaDinamicaUltAtual || gerarPerguntaDinamicaUlt(jogadorAtual.id);
        const acertouUlt = (previsaoJogador === pUlt.correta);

        if (jogadorAtual.id === 'faraday') {
            const omega = parseInt(document.getElementById('input-omega')?.value || "4", 10);
            const A = parseInt(document.getElementById('input-a-ult')?.value || "4", 10);
            const res = calcularGeradorManual(omega, A);
            danoFinal = res.dano;
            escudoGanhoNoAtaque = 0.30;
            txtCausa.innerText = `Gerador Manual em rotação máxima! Induziu ${danoFinal} de dano e 30% de Escudo!`;
        } else if (jogadorAtual.id === 'lorentz') {
            const i = parseInt(document.getElementById('input-i-trilho')?.value || "5", 10);
            const ang = parseInt(document.getElementById('input-ang-trilho')?.value || "90", 10);
            const res = calcularTrilhoForca(i, ang);
            danoFinal = res.dano;
            txtCausa.innerText = `Trilho de Força energizado! Força magnética de ${res.forca.toFixed(1)} N no alvo.`;
        } else if (jogadorAtual.id === 'ampere') {
            const n = parseInt(document.getElementById('input-n-inv')?.value || "3", 10);
            const i = parseInt(document.getElementById('input-i-inv')?.value || "3", 10);
            danoFinal = Math.min(36, (n + i) * 4 + arenaAtual.campoB);
            escudoGanhoNoAtaque = 0.30;
            txtCausa.innerText = `Ampère executou Inversão de Polaridade! Colapso magnético com barreira de 30%!`;
        } else if (jogadorAtual.id === 'wilhelm') {
            const polo = document.getElementById('input-polo-ult')?.value || 'N';
            const d = parseInt(document.getElementById('input-d-ult')?.value || "1", 10);
            const res = calcularPolosOpostosUlt(polo, d);
            danoFinal = res.dano;
            if (res.drenoEn > 0) {
                const enJ = parseInt(document.getElementById('en-jogador').innerText, 10) || 0;
                document.getElementById('en-jogador').innerText = Math.min(10, enJ + res.drenoEn);
                txtCausa.innerText = `Atração Dipolar de Weber (d=${d}m)! Causou ${danoFinal} de dano e drenou +${res.drenoEn} EN!`;
            } else {
                txtCausa.innerText = `Repulsão Magnética Explosiva (d=${d}m)! Impacto de ${danoFinal} de dano!`;
            }
        
            } else if (jogadorAtual.id === 'fernandes') {
            const A = parseInt(document.getElementById('input-a-cap')?.value || "3", 10);
            const d = parseInt(document.getElementById('input-d-cap')?.value || "1", 10);
            const V = parseInt(document.getElementById('input-v-cap')?.value || "5", 10);
            const k = parseInt(document.getElementById('input-diel-cap')?.value || "1", 10);
            const res = calcularDescargaCapacitor(A, d, V, k);
            danoFinal = res.dano;
            txtCausa.innerText = `Descarga de Capacitor (C = ${res.capacitancia.toFixed(1)} F | U = ${res.energiaU.toFixed(1)} J)! Surto de ${danoFinal} de dano!`;
        } else if (jogadorAtual.id === 'ohm') {
            const r = parseInt(document.getElementById('input-r-curto')?.value || "1", 10);
            const res = calcularUltOhm(r);
            danoFinal = res.dano;
            escudoGanhoNoAtaque = res.escudo;
            if (res.cura > 0) {
                const pvAtual = parseInt(document.getElementById('pv-jogador').innerText, 10) || 0;
                const curaReal = Math.min(maxPvJogador - pvAtual, res.cura);
                document.getElementById('pv-jogador').innerText = pvAtual + curaReal;
                if (curaReal > 0) criarTextoFlutuante("+" + curaReal, true, "cura");
            }
            txtCausa.innerText = `Curto Controlado (i = ${res.corrente.toFixed(1)} A)! Descarga de ${danoFinal} de dano ${res.extraTxt}!`;
        }

        if (acertouUlt) {
            danoFinal += 4;
            txtTitulo.innerText = "ULTIMATO CRÍTICO!";
            txtCausa.innerText = `[SOBRECARGA +4 DANO] ` + txtCausa.innerText;
            const boxBalao = document.getElementById('balao-dica-jogador');
            if (boxBalao) boxBalao.classList.add('hidden');
            painelFeedback.classList.add('sucesso');
        } else {
            if (audioManager.tocarErroFisica) audioManager.tocarErroFisica();
            danoFinal = Math.max(12, Math.round(danoFinal * 0.6));
            txtTitulo.innerText = "ULTIMATO INSTÁVEL!";
            txtCausa.innerText = `Previsão incorreta! O Ultimato perdeu estabilidade e causou ${danoFinal} de dano reduzido.`;
            exibirDicaDidaticaPersonagem(jogadorAtual.id, pUlt.dicaErro);
            painelFeedback.classList.add('erro');
        }

        if (escudoGanhoNoAtaque > 0) protecaoJogador = Math.max(protecaoJogador, escudoGanhoNoAtaque);
        acertouInimigo = true;
        txtDano.innerHTML = `<img src="assets/atk.png" class="icone-hud" alt="Atk"> Dano Ult: ${danoFinal}`;
        txtFoco.innerHTML = `<img src="assets/ult.png" class="icone-hud" alt="Ult"> Ult: Consumida`;
        adicionarLog(`${jogadorAtual.nome} usou ULTIMATO (${acertouUlt ? 'Crítico' : 'Instável'}) causando ${danoFinal} de dano!`, 'jogador');

    } else {
        const pDin = perguntaDinamicaAtual || gerarPerguntaDinamica(jogadorAtual.id);
        acertouPrevisao = (previsaoJogador === pDin.correta);

        if (pDin.desvioCanvas) {
            efeitoCanvas.params.desvio = pDin.desvioCanvas;
        }

        if (acertouPrevisao) {
            if (jogadorAtual.id === 'ohm' && parseFloat(document.getElementById('input-r')?.value) === 1.5) {
                const pvJ = parseInt(document.getElementById('pv-jogador').innerText, 10) || 1;
                document.getElementById('pv-jogador').innerText = Math.max(1, pvJ - 3);
                criarTextoFlutuante("-3 FUSÍVEL", true, "dano");
                adicionarLog("Sobrecarga de 8 A no resistor de 1.5 Ω aqueceu o circuito de Ohm (-3 PV)!", 'inimigo');
            }
            danoFinal = pDin.dano;
            txtCausa.innerText = pDin.msgAcerto;

            if (pDin.escudo > 0) {
                escudoGanhoNoAtaque = pDin.escudo;
                protecaoJogador = Math.max(protecaoJogador, escudoGanhoNoAtaque);
            }

            if (jogadorAtual.id === 'lorentz') {
                acertosSeguidosLorentz++;
                if (acertosSeguidosLorentz >= 5) {
                    desbloquearConquista('lorentz_master', 'Mestre da Força de Lorentz', 'Acertou 5 previsões seguidas com Lorentz!');
                }
            }
        } else {
            danoFinal = 0;
            txtCausa.innerText = pDin.msgErro;
            if (jogadorAtual.id === 'lorentz') acertosSeguidosLorentz = 0;
        }

        if (!acertouPrevisao) {
            if (audioManager.tocarErroFisica) audioManager.tocarErroFisica();
            painelFeedback.classList.add('erro');
            txtTitulo.innerText = "Falha Crítica!";
            txtDano.innerHTML = `<img src="assets/atk.png" class="icone-hud" alt="Atk"> Dano: 0`;
            txtFoco.innerHTML = `<img src="assets/ult.png" class="icone-hud" alt="Ult"> Ult: +0`;
            adicionarLog(`${jogadorAtual.nome} errou a previsão! Falha crítica (0 de dano).`, 'jogador');
            exibirDicaDidaticaPersonagem(jogadorAtual.id, pDin.dicaErro);
        } else {
            const boxBalao = document.getElementById('balao-dica-jogador');
            if (boxBalao) boxBalao.classList.add('hidden');

            painelFeedback.classList.add('sucesso');
            let ganhoUlt = 0;
            const focoAtual = parseInt(document.getElementById('foco-jogador').innerText, 10) || 0;
            if (focoAtual < 3) {
                ganhoUlt = 1;
                document.getElementById('foco-jogador').innerText = focoAtual + 1;
            }
            txtTitulo.innerText = "Ação Bem Sucedida!";
            txtDano.innerHTML = `<img src="assets/atk.png" class="icone-hud" alt="Atk"> Dano: ${danoFinal}`;
            txtFoco.innerHTML = `<img src="assets/ult.png" class="icone-hud" alt="Ult"> Ult: +${ganhoUlt}`;

            if (danoFinal > 0) {
                acertouInimigo = true;
                adicionarLog(`${jogadorAtual.nome} acertou a previsão causando ${danoFinal} de dano.`, 'jogador');
            }
        }
    }

    // =========================================================
    // MODIFICADORES ELEMENTAIS DOS 5 BIOMAS DA ARENA
    // =========================================================
    if (estagioCenarioAtual === 1) {
        // 1. Ciclotron: +15% Dano Básico | -15% Escudos
        if (!ultAtiva && danoFinal > 0) danoFinal = Math.round(danoFinal * 1.15);
        if (escudoGanhoNoAtaque > 0) {
            protecaoJogador = Math.max(0.05, Number((protecaoJogador - 0.15).toFixed(2)));
        }
    } else if (estagioCenarioAtual === 3) {
        // 3. Forja Ferro-Magnética: +15% Escudos | -4 PV por Calor de Curie na ULT
        if (escudoGanhoNoAtaque > 0) {
            protecaoJogador = Math.min(0.85, Number((protecaoJogador + 0.15).toFixed(2)));
        }
        if (ultAtiva) {
            const pvJ = parseInt(document.getElementById('pv-jogador').innerText, 10) || 1;
            document.getElementById('pv-jogador').innerText = Math.max(1, pvJ - 4);
            criarTextoFlutuante("-4 CALOR", true, "dano");
            adicionarLog("Calor de Curie da Forja drenou 4 PV durante a sobrecarga da ULT!", 'inimigo');
        }
    } else if (estagioCenarioAtual === 4) {
        // 4. Observatório Boreal: Falha na previsão causa Congelamento (-4 PV) com efeito visual de gelo
        if (!acertouPrevisao || (ultAtiva && txtTitulo.innerText.includes("INSTÁVEL"))) {
            const pvJ = parseInt(document.getElementById('pv-jogador').innerText, 10) || 0;
            document.getElementById('pv-jogador').innerText = Math.max(0, pvJ - 4);
            audioManager.tocarDano();
            criarTextoFlutuante("-4 FRIO", true, "dano");
            criarCalloutTatico("CONGELADO!", true, "#18ffff");
            criarExplosaoParticulas(220, 275, '#18ffff', 28);
            if (spriteJBody) {
                spriteJBody.className = "sprite-grande sofrer-dano-gr-esq sprite-batalha-jogador";
                agendarTimerBatalha(() => {
                    spriteJBody.className = "sprite-grande idle-esq sprite-batalha-jogador";
                }, 500);
            }
            adicionarLog("O frio extremo do Observatório Boreal congelou seu circuito (-4 PV)!", 'inimigo');
        }
    } else if (estagioCenarioAtual === 5) {
        // 5. Núcleo de Alta Tensão: +20% Dano ULT | -6 PV ao errar previsão
        if (ultAtiva && danoFinal > 0) danoFinal = Math.round(danoFinal * 1.20);
        if (!acertouPrevisao || (ultAtiva && txtTitulo.innerText.includes("INSTÁVEL"))) {
            const pvJ = parseInt(document.getElementById('pv-jogador').innerText, 10) || 1;
            document.getElementById('pv-jogador').innerText = Math.max(1, pvJ - 6);
            criarTextoFlutuante("-6 ARCO", true, "dano");
            adicionarLog("Arco voltaico do Núcleo causou 6 PV de choque de retorno!", 'inimigo');
        }
    }
    
    if (protecaoInimigo > 0) {
        if (danoFinal > 0) {
            danoFinal = Math.round(danoFinal * (1 - protecaoInimigo));
            txtCausa.innerText += ` (Escudo inimigo mitigou parte do dano!)`;
            txtDano.innerHTML = `<img src="assets/atk.png" class="icone-hud" alt="Atk"> Dano Final: ${danoFinal}`;
            adicionarLog(`O Escudo Eletromagnético do oponente mitigou o impacto para ${danoFinal}!`, 'neutro');
        }
        protecaoInimigo = 0;
    }

    if (!acertouPrevisao && !ultAtiva) {
        criarCalloutTatico("FALHA FÍSICA!", true, "#e74c3c");
    }

    if (danoFinal > 0) {
        acertouInimigo = true;
        audioManager.tocarDano();
        const pvInimigoAtual = parseInt(document.getElementById('pv-inimigo').innerText, 10) || 0;
        document.getElementById('pv-inimigo').innerText = Math.max(0, pvInimigoAtual - danoFinal);
        criarTextoFlutuante("-" + danoFinal, false, "dano");

        if (ultAtiva) {
            criarCalloutTatico("IMPACTO MÁXIMO!", false, "#ff00ff");
        } else if (danoFinal >= 20) {
            criarCalloutTatico("ALTA POTÊNCIA!", false, "#f1c40f");
        }
    }

    if (acertouInimigo && spriteIPeq && spriteIBody) {
        agendarTimerBatalha(() => {
            criarExplosaoParticulas(740, 275, ultAtiva ? '#ff00ff' : '#00ffff', ultAtiva ? 36 : 20);

            if (!ultAtiva && telaJogo) {
                telaJogo.classList.add('shake-leve');
                agendarTimerBatalha(() => telaJogo.classList.remove('shake-leve'), 300);
            }

            spriteIPeq.classList.add('sofrer-dano-peq-dir');
            spriteIBody.className = "sprite-grande sofrer-dano-gr-dir sprite-batalha-inimigo";
            agendarTimerBatalha(() => {
                spriteIPeq.classList.remove('sofrer-dano-peq-dir');
                spriteIBody.className = "sprite-grande idle-dir sprite-batalha-inimigo";
            }, 500);
        }, 200);
    }

    painelFeedback.classList.remove('hidden');
    atualizarHUD();

    agendarTimerBatalha(() => {
        painelFeedback.classList.add('hidden');
        if (!verificarFimDeJogo()) passarTurno();
    }, 4500);
}

// IA COM PERSONALIDADES POR GUARDIÃO
function jogadaDaIA() {
    if (!inimigoAtual) return;

    const txtTitulo = document.getElementById('feedback-titulo');
    const txtCausa = document.getElementById('feedback-causa');
    const txtDano = document.getElementById('feedback-dano');
    const txtFoco = document.getElementById('feedback-foco');
    const spriteJPeq = document.getElementById('sprite-jogador-peq');
    const spriteJBody = document.getElementById('sprite-jogador-body');
    const spriteIPeq = document.getElementById('sprite-inimigo-peq');
    const spriteIBody = document.getElementById('sprite-inimigo-body');

    painelFeedback.classList.remove('painel-flutuante-esquerdo', 'sucesso');
    painelFeedback.classList.add('painel-flutuante-direito', 'erro');

    const focoI = parseInt(document.getElementById('foco-inimigo').innerText, 10) || 0;
    const isUlt = (focoI >= 3);
    const enI = parseInt(document.getElementById('en-inimigo').innerText, 10) || 0;
    const pvI = parseInt(document.getElementById('pv-inimigo').innerText, 10) || 0;
    const pctPvI = pvI / maxPvInimigo;
    let danoFinal = 0;

    const podeDescansar = (numeroTurno - ultimoTurnoDescansoIA) >= 2;
    const querDescansarPorEnergia = (!isUlt && enI <= 3);
    const querDescansarPorVida = (!isUlt && podeDescansar && pctPvI <= 0.45 && (enI <= 6 || Math.random() < 0.55));

    if (querDescansarPorEnergia || querDescansarPorVida) {
        ultimoTurnoDescansoIA = numeroTurno;
        let cura = 10;
        if (pvI + cura > maxPvInimigo) cura = maxPvInimigo - pvI;

        document.getElementById('pv-inimigo').innerText = pvI + cura;
        if (cura > 0) criarTextoFlutuante("+" + cura, false, "cura");
        aplicarEfeitoCuraVisual(false);

        const energiaRecuperada = 4;
        document.getElementById('en-inimigo').innerText = Math.min(10, enI + energiaRecuperada);

        const frasesDescansoIA = {
            lorentz: "Lorentz desacelerou no Ciclotron para resfriar os capacitores e recarregar partículas!",
            faraday: "Faraday estabilizou o fluxo de sua espira para regenerar o circuito magnético!",
            ampere: "Ampère dissipou o calor do núcleo de ferro para restaurar sua integridade e energia!",
            wilhelm: "Wilhelm realinhou suas agulhas com o norte magnético, recuperando vigor e energia!",
            ohm: "Ohm abriu a chave do circuito principal para evitar sobrecarga e restaurar seus resistores!"
        };

        txtTitulo.innerText = `Descanso Tático (${inimigoAtual.nome})`;
        txtCausa.innerText = frasesDescansoIA[inimigoAtual.id] || `${inimigoAtual.nome} poupou energias e estabilizou seu circuito!`;
        txtDano.innerHTML = `Cura Recebida: +${cura} <img src="assets/pv.png" class="icone-hud" alt="PV">`;
        txtFoco.innerHTML = `Energia: +${energiaRecuperada} <img src="assets/en.png" class="icone-hud" alt="EN">`;
        adicionarLog(`${inimigoAtual.nome} realizou Descanso Tático (+${cura} PV / +${energiaRecuperada} EN).`, 'inimigo');

        painelFeedback.classList.remove('hidden');
        atualizarHUD();
        agendarTimerBatalha(() => {
            painelFeedback.classList.add('hidden');
            if (!verificarFimDeJogo()) passarTurno();
        }, 4200);
        return;
    }

    txtTitulo.innerText = isUlt ? "ULTIMATO INIMIGO!" : `Ação de ${inimigoAtual.nome}`;
    efeitoCanvas = { tipo: inimigoAtual.id, tempo: 0, isUlt: isUlt, isEnemy: true, params: {} };

    if (spriteIPeq && spriteIBody) {
        spriteIPeq.classList.add('atacar-peq-dir');
        spriteIBody.src = `assets/${inimigoAtual.id}_body_atk.png`;
        spriteIBody.className = "sprite-grande atacar-gr-dir sprite-batalha-inimigo";
        agendarTimerBatalha(() => {
            spriteIPeq.classList.remove('atacar-peq-dir');
            spriteIBody.src = `assets/${inimigoAtual.id}_body.png`;
            spriteIBody.className = "sprite-grande idle-dir sprite-batalha-inimigo";
        }, 800);
    }

    if (isUlt) {
        audioManager.tocarUltimato();
        document.getElementById('foco-inimigo').innerText = "0";
        document.getElementById('en-inimigo').innerText = Math.max(0, enI - 4);
        if (['ampere', 'wilhelm', 'ohm', 'lorentz', 'faraday'].includes(inimigoAtual.id) && audioManager.tocarDublagem) {
            audioManager.tocarDublagem(`${inimigoAtual.id}_ult`);
        }
        if (telaJogo) {
            telaJogo.classList.add('shake-ativo');
            agendarTimerBatalha(() => telaJogo.classList.remove('shake-ativo'), 500);
        }

        if (inimigoAtual.id === 'lorentz') { danoFinal = 30; txtCausa.innerText = "Lorentz disparou o Trilho de Força em ângulo perpendicular (90°)!"; }
        else if (inimigoAtual.id === 'faraday') { danoFinal = 31; protecaoInimigo = 0.25; txtCausa.innerText = "Faraday sobrecarregou o Gerador Manual e ergueu barreira de 25%!"; }
        else if (inimigoAtual.id === 'ampere') { danoFinal = 29; protecaoInimigo = 0.25; txtCausa.innerText = "Ampère reverteu a polaridade do Solenoide com impacto brutal!"; }
        else if (inimigoAtual.id === 'wilhelm') { danoFinal = 28; txtCausa.innerText = "Wilhelm colidiu os Polos Opostos na distância mínima (1/d²)!"; }
        else if (inimigoAtual.id === 'fernandes') { danoFinal = 32; txtCausa.innerText = "Fernandes descarregou o Capacitor com dielétrico em potência máxima (U = ½CV²)!"; }
        else if (inimigoAtual.id === 'ohm') { danoFinal = 33; txtCausa.innerText = "Ohm provocou um Curto-Circuito Massivo de Alta Potência!"; }
        
        txtDano.innerHTML = `Dano Recebido: ${danoFinal} <img src="assets/atk.png" class="icone-hud" alt="Atk">`;
        txtFoco.innerHTML = `Ult: Consumida <img src="assets/ult.png" class="icone-hud" alt="Ult">`;
        adicionarLog(`${inimigoAtual.nome} usou ULTIMATO causando ${danoFinal} de dano!`, 'inimigo');

    } else {
        if (focoI < 3) document.getElementById('foco-inimigo').innerText = focoI + 1;

        if (inimigoAtual.id === 'lorentz') {
            const custo = enI >= 6 ? 5 : 4;
            document.getElementById('en-inimigo').innerText = Math.max(0, enI - custo);
            danoFinal = custo === 5 ? 19 : 15;
            efeitoCanvas.params.desvio = Math.random() > 0.5 ? 'cima' : 'baixo';
            audioManager.tocarAtaque();
            txtCausa.innerText = `Lorentz acelerou uma partícula a v = ${custo * 2} m/s em trajetória curva!`;
            adicionarLog(`Lorentz realizou Disparo Curvo Rápido (${danoFinal} de dano).`, 'inimigo');

        } else if (inimigoAtual.id === 'faraday') {
            if (protecaoInimigo === 0 && Math.random() < 0.45) {
                efeitoCanvas = null; 
                if (spriteIBody) {
                    spriteIBody.src = `assets/faraday_body.png`;
                    spriteIBody.className = "sprite-grande idle-dir sprite-batalha-inimigo";
                }
                if (audioManager.tocarEscudo) audioManager.tocarEscudo();
                criarParticulasAscendentes(740, 275, '#2ecc71', 22);
                criarCalloutTatico("BARREIRA DE LENZ!", false, "#2ecc71");
                document.getElementById('en-inimigo').innerText = Math.max(0, enI - 3);
                danoFinal = 0;
                protecaoInimigo = 0.50;
                txtTitulo.innerText = "Barreira Induzida (Faraday)";
                txtCausa.innerText = "Faraday alinhou sua Espira em θ = 0° e ergueu um Escudo Eletromagnético (50%)!";
                adicionarLog(`Faraday ergueu Escudo Eletromagnético (50% de mitigação).`, 'inimigo');
            } else {
                const custo = enI >= 5 ? 4 : 3;
                document.getElementById('en-inimigo').innerText = Math.max(0, enI - custo);
                danoFinal = 16;
                protecaoInimigo = 0.20;
                audioManager.tocarAtaque();
                txtCausa.innerText = "Faraday variou o fluxo magnético, lançando descarga induzida com escudo residual (20%)!";
                adicionarLog(`Faraday atacou com Descarga Induzida (${danoFinal} de dano + 20% escudo).`, 'inimigo');
            }

        } else if (inimigoAtual.id === 'ampere') {
            const usaFerro = enI >= 5;
            const custo = usaFerro ? 5 : 3;
            document.getElementById('en-inimigo').innerText = Math.max(0, enI - custo);
            danoFinal = usaFerro ? 20 : 15;
            if (usaFerro) protecaoInimigo = 0.20;
            audioManager.tocarAtaque();
            txtCausa.innerText = usaFerro
                ? "Ampère acoplou o Núcleo de Ferro no Solenoide, multiplicando o campo B!"
                : "Ampère disparou um pulso magnético com núcleo de ar!";
            adicionarLog(`Ampère ativou Eletroímã (${danoFinal} de dano).`, 'inimigo');

        } else if (inimigoAtual.id === 'wilhelm') {
            const agulhas = enI >= 6 ? 3 : 2;
            const custo = agulhas === 3 ? 5 : 3;
            document.getElementById('en-inimigo').innerText = Math.max(0, enI - custo);
            danoFinal = agulhas === 3 ? 18 : 15;
            audioManager.tocarAtaque();
            txtCausa.innerText = `Wilhelm triangulou sua posição com ${agulhas} agulhas magnéticas de Weber!`;
            adicionarLog(`Wilhelm cravou ${agulhas} agulhas (${danoFinal} de dano).`, 'inimigo');

        } else if (inimigoAtual.id === 'ohm') {
            const altaPotencia = enI >= 6;
            const custo = altaPotencia ? 5 : 4;
            document.getElementById('en-inimigo').innerText = Math.max(0, enI - custo);
            danoFinal = altaPotencia ? 21 : 16;
            if (!altaPotencia) protecaoInimigo = 0.25;
            audioManager.tocarAtaque();
            txtCausa.innerText = altaPotencia
                ? "Ohm reduziu a resistência para 2 Ω, disparando potência máxima de 72 W!"
                : "Ohm associou resistores em série, atacando e gerando blindagem de 25%!";
            adicionarLog(`Ohm executou Circuito de Potência (${danoFinal} de dano).`, 'inimigo');

        } else if (inimigoAtual.id === 'fernandes') {
            const custo = enI >= 6 ? 5 : 4;
            document.getElementById('en-inimigo').innerText = Math.max(0, enI - custo);
            danoFinal = custo === 5 ? 20 : 16;
            efeitoCanvas.params.desvio = Math.random() > 0.5 ? 'cima' : 'baixo';
            audioManager.tocarAtaque();
            txtCausa.innerText = `Fernandes acelerou uma carga nas Placas Paralelas em trajetória parabólica!`;
            adicionarLog(`Fernandes usou Placas Aceleradoras (${danoFinal} de dano).`, 'inimigo');
        }

        txtDano.innerHTML = danoFinal > 0
            ? `Dano Recebido: ${danoFinal} <img src="assets/atk.png" class="icone-hud" alt="Atk">`
            : `Escudo Ativo: ${Math.round(protecaoInimigo * 100)}% <img src="assets/dfs.png" class="icone-hud" alt="Def">`;
        txtFoco.innerHTML = `Ult: +1 <img src="assets/ult.png" class="icone-hud" alt="Ult">`;
    }

    if (protecaoJogador > 0 && danoFinal > 0) {
        danoFinal = Math.round(danoFinal * (1 - protecaoJogador));
        txtCausa.innerText += ` (Seu escudo mitigou o impacto!)`;
        txtDano.innerHTML = `Dano Recebido: ${danoFinal} <img src="assets/atk.png" class="icone-hud" alt="Atk">`;
        adicionarLog(`Seu Escudo Eletromagnético reduziu o dano inimigo para ${danoFinal}!`, 'neutro');
        protecaoJogador = 0;
    } else if (protecaoJogador > 0 && danoFinal === 0) {
        protecaoJogador = 0;
    }

    if (inimigoAtual.id === 'ohm' && isUlt) {
        tomouDanoUltOhm = true;
    }

    if (danoFinal > 0) {
        audioManager.tocarDano();
        const pvJogador = parseInt(document.getElementById('pv-jogador').innerText, 10) || 0;
        document.getElementById('pv-jogador').innerText = Math.max(0, pvJogador - danoFinal);
        criarTextoFlutuante("-" + danoFinal, true, "dano");

        if (isUlt) {
            criarCalloutTatico("SOBRECARGA INIMIGA!", true, "#e74c3c");
        }

        if (spriteJPeq && spriteJBody) {
            agendarTimerBatalha(() => {
                criarExplosaoParticulas(220, 275, isUlt ? '#ff3344' : '#f1c40f', isUlt ? 36 : 18);

                if (!isUlt && telaJogo) {
                    telaJogo.classList.add('shake-leve');
                    agendarTimerBatalha(() => telaJogo.classList.remove('shake-leve'), 300);
                }

                spriteJPeq.classList.add('sofrer-dano-peq-esq');
                spriteJBody.className = "sprite-grande sofrer-dano-gr-esq sprite-batalha-jogador";
                agendarTimerBatalha(() => {
                    spriteJPeq.classList.remove('sofrer-dano-peq-esq');
                    spriteJBody.className = "sprite-grande idle-esq sprite-batalha-jogador";
                }, 800);
            }, 400);
        }
    }

    painelFeedback.classList.remove('hidden');
    atualizarHUD();

    agendarTimerBatalha(() => {
        painelFeedback.classList.add('hidden');
        if (!verificarFimDeJogo()) passarTurno();
    }, 4500);
}

function passarTurno() {
    const textoFase = document.getElementById('fase-atual');

    if (turnoDoJogador) {
        turnoDoJogador = false;
        if (textoFase) {
            textoFase.innerText = `TURNO 0${numeroTurno} • VEZ DO OPONENTE`;
            textoFase.className = "texto-turno-inimigo";
        }
        if (telaJogo) telaJogo.classList.add('turno-inimigo-ativo');

        // Modificador de Arena para o Inimigo: Usina (2) dá +1 EN | Boreal (4) tira -1 EN
        const bonusEnArenaI = (estagioCenarioAtual === 2) ? 1 : ((estagioCenarioAtual === 4) ? -1 : 0);
        const enAtualI = parseInt(document.getElementById('en-inimigo').innerText, 10) || 0;
        document.getElementById('en-inimigo').innerText = Math.min(10, enAtualI + Math.max(1, 2 + bonusEnArenaI));

        mostrarSplash("TURNO DO INIMIGO", "#e74c3c");
        atualizarHUD();
        agendarTimerBatalha(() => jogadaDaIA(), 1500);
    } else {
        turnoDoJogador = true;
        faseAtual = 1;
        numeroTurno++;

        const boxBalao = document.getElementById('balao-dica-jogador');
        if (boxBalao) boxBalao.classList.add('hidden');
        if (timerTypewriterDica) clearInterval(timerTypewriterDica);

        if (textoFase) {
            textoFase.innerText = `TURNO 0${numeroTurno} • SUA VEZ`;
            textoFase.className = "texto-turno-jogador";
        }
        if (telaJogo) telaJogo.classList.remove('turno-inimigo-ativo');

        // Modificador de Arena para o Jogador: Usina (2) dá +1 EN (5 EN) | Boreal (4) tira -1 EN (3 EN)
        const bonusEnArenaJ = (estagioCenarioAtual === 2) ? 1 : ((estagioCenarioAtual === 4) ? -1 : 0);
        const ganhoEnTurno = Math.max(2, 4 + bonusEnArenaJ);
        const enAtual = parseInt(document.getElementById('en-jogador').innerText, 10) || 0;
        document.getElementById('en-jogador').innerText = Math.min(10, enAtual + ganhoEnTurno);

        mostrarSplash("SEU TURNO", "#4da6ff");
        atualizarHUD();

        if (inputsDinamicos) inputsDinamicos.innerHTML = '';

        const fasePrevisao = document.getElementById('fase-previsao');
        const faseConfiguracao = document.getElementById('fase-configuracao');
        if (fasePrevisao) fasePrevisao.classList.add('hidden');
        if (faseConfiguracao) faseConfiguracao.classList.remove('hidden');
    }
}

// ==========================================
// 6. MOTOR GRÁFICO (Canvas e Partículas)
// ==========================================
const canvas = document.getElementById('arenaCanvas');
const ctx = canvas ? canvas.getContext('2d') : null;

const imagensCenarios = {};
for (let i = 1; i <= 5; i++) {
    const img = new Image();
    img.src = estagiosCampanha[i].bg;
    imagensCenarios[i] = img;
}

let particulasImpacto = [];

function criarExplosaoParticulas(x, y, cor, quantidade = 22) {
    for (let i = 0; i < quantidade; i++) {
        const angulo = Math.random() * Math.PI * 2;
        const velocidade = 2 + Math.random() * 7;
        particulasImpacto.push({
            x: x,
            y: y,
            vx: Math.cos(angulo) * velocidade,
            vy: Math.sin(angulo) * velocidade - 1.5,
            tamanho: Math.random() > 0.4 ? 6 : 4,
            cor: Math.random() > 0.25 ? cor : '#ffffff',
            vida: 1.0,
            decaimento: 0.025 + Math.random() * 0.03
        });
    }
}

function atualizarEDesenharParticulas(contexto) {
    if (!contexto || particulasImpacto.length === 0) return;
    contexto.save();
    for (let i = particulasImpacto.length - 1; i >= 0; i--) {
        const p = particulasImpacto[i];
        if (!jogoPausado) {
            p.x += p.vx;
            p.y += p.vy;
            if (!p.semGravidade) p.vy += 0.18;
            p.vida -= p.decaimento;
        }

        if (p.vida <= 0) {
            particulasImpacto.splice(i, 1);
            continue;
        }

        contexto.globalAlpha = Math.max(0, p.vida);
        contexto.fillStyle = p.cor;
        contexto.shadowBlur = 8;
        contexto.shadowColor = p.cor;
        contexto.fillRect(Math.round(p.x), Math.round(p.y), p.tamanho, p.tamanho);
    }
    contexto.restore();
}

function criarParticulasAscendentes(x, y, cor = '#2ecc71', quantidade = 22) {
    for (let i = 0; i < quantidade; i++) {
        particulasImpacto.push({
            x: x + (Math.random() * 110 - 55),
            y: y + 40 - (Math.random() * 30),
            vx: (Math.random() - 0.5) * 1.2,
            vy: -2.2 - Math.random() * 3.5,
            tamanho: Math.random() > 0.4 ? 6 : 4,
            cor: Math.random() > 0.3 ? cor : '#ffffff',
            vida: 1.0,
            decaimento: 0.02 + Math.random() * 0.02,
            semGravidade: true
        });
    }
}

function aplicarEfeitoCuraVisual(isJogador) {
    if (audioManager.tocarCura) audioManager.tocarCura();
    const spriteBody = document.getElementById(isJogador ? 'sprite-jogador-body' : 'sprite-inimigo-body');
    const spritePeq = document.getElementById(isJogador ? 'sprite-jogador-peq' : 'sprite-inimigo-peq');
    const xAlvo = isJogador ? 220 : 740;

    criarParticulasAscendentes(xAlvo, 275, '#2ecc71', 26);
    criarCalloutTatico("CIRCUITO ESTABILIZADO!", isJogador, "#2ecc71");

    if (spritePeq) {
        spritePeq.classList.add('reacao-cura-peq');
        agendarTimerBatalha(() => spritePeq.classList.remove('reacao-cura-peq'), 1200);
    }

    if (spriteBody) {
        const classeCura = isJogador ? 'reacao-cura-esq' : 'reacao-cura-dir';
        const classeIdle = isJogador ? 'idle-esq' : 'idle-dir';
        const classePos = isJogador ? 'sprite-batalha-jogador' : 'sprite-batalha-inimigo';

        spriteBody.className = `sprite-grande ${classeCura} ${classePos}`;
        agendarTimerBatalha(() => {
            spriteBody.className = `sprite-grande ${classeIdle} ${classePos}`;
        }, 1200);
    }
}

let particulasAmbiente = [];

function inicializarClimaBioma() {
    particulasAmbiente = [];
    const qtd = 34;
    for (let i = 0; i < qtd; i++) {
        particulasAmbiente.push({
            x: Math.random() * 960,
            y: Math.random() * 525,
            velX: (Math.random() - 0.5) * 1.8,
            velY: (Math.random() - 0.5) * 1.8,
            tam: Math.random() > 0.5 ? 4 : 3,
            fase: Math.random() * Math.PI * 2
        });
    }
}

function desenharAtmosferaBioma(contexto) {
    if (!contexto || !canvas) return;
    contexto.save();

    const bioma = estagiosCampanha[estagioCenarioAtual] || estagiosCampanha[1];
    const tempo = obterTempoArena() / 1000;
    const corClima = bioma ? bioma.corTema : '#4da6ff';
    const tipoClima = bioma ? bioma.clima : 'ions';

    if (bioma) {
        contexto.fillStyle = bioma.overlayCor;
        contexto.fillRect(0, 0, canvas.width, canvas.height);
    }

    if (tipoClima === 'ions') {
        contexto.save();
        contexto.translate(canvas.width / 2, canvas.height / 2 - 20);
        for (let r = 1; r <= 2; r++) {
            const raioPulso = (r * 130) + Math.sin(tempo * 3 + r) * 12;
            contexto.beginPath();
            contexto.arc(0, 0, raioPulso, 0, Math.PI * 2);
            contexto.strokeStyle = `rgba(0, 229, 255, ${0.14 - r * 0.04})`;
            contexto.lineWidth = 3;
            contexto.stroke();
        }
        contexto.restore();

    } else if (tipoClima === 'fluxo') {
        contexto.save();
        contexto.beginPath();
        for (let x = 0; x <= canvas.width; x += 16) {
            const yOnda = 230 + Math.sin((x * 0.015) + (tempo * 3.5)) * 45;
            if (x === 0) contexto.moveTo(x, yOnda);
            else contexto.lineTo(x, yOnda);
        }
        contexto.strokeStyle = 'rgba(241, 196, 15, 0.22)';
        contexto.lineWidth = 3;
        contexto.shadowBlur = 12;
        contexto.shadowColor = '#f1c40f';
        contexto.stroke();
        contexto.restore();

    } else if (tipoClima === 'forja') {
        const gradForja = contexto.createLinearGradient(0, canvas.height - 180, 0, canvas.height);
        const alphaCalor = 0.18 + Math.sin(tempo * 4) * 0.07;
        gradForja.addColorStop(0, 'rgba(255, 82, 82, 0)');
        gradForja.addColorStop(1, `rgba(255, 82, 20, ${alphaCalor})`);
        contexto.fillStyle = gradForja;
        contexto.fillRect(0, canvas.height - 180, canvas.width, 180);

    } else if (tipoClima === 'aurora') {
        contexto.save();
        // Vinheta de Geada / Frio Criogênico nas bordas da Arena Boreal
        const gradGeada = contexto.createRadialGradient(
            canvas.width / 2, canvas.height / 2, 220,
            canvas.width / 2, canvas.height / 2, 540
        );
        gradGeada.addColorStop(0, 'rgba(24, 255, 255, 0)');
        gradGeada.addColorStop(1, `rgba(180, 245, 255, ${0.18 + Math.sin(tempo * 2) * 0.05})`);
        contexto.fillStyle = gradGeada;
        contexto.fillRect(0, 0, canvas.width, canvas.height);

        for (let faixa = 0; faixa < 2; faixa++) {
            contexto.beginPath();
            for (let x = 0; x <= canvas.width; x += 20) {
                const yAurora = 75 + faixa * 40 + Math.sin((x * 0.008) + tempo * 1.8 + faixa) * 24;
                if (x === 0) contexto.moveTo(x, yAurora);
                else contexto.lineTo(x, yAurora);
            }
            contexto.strokeStyle = faixa === 0 ? 'rgba(24, 255, 255, 0.26)' : 'rgba(105, 240, 174, 0.22)';
            contexto.lineWidth = 18;
            contexto.shadowBlur = 25;
            contexto.shadowColor = '#18ffff';
            contexto.stroke();
        }
        contexto.restore();

    } else if (tipoClima === 'plasma' && !jogoPausado) {
        if (Math.random() > 0.65) {
            contexto.save();
            let xRaio = 180 + Math.random() * 600;
            let yRaio = 40;
            contexto.beginPath();
            contexto.moveTo(xRaio, yRaio);
            for (let seg = 0; seg < 6; seg++) {
                xRaio += (Math.random() - 0.5) * 60;
                yRaio += 35 + Math.random() * 25;
                contexto.lineTo(xRaio, yRaio);
            }
            contexto.strokeStyle = Math.random() > 0.5 ? 'rgba(224, 64, 251, 0.55)' : 'rgba(0, 229, 255, 0.55)';
            contexto.lineWidth = 2.5;
            contexto.shadowBlur = 15;
            contexto.shadowColor = '#e040fb';
            contexto.stroke();
            contexto.restore();
        }
    }

    particulasAmbiente.forEach(p => {
        if (tipoClima === 'ions') {
            if (!jogoPausado) {
                p.x += 4.2;
                if (p.x > canvas.width) p.x = -20;
            }
            contexto.fillStyle = corClima;
            contexto.globalAlpha = 0.45;
            contexto.fillRect(p.x, p.y, 14, 2);
        } else if (tipoClima === 'fluxo') {
            if (!jogoPausado) {
                p.y -= 1.2;
                p.x += Math.sin(tempo * 2 + p.fase) * 1.1;
                if (p.y < 0) p.y = canvas.height;
            }
            contexto.fillStyle = corClima;
            contexto.globalAlpha = 0.45;
            contexto.fillRect(p.x, p.y, p.tam + 2, p.tam + 2);
        } else if (tipoClima === 'forja') {
            if (!jogoPausado) {
                p.y -= 2.0;
                p.x += Math.sin(tempo * 3 + p.fase) * 1.4;
                if (p.y < 0) { p.y = canvas.height; p.x = Math.random() * canvas.width; }
            }
            contexto.fillStyle = p.fase > 3 ? '#ff5252' : '#ffab00';
            contexto.globalAlpha = 0.65;
            contexto.fillRect(p.x, p.y, p.tam + 1, p.tam + 1);
        } else if (tipoClima === 'aurora') {
            if (!jogoPausado) {
                p.x += Math.cos(tempo + p.fase) * 0.8;
                p.y += 0.7;
                if (p.y > canvas.height) p.y = 0;
            }
            contexto.fillStyle = Math.sin(tempo + p.fase) > 0 ? '#18ffff' : '#69f0ae';
            contexto.globalAlpha = 0.45;
            contexto.fillRect(p.x, p.y, p.tam, p.tam);
        } else {
            if (!jogoPausado) {
                p.y -= 2.5;
                p.x += (Math.random() - 0.5) * 3.5;
                if (p.y < 0) p.y = canvas.height;
            }
            contexto.fillStyle = p.fase > 3 ? '#e040fb' : '#00e5ff';
            contexto.globalAlpha = 0.6;
            contexto.fillRect(p.x, p.y, p.tam + 2, p.tam + 2);
        }
    });

    contexto.restore();
}

function desenharArena() {
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const imgCenario = imagensCenarios[estagioCenarioAtual];
    if (imgCenario && imgCenario.complete && imgCenario.naturalWidth !== 0) {
        const tCam = obterTempoArena() / 1800;
        const escala = 1.035;
        const largAmpliada = canvas.width * escala;
        const altAmpliada = canvas.height * escala;
        const offsetX = -((largAmpliada - canvas.width) / 2) + Math.sin(tCam) * 10;
        const offsetY = -((altAmpliada - canvas.height) / 2) + Math.cos(tCam * 0.7) * 5;

        ctx.drawImage(imgCenario, offsetX, offsetY, largAmpliada, altAmpliada);
    } else {
        ctx.fillStyle = '#0d131a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    desenharAtmosferaBioma(ctx);
}

let ultimoFrameLoop = performance.now();

function loopAnimacao(agora = performance.now()) {
    const dtMs = Math.min(50, Math.max(4, agora - ultimoFrameLoop));
    ultimoFrameLoop = agora;

    desenharArena();
    if (typeof atualizarPreviaFisicaHD === 'function') atualizarPreviaFisicaHD();
    if (ctx) desenharEscudos(ctx);

    if (efeitoCanvas) {
        desenharEfeitosVisuais(ctx, efeitoCanvas);
        if (!jogoPausado) {
            efeitoCanvas.tempo += dtMs / 16.6667;
            if (efeitoCanvas.tempo > 130) efeitoCanvas = null;
        }
    }

    if (ctx) atualizarEDesenharParticulas(ctx);

    idLoopAnimacao = requestAnimationFrame(loopAnimacao);
}

function desenharEscudos(contexto) {
    const tempoGeral = obterTempoArena() / 25;
    if (protecaoJogador > 0) desenharEscudoFaraday(contexto, 220, 275, tempoGeral, '#4da6ff');
    if (protecaoInimigo > 0) desenharEscudoFaraday(contexto, 740, 275, tempoGeral, '#e74c3c');
}

function desenharEscudoFaraday(contexto, x, y, tempo, cor) {
    contexto.save();
    contexto.translate(x, y);
    for (let anel = 1; anel <= 3; anel++) {
        contexto.save();
        contexto.rotate(tempo * 0.05 * anel * (anel % 2 === 0 ? 1 : -1));
        contexto.strokeStyle = cor;
        contexto.lineWidth = 3;
        contexto.globalAlpha = 0.7;
        contexto.shadowBlur = 15;
        contexto.shadowColor = cor;
        contexto.beginPath();
        contexto.rect(-35 * anel, -35 * anel, 70 * anel, 70 * anel);
        contexto.stroke();
        contexto.restore();
    }
    contexto.beginPath();
    contexto.arc(0, 0, 20 + Math.sin(tempo * 0.1) * 5, 0, Math.PI * 2);
    contexto.fillStyle = `rgba(255, 255, 255, 0.2)`;
    contexto.shadowBlur = 20;
    contexto.shadowColor = cor;
    contexto.fill();
    contexto.restore();
}

function desenharEfeitosVisuais(contexto, efeito) {
    if (!contexto || !canvas) return;
    contexto.save();

    if (efeito.isUlt) {
        contexto.fillStyle = `rgba(255, 255, 255, ${Math.max(0, 0.6 - efeito.tempo / 60)})`;
        contexto.fillRect(0, 0, canvas.width, canvas.height);

        contexto.save();
        contexto.translate(canvas.width / 2, canvas.height / 2);
        contexto.beginPath();
        contexto.arc(0, 0, efeito.tempo * 12, 0, Math.PI * 2);
        contexto.strokeStyle = `hsla(${(efeito.tempo * 10) % 360}, 100%, 70%, ${Math.max(0, 1 - efeito.tempo / 100)})`;
        contexto.lineWidth = Math.max(1, 40 - (efeito.tempo / 3));
        contexto.shadowBlur = 50;
        contexto.shadowColor = contexto.strokeStyle;
        contexto.stroke();
        contexto.restore();
    }

    const xOrigem = efeito.isEnemy ? 740 : 220;
    const xDestino = efeito.isEnemy ? 220 : 740;
    const dirX = efeito.isEnemy ? -1 : 1;
    const yBase = 275;

    if (efeito.tipo === 'lorentz') {
        const direcao = (efeito.params.desvio === 'cima') ? -1 : 1;

        if (efeito.isUlt) {
            // =====================================================
            // ULT: TRILHO DE FORÇA (RAILGUN ELETROMAGNÉTICO)
            // =====================================================
            const alphaTrilho = Math.min(1, efeito.tempo / 12) * Math.max(0, 1 - Math.max(0, efeito.tempo - 95) / 30);
            const extensao = Math.min(1, efeito.tempo / 16);
            const xFimTrilho = xOrigem + (xDestino - xOrigem) * extensao;

            // 1. Trilhos paralelos energizados
            contexto.save();
            contexto.globalAlpha = alphaTrilho;
            [-26, 26].forEach(offsetY => {
                contexto.beginPath();
                contexto.moveTo(xOrigem, yBase + offsetY);
                contexto.lineTo(xFimTrilho, yBase + offsetY);
                contexto.strokeStyle = '#00e5ff';
                contexto.lineWidth = 4;
                contexto.shadowBlur = 18;
                contexto.shadowColor = '#00e5ff';
                contexto.stroke();

                contexto.beginPath();
                contexto.moveTo(xOrigem, yBase + offsetY);
                contexto.lineTo(xFimTrilho, yBase + offsetY);
                contexto.strokeStyle = '#ffffff';
                contexto.lineWidth = 1.5;
                contexto.stroke();
            });

            // Anéis aceleradores ao longo do trilho
            for (let a = 1; a <= 5; a++) {
                const frac = a / 6;
                if (frac > extensao) continue;
                const xAnel = xOrigem + (xDestino - xOrigem) * frac;
                contexto.beginPath();
                contexto.ellipse(xAnel, yBase, 7, 30, 0, 0, Math.PI * 2);
                contexto.strokeStyle = a % 2 === 0 ? '#f1c40f' : '#ff00ff';
                contexto.lineWidth = 2.5;
                contexto.shadowBlur = 14;
                contexto.shadowColor = contexto.strokeStyle;
                contexto.stroke();
            }
            contexto.restore();

            if (efeito.tempo < 26) {
                // Fase de carga no ponto de origem
                const raioCarga = 10 + (efeito.tempo * 1.1);
                contexto.save();
                contexto.beginPath();
                contexto.arc(xOrigem, yBase, raioCarga, 0, Math.PI * 2);
                contexto.fillStyle = 'rgba(0, 229, 255, 0.35)';
                contexto.strokeStyle = '#f1c40f';
                contexto.lineWidth = 3;
                contexto.shadowBlur = 25;
                contexto.shadowColor = '#00e5ff';
                contexto.fill();
                contexto.stroke();
                contexto.restore();
            } else {
                // Fase de disparo do canhão de plasma (sempre acerta xDestino)
                const tDisparo = efeito.tempo - 26;
                const progFeixe = Math.min(1, tDisparo / 16);
                const xPonta = xOrigem + (xDestino - xOrigem) * progFeixe;
                const fadeFeixe = Math.max(0, 1 - Math.max(0, tDisparo - 45) / 35);

                contexto.save();
                contexto.globalAlpha = fadeFeixe;

                // Aura externa magenta/dourada
                contexto.beginPath();
                contexto.moveTo(xOrigem, yBase);
                contexto.lineTo(xPonta, yBase);
                contexto.strokeStyle = '#ff00ff';
                contexto.lineWidth = 26 + Math.sin(efeito.tempo * 0.9) * 5;
                contexto.lineCap = 'round';
                contexto.shadowBlur = 35;
                contexto.shadowColor = '#ff00ff';
                contexto.stroke();

                // Camada intermediária ciano
                contexto.beginPath();
                contexto.moveTo(xOrigem, yBase);
                contexto.lineTo(xPonta, yBase);
                contexto.strokeStyle = '#00e5ff';
                contexto.lineWidth = 14;
                contexto.stroke();

                // Núcleo branco incandescente
                contexto.beginPath();
                contexto.moveTo(xOrigem, yBase);
                contexto.lineTo(xPonta, yBase);
                contexto.strokeStyle = '#ffffff';
                contexto.lineWidth = 6;
                contexto.stroke();

                // Explosão de impacto no inimigo
                if (progFeixe >= 1) {
                    const raioImp = Math.min(85, (tDisparo - 16) * 4.5);
                    contexto.beginPath();
                    contexto.arc(xDestino, yBase, raioImp, 0, Math.PI * 2);
                    contexto.strokeStyle = '#f1c40f';
                    contexto.lineWidth = Math.max(1, 8 - (tDisparo - 16) * 0.25);
                    contexto.shadowBlur = 25;
                    contexto.shadowColor = '#f1c40f';
                    contexto.stroke();
                }
                contexto.restore();
            }
        } else {
            // =====================================================
            // BÁSICA: DISPARO CURVO (ARCO MAGNÉTICO COM ACERTO GARANTIDO)
            // =====================================================
            const duracaoVoo = 46;
            const prog = Math.min(1, efeito.tempo / duracaoVoo);
            const alturaArco = 115;

            // 1. Linha-guia vetorial da curvatura magnética
            const alphaGuia = Math.max(0, 0.45 - Math.max(0, efeito.tempo - 45) / 50);
            contexto.save();
            contexto.globalAlpha = alphaGuia;
            contexto.beginPath();
            for (let s = 0; s <= 24; s++) {
                const f = s / 24;
                const gx = xOrigem + (xDestino - xOrigem) * f;
                const gy = yBase + direcao * Math.sin(f * Math.PI) * alturaArco;
                if (s === 0) contexto.moveTo(gx, gy);
                else contexto.lineTo(gx, gy);
            }
            contexto.strokeStyle = '#00e5ff';
            contexto.lineWidth = 2;
            contexto.setLineDash([7, 7]);
            contexto.lineDashOffset = -efeito.tempo * 2.5;
            contexto.stroke();
            contexto.setLineDash([]);
            contexto.restore();

            // 2. Rastro luminoso em fita acompanhando a curva até o inimigo
            if (efeito.tempo <= duracaoVoo + 22) {
                contexto.save();
                for (let i = 0; i < 18; i++) {
                    const tRastro = efeito.tempo - i * 1.1;
                    if (tRastro < 0 || tRastro > duracaoVoo) continue;
                    const pR = tRastro / duracaoVoo;
                    const xR = xOrigem + (xDestino - xOrigem) * pR;
                    const yR = yBase + direcao * Math.sin(pR * Math.PI) * alturaArco;
                    const raio = Math.max(2, 13 - i * 0.65);

                    contexto.beginPath();
                    contexto.arc(xR, yR, raio, 0, Math.PI * 2);
                    contexto.fillStyle = i < 3 ? '#ffffff' : (i % 2 === 0 ? '#00e5ff' : '#4da6ff');
                    contexto.globalAlpha = Math.max(0, 1 - i / 18);
                    contexto.shadowBlur = i === 0 ? 28 : 10;
                    contexto.shadowColor = '#00e5ff';
                    contexto.fill();
                }

                // 3. Núcleo da partícula carregada com anéis orbitais girando
                if (prog < 1) {
                    const xAtual = xOrigem + (xDestino - xOrigem) * prog;
                    const yAtual = yBase + direcao * Math.sin(prog * Math.PI) * alturaArco;

                    contexto.globalAlpha = 1;
                    contexto.translate(xAtual, yAtual);
                    contexto.rotate(efeito.tempo * 0.25);

                    contexto.beginPath();
                    contexto.ellipse(0, 0, 20, 8, 0, 0, Math.PI * 2);
                    contexto.strokeStyle = '#f1c40f';
                    contexto.lineWidth = 2;
                    contexto.shadowBlur = 15;
                    contexto.shadowColor = '#f1c40f';
                    contexto.stroke();

                    contexto.beginPath();
                    contexto.ellipse(0, 0, 8, 20, 0, 0, Math.PI * 2);
                    contexto.strokeStyle = '#00e5ff';
                    contexto.stroke();
                }
                contexto.restore();
            }

            // 4. Onda de choque circular quando a partícula acerta o inimigo
            if (efeito.tempo >= duracaoVoo) {
                const tImp = efeito.tempo - duracaoVoo;
                const alphaImp = Math.max(0, 1 - tImp / 26);
                if (alphaImp > 0) {
                    contexto.save();
                    contexto.globalAlpha = alphaImp;
                    contexto.beginPath();
                    contexto.arc(xDestino, yBase, 14 + tImp * 3.2, 0, Math.PI * 2);
                    contexto.strokeStyle = '#00e5ff';
                    contexto.lineWidth = Math.max(1, 6 - tImp * 0.2);
                    contexto.shadowBlur = 22;
                    contexto.shadowColor = '#00e5ff';
                    contexto.stroke();

                    contexto.beginPath();
                    contexto.arc(xDestino, yBase, 6 + tImp * 1.8, 0, Math.PI * 2);
                    contexto.strokeStyle = '#f1c40f';
                    contexto.lineWidth = 2.5;
                    contexto.stroke();
                    contexto.restore();
                }
            }
        }
        
        } else if (efeito.tipo === 'faraday') {
        // =====================================================
        // FARADAY: ESPIRA DE LENZ (BÁSICA) & GERADOR MANUAL (ULT)
        // =====================================================
        const corBase = efeito.isUlt ? '#00e5ff' : '#f1c40f';
        const corSec = efeito.isUlt ? '#ff00ff' : '#2ecc71';
        const duracao = 52;
        const prog = Math.min(1, efeito.tempo / duracao);
        const xAtual = xOrigem + (xDestino - xOrigem) * prog;

        // Onda senoidal de fluxo magnético acompanhando a espira
        contexto.save();
        contexto.globalAlpha = Math.max(0, 0.75 - Math.max(0, efeito.tempo - 55) / 40);
        contexto.beginPath();
        for (let s = 0; s <= 28; s++) {
            const frac = s / 28;
            if (frac > prog) break;
            const px = xOrigem + (xDestino - xOrigem) * frac;
            const py = yBase + Math.sin(frac * Math.PI * 5 - efeito.tempo * 0.35) * (efeito.isUlt ? 34 : 20);
            if (s === 0) contexto.moveTo(px, py);
            else contexto.lineTo(px, py);
        }
        contexto.strokeStyle = corSec;
        contexto.lineWidth = efeito.isUlt ? 4 : 2.5;
        contexto.shadowBlur = 18;
        contexto.shadowColor = corSec;
        contexto.stroke();
        contexto.restore();

        // Espira quadrada/circular girando em alta velocidade até o alvo
        if (efeito.tempo <= duracao + 18) {
            contexto.save();
            contexto.translate(xAtual, yBase);
            const qtdAneis = efeito.isUlt ? 4 : 3;
            for (let anel = 1; anel <= qtdAneis; anel++) {
                contexto.save();
                contexto.rotate(efeito.tempo * (efeito.isUlt ? 0.16 : 0.09) * anel * (anel % 2 === 0 ? 1 : -1));
                contexto.strokeStyle = anel % 2 === 0 ? corSec : corBase;
                contexto.lineWidth = efeito.isUlt ? 4 : 2.5;
                contexto.shadowBlur = 20;
                contexto.shadowColor = contexto.strokeStyle;
                contexto.globalAlpha = Math.max(0, 1 - Math.max(0, efeito.tempo - duracao) / 18);
                contexto.beginPath();
                contexto.rect(-18 * anel, -18 * anel, 36 * anel, 36 * anel);
                contexto.stroke();
                contexto.restore();
            }
            contexto.beginPath();
            contexto.arc(0, 0, efeito.isUlt ? 16 : 10, 0, Math.PI * 2);
            contexto.fillStyle = '#ffffff';
            contexto.shadowBlur = 28;
            contexto.shadowColor = corBase;
            contexto.fill();
            contexto.restore();
        }

        // Explosão indutiva no impacto
        if (efeito.tempo >= duracao) {
            const tImp = efeito.tempo - duracao;
            const alphaImp = Math.max(0, 1 - tImp / 28);
            if (alphaImp > 0) {
                contexto.save();
                contexto.globalAlpha = alphaImp;
                contexto.beginPath();
                contexto.arc(xDestino, yBase, 16 + tImp * 3.4, 0, Math.PI * 2);
                contexto.strokeStyle = corBase;
                contexto.lineWidth = Math.max(1, 7 - tImp * 0.22);
                contexto.shadowBlur = 24;
                contexto.shadowColor = corBase;
                contexto.stroke();
                contexto.restore();
            }
        }

    } else if (efeito.tipo === 'ampere') {
        // =====================================================
        // AMPÈRE: SOLENOIDE MAGNÉTICO (BÁSICA) & INVERSÃO POLAR (ULT)
        // =====================================================
        const corPrimaria = efeito.isUlt ? '#ff00ff' : '#ff5252';
        const corSecundaria = efeito.isUlt ? '#00e5ff' : '#ffab00';
        const duracao = 48;
        const prog = Math.min(1, efeito.tempo / duracao);
        const xAtual = xOrigem + (xDestino - xOrigem) * prog;

        // 1. Espiras do solenoide em perspectiva avançando pelo campo
        contexto.save();
        const alphaSol = Math.max(0, 1 - Math.max(0, efeito.tempo - 65) / 35);
        contexto.globalAlpha = alphaSol;
        const qtdEspiras = efeito.isUlt ? 9 : 6;
        for (let e = 0; e < qtdEspiras; e++) {
            const frac = (e + 1) / (qtdEspiras + 1);
            if (frac > prog) continue;
            const xEsp = xOrigem + (xDestino - xOrigem) * frac;
            const pulsoR = Math.sin(efeito.tempo * 0.3 + e) * 6;

            contexto.beginPath();
            contexto.ellipse(xEsp, yBase, 12, (efeito.isUlt ? 54 : 38) + pulsoR, 0, 0, Math.PI * 2);
            contexto.strokeStyle = e % 2 === 0 ? corPrimaria : corSecundaria;
            contexto.lineWidth = efeito.isUlt ? 4.5 : 3;
            contexto.shadowBlur = 22;
            contexto.shadowColor = contexto.strokeStyle;
            contexto.stroke();
        }

        // 2. Núcleo de fluxo central atravessando as espiras
        contexto.beginPath();
        contexto.moveTo(xOrigem, yBase);
        contexto.lineTo(xAtual, yBase);
        contexto.strokeStyle = corPrimaria;
        contexto.lineWidth = efeito.isUlt ? 16 : 8;
        contexto.lineCap = 'round';
        contexto.shadowBlur = 28;
        contexto.shadowColor = corPrimaria;
        contexto.stroke();

        contexto.beginPath();
        contexto.moveTo(xOrigem, yBase);
        contexto.lineTo(xAtual, yBase);
        contexto.strokeStyle = '#ffffff';
        contexto.lineWidth = efeito.isUlt ? 5 : 2.5;
        contexto.stroke();
        contexto.restore();

        // 3. Colapso magnético no alvo
        if (efeito.tempo >= duracao) {
            const tImp = efeito.tempo - duracao;
            const alphaImp = Math.max(0, 1 - tImp / 30);
            if (alphaImp > 0) {
                contexto.save();
                contexto.globalAlpha = alphaImp;
                contexto.beginPath();
                contexto.ellipse(xDestino, yBase, 20 + tImp * 2.2, 40 + tImp * 3.5, 0, 0, Math.PI * 2);
                contexto.strokeStyle = corPrimaria;
                contexto.lineWidth = Math.max(1, 8 - tImp * 0.25);
                contexto.shadowBlur = 26;
                contexto.shadowColor = corPrimaria;
                contexto.stroke();
                contexto.restore();
            }
        }

    } else if (efeito.tipo === 'wilhelm') {
        // =====================================================
        // WILHELM: BÚSSOLA DE WEBER (BÁSICA) & POLOS OPOSTOS (ULT)
        // =====================================================
        const corNorte = efeito.isUlt ? '#ff00ff' : '#ff3344';
        const corSul = efeito.isUlt ? '#00ffff' : '#00e5ff';
        const duracao = 44;
        const prog = Math.min(1, efeito.tempo / duracao);

        // 1. Mira de triangulação de bússola travando no alvo
        const alphaMira = Math.min(1, efeito.tempo / 10) * Math.max(0, 1 - Math.max(0, efeito.tempo - 70) / 30);
        contexto.save();
        contexto.globalAlpha = alphaMira;
        contexto.translate(xDestino, yBase);
        contexto.rotate(efeito.tempo * (efeito.isUlt ? 0.14 : 0.07));
        const raioMira = Math.max(28, 85 - efeito.tempo * 1.4);
        contexto.beginPath();
        contexto.arc(0, 0, raioMira, 0, Math.PI * 2);
        contexto.strokeStyle = corSul;
        contexto.lineWidth = 2.5;
        contexto.setLineDash([10, 6]);
        contexto.shadowBlur = 16;
        contexto.shadowColor = corSul;
        contexto.stroke();
        contexto.setLineDash([]);

        // Ponteiros Norte/Sul da bússola
        contexto.beginPath();
        contexto.moveTo(-raioMira - 10, 0); contexto.lineTo(raioMira + 10, 0);
        contexto.moveTo(0, -raioMira - 10); contexto.lineTo(0, raioMira + 10);
        contexto.strokeStyle = corNorte;
        contexto.lineWidth = 2;
        contexto.stroke();
        contexto.restore();

        // 2. Feixes dipolares entrelaçados em dupla hélice (Norte e Sul)
        const alphaFeixe = Math.max(0, 1 - Math.max(0, efeito.tempo - 65) / 35);
        contexto.save();
        contexto.globalAlpha = alphaFeixe;
        [
            { cor: corSul, fase: 0 },
            { cor: corNorte, fase: Math.PI }
        ].forEach(feixe => {
            contexto.beginPath();
            const passos = 26;
            for (let s = 0; s <= passos; s++) {
                const frac = s / passos;
                if (frac > prog) break;
                const px = xOrigem + (xDestino - xOrigem) * frac;
                const amp = Math.sin(frac * Math.PI) * (efeito.isUlt ? 42 : 26);
                const py = yBase + Math.sin(frac * Math.PI * 4 - efeito.tempo * 0.35 + feixe.fase) * amp;
                if (s === 0) contexto.moveTo(px, py);
                else contexto.lineTo(px, py);
            }
            contexto.strokeStyle = feixe.cor;
            contexto.lineWidth = efeito.isUlt ? 7 : 4;
            contexto.lineCap = 'round';
            contexto.shadowBlur = 24;
            contexto.shadowColor = feixe.cor;
            contexto.stroke();

            contexto.strokeStyle = '#ffffff';
            contexto.lineWidth = 1.5;
            contexto.stroke();
        });
        contexto.restore();

    } else if (efeito.tipo === 'ohm') {
        // =====================================================
        // OHM: ARCO DE RESISTÊNCIA (BÁSICA) & CURTO-CIRCUITO (ULT)
        // =====================================================
        const corRaio = efeito.isUlt ? '#00e5ff' : '#f1c40f';
        const corSec = efeito.isUlt ? '#ff00ff' : '#ffffff';
        const duracao = 38;
        const prog = Math.min(1, efeito.tempo / duracao);
        const alphaRaio = Math.max(0, 1 - Math.max(0, efeito.tempo - 55) / 35);
        const qtdRaios = efeito.isUlt ? 4 : 2;

        contexto.save();
        contexto.globalAlpha = alphaRaio;
        contexto.lineCap = 'round';
        contexto.lineJoin = 'miter';

        // Descargas elétricas ramificadas em alta tensão
        for (let r = 0; r < qtdRaios; r++) {
            contexto.beginPath();
            contexto.moveTo(xOrigem, yBase);
            const segs = 14;
            const maxSeg = Math.max(1, Math.floor(segs * prog));
            for (let i = 1; i <= maxSeg; i++) {
                const frac = i / segs;
                const px = xOrigem + (xDestino - xOrigem) * frac;
                const amp = Math.sin(frac * Math.PI) * (efeito.isUlt ? 48 : 30);
                const jitter = (i === segs) ? 0 : Math.sin(efeito.tempo * 1.1 + i * 2.7 + r * 1.9) * amp;
                contexto.lineTo(px, yBase + jitter);
            }
            contexto.shadowBlur = 35;
            contexto.shadowColor = corRaio;
            contexto.lineWidth = r === 0 ? (efeito.isUlt ? 11 : 6) : (efeito.isUlt ? 5 : 3);
            contexto.strokeStyle = r === 0 ? corRaio : corSec;
            contexto.stroke();

            if (r === 0) {
                contexto.lineWidth = 2.5;
                contexto.strokeStyle = '#ffffff';
                contexto.stroke();
            }
        }

        // Esfera de sobrecarga no ponto de impacto
        if (prog >= 1) {
            const tImp = efeito.tempo - duracao;
            const raioChoque = Math.min(75, 18 + tImp * 2.5);
            contexto.beginPath();
            contexto.arc(xDestino, yBase, raioChoque, 0, Math.PI * 2);
            contexto.strokeStyle = corRaio;
            contexto.lineWidth = Math.max(1, 6 - tImp * 0.2);
            contexto.stroke();
        }
        contexto.restore();

        } else if (efeito.tipo === 'fernandes') {
        const direcao = (efeito.params.desvio === 'cima') ? -1 : 1;
        const corPrincipal = efeito.isUlt ? '#f1c40f' : '#2ecc71';
        const corSecundaria = efeito.isUlt ? '#00e5ff' : '#a8ffcb';

        const alphaPlacas = Math.min(1, efeito.tempo / 14) * Math.max(0, 1 - Math.max(0, efeito.tempo - 95) / 30);
        const abertura = Math.min(1, efeito.tempo / 16);
        const largPlaca = 260 * abertura;
        const xPlaca = 480 - largPlaca / 2;
        const pulso = Math.sin(efeito.tempo * 0.35) * 4;

        contexto.save();
        contexto.globalAlpha = alphaPlacas;

        const qtdLinhas = 7;
        contexto.strokeStyle = corPrincipal;
        contexto.lineWidth = efeito.isUlt ? 2.5 : 1.5;
        contexto.setLineDash([8, 8]);
        contexto.lineDashOffset = -efeito.tempo * (direcao * 2.5);
        for (let l = 1; l <= qtdLinhas; l++) {
            const xL = xPlaca + (largPlaca / (qtdLinhas + 1)) * l;
            contexto.beginPath();
            contexto.moveTo(xL, 175);
            contexto.lineTo(xL, 375);
            contexto.stroke();
        }
        contexto.setLineDash([]);

        contexto.fillStyle = efeito.isUlt ? 'rgba(241, 196, 15, 0.35)' : 'rgba(46, 204, 113, 0.32)';
        contexto.strokeStyle = corPrincipal;
        contexto.lineWidth = 3;
        contexto.shadowBlur = 16 + pulso;
        contexto.shadowColor = corPrincipal;
        contexto.fillRect(xPlaca, 162, largPlaca, 12);
        contexto.strokeRect(xPlaca, 162, largPlaca, 12);
        contexto.fillRect(xPlaca, 376, largPlaca, 12);
        contexto.strokeRect(xPlaca, 376, largPlaca, 12);
        contexto.restore();

        if (efeito.isUlt) {
            if (efeito.tempo < 35) {
                const intensidade = efeito.tempo / 35;
                for (let a = 0; a < 4; a++) {
                    contexto.beginPath();
                    const xArco = 380 + Math.random() * 200;
                    contexto.moveTo(xArco, 174);
                    contexto.lineTo(xArco + (Math.random() - 0.5) * 40, 275);
                    contexto.lineTo(xArco + (Math.random() - 0.5) * 20, 376);
                    contexto.strokeStyle = a % 2 === 0 ? '#f1c40f' : '#ffffff';
                    contexto.lineWidth = 2 + intensidade * 3;
                    contexto.shadowBlur = 20;
                    contexto.shadowColor = '#f1c40f';
                    contexto.stroke();
                }
            } else {
                const tDesc = efeito.tempo - 35;
                const prog = Math.min(1, tDesc / 28);
                const xAtualFim = xOrigem + (xDestino - xOrigem) * prog;

                for (let f = 0; f < 3; f++) {
                    contexto.beginPath();
                    contexto.moveTo(xOrigem, yBase);
                    const segs = 12;
                    for (let s = 1; s <= segs; s++) {
                        const frac = s / segs;
                        const px = xOrigem + (xAtualFim - xOrigem) * frac;
                        const jitter = (s === segs) ? 0 : Math.sin(efeito.tempo * 0.9 + s * 2.1 + f) * (24 - f * 5);
                        contexto.lineTo(px, yBase + jitter);
                    }
                    contexto.strokeStyle = f === 0 ? '#ffffff' : (f === 1 ? '#f1c40f' : '#2ecc71');
                    contexto.lineWidth = f === 0 ? 3 : (9 - f * 2);
                    contexto.shadowBlur = 28;
                    contexto.shadowColor = '#f1c40f';
                    contexto.stroke();
                }
            }
        } else {
            for (let i = 0; i < 22; i++) {
                const t = Math.max(0, efeito.tempo - i);
                if (t === 0) continue;
                const progresso = Math.min(1, t / 68);
                const xRastro = xOrigem + (xDestino - xOrigem) * progresso;
                const curva = progresso < 0.2 ? 0 : Math.pow((progresso - 0.2) / 0.8, 2);
                const yRastro = yBase + direcao * curva * 92;

                contexto.beginPath();
                contexto.arc(xRastro, yRastro, Math.max(2, 11 - i * 0.42), 0, Math.PI * 2);
                contexto.fillStyle = i < 3 ? '#ffffff' : (i % 2 === 0 ? corPrincipal : corSecundaria);
                contexto.globalAlpha = Math.max(0, 1 - i / 22);
                contexto.shadowBlur = i === 0 ? 24 : 10;
                contexto.shadowColor = corPrincipal;
                contexto.fill();
            }
            contexto.globalAlpha = 1.0;
        }
    }
    contexto.restore();
}

// CONTROLES DE PAUSA REAL (INTEGRADOS NO MODAL)

const modalPausa = document.getElementById('modal-pausa');
const tituloModalPausa = document.getElementById('titulo-modal-pausa');
const btnRetomar = document.getElementById('btn-retomar');
const btnModalRecomecar = document.getElementById('btn-modal-recomecar');
const menuPausaOpcoes = document.getElementById('menu-pausa-opcoes');
const pausaConfigOpcoes = document.getElementById('pausa-config-opcoes');
const confirmacaoSair = document.getElementById('confirmacao-sair');
const btnModalSair = document.getElementById('btn-modal-sair');
const btnConfirmaSairSim = document.getElementById('btn-confirma-sair-sim');
const btnConfirmaSairNao = document.getElementById('btn-confirma-sair-nao');
const btnPausa = document.getElementById('btn-pausa');

function abrirModalPausaPadrao() {
    definirEstadoPausa(true);
    atualizarBotoesAudioUI();
    if (tituloModalPausa) tituloModalPausa.innerText = "JOGO PAUSADO";
    if (menuPausaOpcoes) menuPausaOpcoes.classList.remove('hidden');
    if (pausaConfigOpcoes) pausaConfigOpcoes.classList.add('hidden');
    if (confirmacaoSair) confirmacaoSair.classList.add('hidden');
    if (modalPausa) modalPausa.classList.remove('hidden');
}

if (btnPausa) {
    btnPausa.addEventListener('click', () => {
        audioManager.tocarClique();
        abrirModalPausaPadrao();
    });
}

if (btnRetomar) {
    btnRetomar.addEventListener('click', () => {
        audioManager.tocarClique();
        definirEstadoPausa(false);
        if (modalPausa) modalPausa.classList.add('hidden');
    });
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && telaJogo && !telaJogo.classList.contains('hidden')) {
        audioManager.tocarClique();
        if (!jogoPausado) {
            abrirModalPausaPadrao();
        } else {
            definirEstadoPausa(false);
            if (modalPausa) modalPausa.classList.add('hidden');
        }
    }
});

function recomecarPartida() {
    if (modalPausa) modalPausa.classList.add('hidden');
    definirEstadoPausa(false);
    if (jogadorAtual) iniciarBatalha(jogadorAtual);
}

if (btnModalRecomecar) {
    btnModalRecomecar.addEventListener('click', () => {
        audioManager.tocarClique();
        recomecarPartida();
    });
}

if (btnModalSair) {
    btnModalSair.addEventListener('click', () => {
        audioManager.tocarClique();
        if (tituloModalPausa) tituloModalPausa.innerText = "SAIR DA PARTIDA?";
        if (menuPausaOpcoes) menuPausaOpcoes.classList.add('hidden');
        if (pausaConfigOpcoes) pausaConfigOpcoes.classList.add('hidden');
        if (confirmacaoSair) confirmacaoSair.classList.remove('hidden');
    });
}

if (btnConfirmaSairNao) {
    btnConfirmaSairNao.addEventListener('click', () => {
        audioManager.tocarClique();
        if (tituloModalPausa) tituloModalPausa.innerText = "JOGO PAUSADO";
        if (confirmacaoSair) confirmacaoSair.classList.add('hidden');
        if (menuPausaOpcoes) menuPausaOpcoes.classList.remove('hidden');
        if (pausaConfigOpcoes) pausaConfigOpcoes.classList.remove('hidden');
    });
}

if (btnConfirmaSairSim) {
    btnConfirmaSairSim.addEventListener('click', () => {
        audioManager.tocarClique();
        if (confirmacaoSair) confirmacaoSair.classList.add('hidden');
        sairParaMenu();
    });
}

function sairParaMenu() {
    limparTimersBatalha();
    pararLoopAnimacaoArena();
    definirEstadoPausa(false);
    if (audioManager.pararDublagem) audioManager.pararDublagem();

    const splash = document.getElementById('splash-turno');
    if (splash) {
        splash.classList.remove('animar-splash');
        splash.classList.add('hidden');
    }

    if (modalPausa) modalPausa.classList.add('hidden');
    if (telaJogo) telaJogo.classList.add('hidden');
    if (telaFimJogo) telaFimJogo.classList.add('hidden');
    if (telaInicio) telaInicio.classList.remove('hidden');
    atualizarContadoresMenuInicio();
    if (audioManager.musicaAtivada) audioManager.iniciarBGM();
}

function voltarParaMenuDoFim() {
    audioManager.tocarClique();
    sairParaMenu();
}

// MODO CAMPANHA

let faseSelecionadaNoMapa = 1;

function abrirModoCampanha() {
    if (telaInicio) telaInicio.classList.add('hidden');
    const telaCampanha = document.getElementById('tela-campanha');
    if (telaCampanha) telaCampanha.classList.remove('hidden');
    faseSelecionadaNoMapa = progressoCampanhaSalvo.faseMax;
    renderizarMapaCampanhaArcade();
}

const coordenadasPedestaisMapa = {
    1: { left: '18.0%', top: '71.2%' },
    2: { left: '35.0%', top: '46.5%' },
    3: { left: '50.0%', top: '71.2%' },
    4: { left: '66.3%', top: '46.5%' },
    5: { left: '82.6%', top: '71.2%' }
};

function atualizarContadoresMenuInicio() {
    const elEstrelas = document.getElementById('menu-contador-estrelas');
    const elConquistas = document.getElementById('menu-contador-conquistas');

    if (elEstrelas) {
        let totalEstrelas = 0;
        for (let f = 1; f <= 5; f++) {
            totalEstrelas += (progressoCampanhaSalvo.estrelas[f] || 0);
        }
        elEstrelas.innerText = `${totalEstrelas} / 15`;
    }

    if (elConquistas) {
        const totalDesbloqueadas = Object.keys(conquistasSalvas).filter(k => conquistasSalvas[k]).length;
        elConquistas.innerText = `${totalDesbloqueadas} / 6`;
    }
}

setTimeout(atualizarContadoresMenuInicio, 150);

function gerarEstrelasImgHTML(qtdAtivas, classeTamanho = 'estrela-png-pedestal') {
    let html = '';
    for (let s = 1; s <= 3; s++) {
        const estado = s <= qtdAtivas ? 'on' : 'off';
        html += `<img src="assets/icon_estrelas.png" class="estrela-icone-png ${classeTamanho} ${estado}" alt="Estrela">`;
    }
    return html;
}

function renderizarMapaCampanhaArcade() {
    const gridContainer = document.getElementById('grid-fases-campanha');
    if (!gridContainer) return;
    gridContainer.innerHTML = '';

    const camadaEfeitos = document.createElement('div');
    camadaEfeitos.className = 'camada-efeitos-mapa-vivo';
    camadaEfeitos.innerHTML = `
        <div class="scanner-holografico-mapa"></div>
        <div class="fx-estrutura fx-vortice-ciclotron"></div>
        <div class="fx-estrutura fx-turbinas-usina"></div>
        <div class="fx-estrutura fx-calor-forja">
            <span class="brasa-mapa b1"></span>
            <span class="brasa-mapa b2"></span>
            <span class="brasa-mapa b3"></span>
        </div>
        <div class="fx-estrutura fx-aurora-boreal"></div>
        <div class="fx-estrutura fx-plasma-nucleo">
            <div class="onda-plasma-mapa o1"></div>
            <div class="onda-plasma-mapa o2"></div>
        </div>
        <span class="particula-mapa p1"></span>
        <span class="particula-mapa p2"></span>
        <span class="particula-mapa p3"></span>
        <span class="particula-mapa p4"></span>
        <span class="particula-mapa p5"></span>
        <span class="particula-mapa p6"></span>
    `;
    gridContainer.appendChild(camadaEfeitos);

    for (let i = 1; i <= 5; i++) {
        const idBoss = ordemChefesCampanha[i - 1];
        const dadosBoss = guardioesData.find(g => g.id === idBoss) || { nome: idBoss, retrato: `assets/${idBoss}.png` };
        const bioma = estagiosCampanha[i] || estagiosCampanha[1];
        const coord = coordenadasPedestaisMapa[i];
        const estaBloqueado = i > progressoCampanhaSalvo.faseMax;
        const estrelasFase = progressoCampanhaSalvo.estrelas[i] || 0;

        const node = document.createElement('div');
        node.className = `node-fase-card node-pedestal-mapa ${estaBloqueado ? 'bloqueado' : ''} ${i === 5 ? 'chefe' : ''} ${i === faseSelecionadaNoMapa ? 'selecionado' : ''}`;
        node.style.left = coord.left;
        node.style.top = coord.top;
        node.style.setProperty('--cor-setor', bioma.corTema);

        node.innerHTML = `
            <div class="anel-energia-pedestal"></div>
            <div class="avatar-container-node">
                <img src="${dadosBoss.retrato}" class="avatar-node-fase" alt="${dadosBoss.nome}">
                ${estaBloqueado ? '<img src="assets/cadeado.png" class="cadeado-overlay" alt="Bloqueado">' : ''}
            </div>
            <div class="placa-info-pedestal">
                <span class="numero-node">0${i}. ${dadosBoss.nome.toUpperCase()}</span>
                <div class="mini-estrelas-pedestal">
                    ${gerarEstrelasImgHTML(estrelasFase, 'estrela-png-pedestal')}
                </div>
            </div>
        `;

        if (!estaBloqueado) {
            node.addEventListener('click', () => {
                audioManager.tocarClique();
                faseSelecionadaNoMapa = i;
                renderizarMapaCampanhaArcade();
            });
        }

        gridContainer.appendChild(node);
    }

    const icoEstrela = `<img src="assets/icon_estrelas.png" class="estrela-icone-png estrela-png-legenda on" alt="★">`;
    const badgeEstrelasMapa = document.createElement('div');
    badgeEstrelasMapa.className = 'detalhe-estrelas-mapa-inferior';
    badgeEstrelasMapa.innerHTML = `
        <span class="grupo-legenda-estrela">${icoEstrela} Vencer</span>
        <span class="sep-estrela-mapa">•</span>
        <span class="grupo-legenda-estrela">${icoEstrela}${icoEstrela} ≥ 50% PV</span>
        <span class="sep-estrela-mapa">•</span>
        <span class="grupo-legenda-estrela">${icoEstrela}${icoEstrela}${icoEstrela} ≥ 85% PV</span>
    `;
    gridContainer.appendChild(badgeEstrelasMapa);

    atualizarPreviewFaseCampanha();
}

function atualizarPreviewFaseCampanha() {
    const idBoss = ordemChefesCampanha[faseSelecionadaNoMapa - 1];
    const dadosBoss = guardioesData.find(g => g.id === idBoss) || { nome: idBoss, retrato: `assets/${idBoss}.png` };
    const bioma = estagiosCampanha[faseSelecionadaNoMapa] || estagiosCampanha[1];

    const painelPreview = document.getElementById('painel-preview-fase');
    const txtNome = document.getElementById('preview-nome-fase');
    const txtDesc = document.getElementById('preview-desc-fase');

    if (painelPreview) {
        painelPreview.style.setProperty('--cor-setor-preview', bioma.corTema);
    }

    const partesResumo = (bioma.efeitoResumo || "").split('|');
    const txtBonusLimpo = (partesResumo[0] || "").replace(/Bônus:\s*/i, '').trim();
    const txtNerfLimpo = (partesResumo[1] || "").replace(/Penalidade:\s*/i, '').trim();
    const simboloSentido = bioma.sentido === 'entrando' ? '⊗ Entrando' : '⊙ Saindo';

    if (txtNome) {
        txtNome.innerHTML = `
            <div class="cabecalho-dossie-setor">
                <div class="dossie-setor-identidade">
                    <img src="${dadosBoss.retrato}" alt="${dadosBoss.nome}" class="mini-avatar-dossie-setor">
                    <span style="color:${bioma.corTema};">SETOR 0${faseSelecionadaNoMapa}: ${bioma.nomeCurto.toUpperCase()}</span>
                    <span class="sep-dossie-chefe">•</span>
                    <span class="nome-chefe-dossie">CHEFE: ${dadosBoss.nome.toUpperCase()}</span>
                </div>
                <span class="badge-condicao-setor" style="color:${bioma.corTema};">${bioma.efeitoTitulo || 'ANOMALIA ATIVA'}</span>
            </div>
        `;
    }

    if (txtDesc) {
        txtDesc.innerHTML = `
            <div class="preview-fase-simplificado">
                <p class="lore-bioma-mapa">${bioma.lore}</p>
                <div class="barra-telemetria-unificada-mapa">
                    <div class="celula-telemetria-mapa chip-campo">
                        <span class="tag-label-telemetria campo">CAMPO</span>
                        <span>B = ${bioma.campoB} T (${simboloSentido})</span>
                    </div>
                    <div class="celula-telemetria-mapa chip-bonus">
                        <span class="tag-label-telemetria bonus">BÔNUS</span>
                        <span>${txtBonusLimpo}</span>
                    </div>
                    <div class="celula-telemetria-mapa chip-nerf">
                        <span class="tag-label-telemetria nerf">PENALIDADE</span>
                        <span>${txtNerfLimpo}</span>
                    </div>
                </div>
            </div>
        `;
    }
}

const btnIniciarFase = document.getElementById('btn-iniciar-fase-selecionada');
if (btnIniciarFase) {
    btnIniciarFase.addEventListener('click', () => {
        if (faseSelecionadaNoMapa > progressoCampanhaSalvo.faseMax) return;
        audioManager.tocarClique();
        modoCampanhaAtivo = true;
        faseAtualCampanha = faseSelecionadaNoMapa;

        renderizarSelecao();
        document.getElementById('tela-campanha').classList.add('hidden');
        if (telaSelecao) telaSelecao.classList.remove('hidden');
    });
}

function obterInimigoCampanha(jogadorId) {
    const idInimigoFixo = ordemChefesCampanha[faseAtualCampanha - 1];
    if (idInimigoFixo === jogadorId) {
        const alternatives = guardioesData.filter(g => g.id !== jogadorId);
        return alternatives[0];
    }
    return guardioesData.find(g => g.id === idInimigoFixo) || guardioesData[0];
}

// REGISTROS DO LIVRO DE CAMPO (LORE & GALERIA)

const codexDados = {
    regras: {
        titulo: "COMO JOGAR",
        sub: "Guia Rápido do Sistema de Duelo e Modos de Jogo",
        isLore: false,
        conteudo: `
            <div class="codex-secao">
                <h4><img src="assets/atk.png" class="icone-hud" alt="Modos"> 1. MODOS DE JOGO: JOGO LIVRE VS CAMPANHA</h4>
                <p><strong>Jogo Livre (Sala de Combate):</strong> Modo de duelo customizado onde você escolhe o seu Guardião (Azul), seleciona qualquer Oponente (Vermelho) e escolhe livremente entre os <strong>5 Mapas da Arena</strong>. Cada cenário aplica suas próprias condições de Campo Magnético (intensidade B e sentido entrando/saindo).</p>
                <p><strong>Modo Campanha (Jornada do Fluxo):</strong> Aventura progressiva em 5 estágios rumo ao epicentro do Pulso de Œrsted. Enfrente os Guardiões em seus setores de origem com diálogos de história, conquistas exclusivas, avaliação de até 3 estrelas (★) e <strong>PV persistente</strong> entre as batalhas (recuperando parte da vida ao avançar de fase).</p>
            </div>
            <div class="codex-secao">
                <h4><img src="assets/pv.png" class="icone-hud" alt="PV"> 2. RECURSOS DO TURNO</h4>
                <p><strong>PV (Pontos de Vida):</strong> Zere os PVs do Guardião adversário para vencer o duelo.</p>
                <p><strong>EN (Energia):</strong> Você inicia com 10 EN e recupera +4 EN por turno para calibrar os parâmetros dos seus ataques ou usar o Descanso Tático.</p>
                <p><strong>ULT (Ultimato):</strong> Acerte as previsões físicas para acumular 3 cargas e liberar a Habilidade Especial devastadora do seu Guardião.</p>
            </div>
            <div class="codex-secao">
                <h4><img src="assets/ult.png" class="icone-hud" alt="Ult"> 3. SIMULADOR DE TELEMETRIA E PREVISÃO</h4>
                <p>Ao ajustar os controles no seu turno, observe o <strong>Simulador de Telemetria</strong> para verificar a potência estimada do golpe. Ao confirmar, responda corretamente à <strong>Previsão Física</strong> do fenômeno para garantir o impacto máximo!</p>
            </div>
        `
    },
    lore: {
        titulo: "O PULSO DE ŒRSTED & SETORES DA ARENA",
        sub: "A Origem dos Guardiões e os 5 Cenários Científicos",
        isLore: false,
        conteudo: `
            <div class="codex-secao">
                <h4>O FENÔMENO E A ARENA DE CAMPO</h4>
                <p>Uma anomalia eletromagnética sem precedentes — batizada de <strong>Pulso de Œrsted</strong> — atingiu a cidade. Aqueles expostos à tempestade despertaram a capacidade de manipular forças físicas reais do Eletromagnetismo e fundaram a <strong>Arena de Campo</strong>, adotando os codinomes dos pioneiros da física: Lorentz, Faraday, Ampère, Wilhelm (Weber) e Ohm.</p>
            </div>
            <div class="codex-secao">
                <h4>OS 5 CENÁRIOS DA ARENA DE CAMPO</h4>
                <div class="codex-grid-cenarios">
                    <div class="codex-card-cenario">
                        <div class="codex-img-cenario-wrapper" style="border-color: #00e5ff;">
                            <img src="assets/bg_ciclotron.png" alt="Ciclotron de Partículas">
                        </div>
                        <div class="codex-info-cenario">
                            <div>
                                <h5 style="color: #00e5ff;">1. CICLOTRON DE PARTÍCULAS</h5>
                                <span class="codex-sub-cenario">Guardião Responsável: LORENTZ (Fronteira Externa)</span>
                                <p>Um túnel de aceleração subatômica onde feixes de íons vagam em alta velocidade sob um campo magnético constante.</p>
                            </div>
                            <span class="codex-tag-fisica-cenario" style="border-color: #00e5ff; color: #00e5ff;">Campo Local: B = 3 T (⊗ Entrando na Arena)</span>
                        </div>
                    </div>

                    <div class="codex-card-cenario">
                        <div class="codex-img-cenario-wrapper" style="border-color: #f1c40f;">
                            <img src="assets/bg_usina.png" alt="Usina de Indução">
                        </div>
                        <div class="codex-info-cenario">
                            <div>
                                <h5 style="color: #f1c40f;">2. USINA DE INDUÇÃO</h5>
                                <span class="codex-sub-cenario">Guardiã Responsável: FARADAY (Geradores de Fluxo Variável)</span>
                                <p>Enormes turbinas giram no coração energético da cidade. Aqui o campo magnético emerge do solo com força ampliada.</p>
                            </div>
                            <span class="codex-tag-fisica-cenario" style="border-color: #f1c40f; color: #f1c40f;">Campo Local: B = 4 T (⊙ Saindo da Arena)</span>
                        </div>
                    </div>

                    <div class="codex-card-cenario">
                        <div class="codex-img-cenario-wrapper" style="border-color: #ff5252;">
                            <img src="assets/bg_forja.png" alt="Forja Ferro-Magnética">
                        </div>
                        <div class="codex-info-cenario">
                            <div>
                                <h5 style="color: #ff5252;">3. FORJA FERRO-MAGNÉTICA</h5>
                                <span class="codex-sub-cenario">Guardiã Responsável: AMPÈRE (Fundição de Núcleo Pesado)</span>
                                <p>Câmara industrial aquecida onde solenoides gigantescos e núcleos de ferro fundido multiplicam as linhas de força.</p>
                            </div>
                            <span class="codex-tag-fisica-cenario" style="border-color: #ff5252; color: #ff5252;">Campo Local: B = 5 T (⊗ Entrando na Arena)</span>
                        </div>
                    </div>

                    <div class="codex-card-cenario">
                        <div class="codex-img-cenario-wrapper" style="border-color: #18ffff;">
                            <img src="assets/bg_boreal.png" alt="Observatório Boreal">
                        </div>
                        <div class="codex-info-cenario">
                            <div>
                                <h5 style="color: #18ffff;">4. OBSERVATÓRIO BOREAL</h5>
                                <span class="codex-sub-cenario">Guardião(ã) Responsável: WILHELM (Torre de Magnetometria de Weber)</span>
                                <p>No topo gelado da cidade, correntes atmosféricas criam auroras magnéticas que desorientam qualquer bússola comum.</p>
                            </div>
                            <span class="codex-tag-fisica-cenario" style="border-color: #18ffff; color: #18ffff;">Campo Local: B = 3 T (⊙ Saindo da Arena)</span>
                        </div>
                    </div>

                    <div class="codex-card-cenario">
                        <div class="codex-img-cenario-wrapper" style="border-color: #e040fb;">
                            <img src="assets/bg_nucleo.png" alt="Núcleo de Alta Tensão">
                        </div>
                        <div class="codex-info-cenario">
                            <div>
                                <h5 style="color: #e040fb;">5. NÚCLEO DE ALTA TENSÃO</h5>
                                <span class="codex-sub-cenario">Guardiã Chefe: OHM (Epicentro do Pulso de Œrsted)</span>
                                <p>O reator mestre onde a anomalia começou. Descargas extremas de plasma testam o limite absoluto da Lei de Ohm.</p>
                            </div>
                            <span class="codex-tag-fisica-cenario" style="border-color: #e040fb; color: #e040fb;">Campo Local: B = 6 T (⊗ Entrando na Arena)</span>
                        </div>
                    </div>
                </div>
            </div>
        `
    },
    lorentz: {
        titulo: "LORENTZ",
        sub: "Propulsor (Ataque)",
        isLore: true,
        spriteIcone: "assets/lorentz.png",
        spriteBody: "assets/lorentz_body.png",
        spriteAtk: "assets/lorentz_body_atk.png",
        conteudo: `
            <div class="codex-secao">
                <h4>FORÇA DE LORENTZ</h4>
                <p>Uma carga elétrica <i>q</i> em movimento com velocidade <i>v</i> dentro de um campo magnético <i>B</i> sofre uma força magnética perpendicular à sua trajetória.</p>
                <div class="equacao-box">F = |q| · v · B  |  r = v / B</div>
            </div>
            <div class="codex-secao">
                <h4>HABILIDADES</h4>
                <p><strong><img src="assets/atk.png" class="icone-hud" alt="Atk"> Disparo Curvo (Básica):</strong> Ajusta a carga (+/-) e a velocidade v. A força faz a partícula desviar em arco de raio r.</p>
                <p><strong><img src="assets/ult.png" class="icone-hud" alt="Ult"> Trilho de Força (ULT):</strong> Submete um condutor com corrente i a um ângulo θ em relação ao campo. Força máxima ocorre em θ = 90°.</p>
            </div>
        `
    },
    faraday: {
        titulo: "FARADAY",
        sub: "Indutora (Defesa)",
        isLore: true,
        spriteIcone: "assets/faraday.png",
        spriteBody: "assets/faraday_body.png",
        spriteAtk: "assets/faraday_body_atk.png",
        conteudo: `
            <div class="codex-secao">
                <h4>LEI DE FARADAY-LENZ</h4>
                <p>A variação do fluxo magnético (Φ = B · A · cos θ) através de uma espira induz uma corrente elétrica que gera um campo oposto à variação.</p>
                <div class="equacao-box">Φ = B · A · cos(θ)  |  ε = - ΔΦ / Δt</div>
            </div>
            <div class="codex-secao">
                <h4>HABILIDADES</h4>
                <p><strong><img src="assets/atk.png" class="icone-hud" alt="Atk"> Estratégia de Faraday (Básica):</strong> Ataca modulando Área A e Ângulo θ (dano + escudo) ou ergue a Barreira de Lenz (55% de mitigação).</p>
                <p><strong><img src="assets/ult.png" class="icone-hud" alt="Ult"> Gerador Manual (ULT):</strong> Gira a espira com velocidade ω e área A para disparar uma descarga massiva e erguer 30% de escudo.</p>
            </div>
        `
    },
    ampere: {
        titulo: "AMPÈRE",
        sub: "Magnetista (Controle)",
        isLore: true,
        spriteIcone: "assets/ampere.png",
        spriteBody: "assets/ampere_body.png",
        spriteAtk: "assets/ampere_body_atk.png",
        conteudo: `
            <div class="codex-secao">
                <h4>LEI DE AMPÈRE & SOLENOIDES</h4>
                <p>Uma corrente elétrica passando por espiras (N) gera um campo magnético proporcional ao produto N·i. A inserção de um núcleo de ferro multiplica essa intensidade.</p>
                <div class="equacao-box">B = μ · (N / L) · i  |  Núcleo: Ar (1x) ou Ferro (3x)</div>
            </div>
            <div class="codex-secao">
                <h4>HABILIDADES</h4>
                <p><strong><img src="assets/atk.png" class="icone-hud" alt="Atk"> Eletroímã (Básica):</strong> Modula N, i e o núcleo ferromagnético para causar alto dano e gerar 20% de blindagem.</p>
                <p><strong><img src="assets/ult.png" class="icone-hud" alt="Ult"> Inversão de Polaridade (ULT):</strong> Inverte o sentido da corrente nas espiras para alternar os Polos Norte/Sul e colapsar a arena.</p>
            </div>
        `
    },
    wilhelm: {
        titulo: "WILHELM",
        sub: "Polarizador (Controle)",
        isLore: true,
        spriteIcone: "assets/wilhelm.png",
        spriteBody: "assets/wilhelm_body.png",
        spriteAtk: "assets/wilhelm_body_atk.png",
        conteudo: `
            <div class="codex-secao">
                <h4>PODER DE WEBER & LEI DE BIOT-SAVART</h4>
                <p>Correntes elétricas em fios criam campos magnéticos circulares ao redor do condutor (B ∝ 1/r). Bússolas alinham-se tangencialmente às linhas desse campo.</p>
                <div class="equacao-box">B = μ₀ · i / (2π · r)  |  Força Dipolar: F ∝ 1 / d²</div>
            </div>
            <div class="codex-secao">
                <h4>HABILIDADES</h4>
                <p><strong><img src="assets/atk.png" class="icone-hud" alt="Atk"> Bússola (Básica):</strong> Posiciona agulhas na arena para triangular a posição exata de fios ocultos e desferir descargas precisas.</p>
                <p><strong><img src="assets/ult.png" class="icone-hud" alt="Ult"> Polos Opostos (ULT):</strong> Usa o Polo Norte para repulsão explosiva (1/d²) ou o Polo Sul para atrair e drenar +3 EN do oponente.</p>
            </div>
        `
    },
    ohm: {
        titulo: "OHM",
        sub: "Engenheiro (Ataque)",
        isLore: true,
        spriteIcone: "assets/ohm.png",
        spriteBody: "assets/ohm_body.png",
        spriteAtk: "assets/ohm_body_atk.png",
        conteudo: `
            <div class="codex-secao">
                <h4>LEI DE OHM E POTÊNCIA</h4>
                <p>A corrente em um circuito depende da resistência (R) escolhida sob fonte de 12 V. A potência dissipada converte-se em energia de ataque e blindagem.</p>
                <div class="equacao-box">i = V / R  |  P = V · i  |  Fusível: i ≤ 6 A</div>
            </div>
            <div class="codex-secao">
                <h4>HABILIDADES</h4>
                <p><strong><img src="assets/atk.png" class="icone-hud" alt="Atk"> Montar Circuito (Básica):</strong> Escolhe resistores de 1.5 Ω a 6 Ω para atacar entre sobrecarga ofensiva ou estabilidade com +25% de escudo.</p>
                <p><strong><img src="assets/ult.png" class="icone-hud" alt="Ult"> Curto Controlado (ULT):</strong> Reduz a resistência até 1 Ω para liberar descarga máxima ou modula R para obter escudo.</p>
            </div>
        `
    },
    fernandes: {
        titulo: "FERNANDES",
        sub: "Estrategista (Defesa)",
        isLore: true,
        spriteIcone: "assets/fernandes.png",
        spriteBody: "assets/fernandes_body.png",
        spriteAtk: "assets/fernandes_body_atk.png",
        conteudo: `
            <div class="codex-secao">
                <h4>CAMPO ELÉTRICO UNIFORME & CAPACITORES</h4>
                <p>Controla o campo elétrico uniforme entre placas paralelas (<i>E = V/d</i>) e a energia eletrostática armazenada em capacitores (<i>U = ½·C·V²</i>).</p>
                <div class="equacao-box">E = V / d  |  F = q · E  |  C = κ · A / d  |  U = ½ · C · V²</div>
            </div>
            <div class="codex-secao">
                <h4>HABILIDADES</h4>
                <p><strong><img src="assets/atk.png" class="icone-hud" alt="Atk"> Placas Aceleradoras (Básica):</strong> Ajusta polaridade, carga <i>q</i> e tensão <i>V</i> para acertar o alvo em trajetória parabólica.</p>
                <p><strong><img src="assets/ult.png" class="icone-hud" alt="Ult"> Descarga de Capacitor (ULT):</strong> Calibra Área <i>A</i>, distância <i>d</i>, tensão <i>V</i> e dielétrico para liberar toda a energia armazenada (U = ½·C·V²) em um surto devastador.</p>
            </div>
        `
    }
};

const metaFichasCodex = {
    lorentz: { pv: "90 PV", setor: "1. Ciclotron" },
    faraday: { pv: "110 PV", setor: "2. Usina de Indução" },
    ampere:  { pv: "100 PV", setor: "3. Forja Ferro-Magnética" },
    wilhelm: { pv: "95 PV",  setor: "4. Observatório Boreal" },
    ohm:     { pv: "95 PV",  setor: "5. Núcleo de Alta Tensão" },
    fernandes: { pv: "110 PV", setor: "6. Arena Valetech" }
};

function abrirCodex() {
    audioManager.tocarClique();
    const telaCodex = document.getElementById('tela-codex');
    if (telaInicio) telaInicio.classList.add('hidden');
    if (telaCodex) telaCodex.classList.remove('hidden');
    mudarAbaCodex('regras');
}

    const statsVisuaisCodex = {
    lorentz:   { vida: 75, poder: 90, controle: 65, cor: '#00e5ff' },
    faraday:   { vida: 95, poder: 65, controle: 95, cor: '#2ecc71' },
    ampere:    { vida: 80, poder: 80, controle: 85, cor: '#ff5252' },
    wilhelm:   { vida: 70, poder: 78, controle: 90, cor: '#f1c40f' },
    ohm:       { vida: 75, poder: 98, controle: 60, cor: '#e040fb' },
    fernandes: { vida: 95, poder: 85, controle: 85, cor: '#eb712b' }
};

window.alternarPoseCodex = function(idGuardiao, modo) {
    const img = document.getElementById('codex-sprite-principal');
    const btnNorm = document.getElementById('btn-pose-normal');
    const btnAtk = document.getElementById('btn-pose-ataque');
    if (!img) return;
    audioManager.tocarClique();
    img.src = modo === 'atk' ? `assets/${idGuardiao}_body_atk.png` : `assets/${idGuardiao}_body.png`;
    img.classList.toggle('modo-ataque', modo === 'atk');
    if (btnNorm) btnNorm.classList.toggle('ativa', modo === 'normal');
    if (btnAtk) btnAtk.classList.toggle('ativa', modo === 'atk');
};

function mudarAbaCodex(chaveAba) {
    if (chaveAba === 'bobina') chaveAba = 'ampere';
    if (chaveAba === 'polaris') chaveAba = 'wilhelm';
    audioManager.tocarClique();
    
    const abas = document.querySelectorAll('.btn-aba-codex');
    abas.forEach(aba => aba.classList.remove('ativa'));
    
    const btnAtivo = Array.from(abas).find(b => {
        const dataAba = b.getAttribute('data-aba');
        const attrOnclick = b.getAttribute('onclick') || '';
        return dataAba === chaveAba || attrOnclick.includes(chaveAba);
    });
    if (btnAtivo) btnAtivo.classList.add('ativa');

    const container = document.getElementById('codex-conteudo');
    const dados = codexDados[chaveAba];
    
    if (container && dados) {
        if (dados.isLore) {
            const meta = metaFichasCodex[chaveAba] || { pv: "100 PV", setor: "Arena de Campo" };
            const st = statsVisuaisCodex[chaveAba] || { vida: 80, poder: 80, controle: 80, cor: '#4da6ff' };
            container.innerHTML = `
            <div class="codex-personagem-card" style="--cor-heroi: ${st.cor};">
                    <div class="codex-palco-heroi">
                        <div class="codex-palco-topo">
                            <img src="${dados.spriteIcone}" class="codex-avatar-mini" alt="${dados.titulo}">
                            <div>
                                <h3 class="codex-titulo-guarda" style="margin:0; font-size:0.72rem;">${dados.titulo}</h3>
                                <span style="font-family:'VT323',monospace; font-size:1.15rem; color:#4da6ff;">${dados.sub}</span>
                            </div>
                        </div>

                        <div class="codex-palco-sprite-area">
                            <img id="codex-sprite-principal" src="${dados.spriteBody}" class="codex-sprite-dinamico" alt="${dados.titulo}">
                        </div>

                        <div class="codex-controles-pose">
                            <button type="button" id="btn-pose-normal" class="btn-pose-codex ativa" onclick="alternarPoseCodex('${chaveAba}', 'normal')">NORMAL</button>
                            <button type="button" id="btn-pose-ataque" class="btn-pose-codex" onclick="alternarPoseCodex('${chaveAba}', 'atk')">ATAQUE</button>
                        </div>

                        <div class="codex-ficha-badges">
                            <span class="badge-ficha-codex pv"><img src="assets/pv.png" class="icone-hud" alt="PV"> ${meta.pv}</span>
                            <span class="badge-ficha-codex setor"><img src="assets/icon_local.png" class="icone-hud" alt="Local"> ${meta.setor}</span>
                        </div>

                        <div class="codex-stats-visuais">
                            <div class="codex-stat-linha">
                                <span>VIDA</span>
                                <div class="codex-stat-barra"><div class="codex-stat-fill" style="width:${st.vida}%; background:#2ecc71;"></div></div>
                            </div>
                            <div class="codex-stat-linha">
                                <span>PODER</span>
                                <div class="codex-stat-barra"><div class="codex-stat-fill" style="width:${st.poder}%; background:#f1c40f;"></div></div>
                            </div>
                            <div class="codex-stat-linha">
                                <span>TÁTICA</span>
                                <div class="codex-stat-barra"><div class="codex-stat-fill" style="width:${st.controle}%; background:#4da6ff;"></div></div>
                            </div>
                        </div>
                    </div>

                    <div class="codex-detalhes">
                        <div class="codex-secoes-grid">
                            ${dados.conteudo}
                        </div>
                    </div>
                </div>
            `;
        } else {
            container.innerHTML = `
                <h3 class="codex-titulo-guarda">${dados.titulo}</h3>
                <div class="codex-sub">${dados.sub}</div>
                ${dados.conteudo}
            `;
        }
    }
}

const btnCodex = document.getElementById('btn-codex');
if (btnCodex) btnCodex.addEventListener('click', abrirCodex);

const btnVoltarCodex = document.getElementById('btn-voltar-codex');
if (btnVoltarCodex) {
    btnVoltarCodex.addEventListener('click', () => {
        audioManager.tocarClique();
        document.getElementById('tela-codex').classList.add('hidden');
        if (telaInicio) telaInicio.classList.remove('hidden');
    });
}

// CONQUISTAS DA CAMPANHA

const listaConquistas = [
    { id: 'lorentz_master', titulo: 'Aprendiz de Lorentz', desc: 'Acertou 5 previsões seguidas com Lorentz!', boss: 'lorentz' },
    { id: 'faraday_shield', titulo: 'Dominador da Indução', desc: 'Concluiu a Arena de Faraday!', boss: 'faraday' },
    { id: 'ampere_master', titulo: 'Magnetista Convicto', desc: 'Concluiu a Arena de Ampère!', boss: 'ampere' },
    { id: 'wilhelm_master', titulo: 'Dominador dos Polos', desc: 'Concluiu a Arena de Wilhelm!', boss: 'wilhelm' },
    { id: 'ohm_flawless', titulo: 'Curto-Circuito Perfeito', desc: 'Venceu o Ohm sem sofrer dano da Ult!', boss: 'ohm' },
    { id: 'mestre_fluxo', titulo: 'Mestre Supremo do Fluxo', desc: 'Zerou a Campanha e estabilizou o Pulso de Œrsted!', boss: 'ohm' }
];

const btnFecharConquistas = document.getElementById('btn-fechar-conquistas');
const modalConquistas = document.getElementById('modal-conquistas');
if (btnFecharConquistas) {
    btnFecharConquistas.addEventListener('click', () => {
        audioManager.tocarClique();
        if (modalConquistas) modalConquistas.classList.add('hidden');
    });
}

function renderizarConquistas() {
    const container = document.getElementById('lista-conquistas-container');
    if (!container) return;
    container.innerHTML = '';

    listaConquistas.forEach(c => {
        const foiDesbloqueada = !!conquistasSalvas[c.id];
        const dadosBoss = guardioesData.find(g => g.id === c.boss) || { retrato: `assets/${c.boss}.png` };
        
        const card = document.createElement('div');
        card.className = `card-conquista-item ${foiDesbloqueada ? 'desbloqueada' : 'bloqueada'}`;
        card.innerHTML = `
            <img src="${dadosBoss.retrato}" class="avatar-conquista-boss" alt="${c.boss}">
            <div class="info-conquista-detalhes">
                <span class="titulo-conquista-card">${c.titulo.toUpperCase()}</span>
                <span class="desc-conquista-card">${c.desc}</span>
            </div>
            <img src="${foiDesbloqueada ? 'assets/icon_conquistas.png' : 'assets/cadeado.png'}" class="badge-status-conquista" alt="${foiDesbloqueada ? 'Concluído' : 'Bloqueado'}">
        `;
        container.appendChild(card);
    });
}

// CONTROLE DE RESET DE PROGRESSO

const btnResetProgresso = document.getElementById('btn-reset-progresso');
const modalConfirmReset = document.getElementById('modal-confirm-reset');
const btnConfirmResetSim = document.getElementById('btn-confirm-reset-sim');
const btnConfirmResetNao = document.getElementById('btn-confirm-reset-nao');

if (btnResetProgresso) {
    btnResetProgresso.addEventListener('click', () => {
        audioManager.tocarClique();
        if (modalConfirmReset) modalConfirmReset.classList.remove('hidden');
    });
}

if (btnConfirmResetNao) {
    btnConfirmResetNao.addEventListener('click', () => {
        audioManager.tocarClique();
        if (modalConfirmReset) modalConfirmReset.classList.add('hidden');
    });
}

if (btnConfirmResetSim) {
    btnConfirmResetSim.addEventListener('click', () => {
        audioManager.tocarClique();
        
        localStorage.removeItem('guardioes_conquistas');
        localStorage.removeItem('guardioes_campanha');
        
        for (let key in conquistasSalvas) {
            delete conquistasSalvas[key];
        }
        progressoCampanhaSalvo.faseMax = 1;
        progressoCampanhaSalvo.estrelas = {};

        if (modalConfirmReset) modalConfirmReset.classList.add('hidden');
        atualizarContadoresMenuInicio();
        
        const toast = document.getElementById('toast-conquista');
        const descEl = document.getElementById('nome-conquista-toast');
        if (toast && descEl) {
            descEl.innerText = "RESET COMPLETO: Progresso e Conquistas apagados!";
            toast.classList.remove('hidden');
            setTimeout(() => toast.classList.add('hidden'), 3500);
        }
    });
}

// =========================================================
// MELHORIA QoL 1: REVANCHE RÁPIDA vs TROCAR GUARDIÃO NO FIM
// =========================================================
(function configurarBotoesFimDeJogoQoL() {
    const containerFim = document.getElementById('menu-botoes-fim');
    const btnNovamente = document.getElementById('btn-jogar-novamente');
    if (!containerFim || !btnNovamente) return;

    // Cria o botão extra "TROCAR GUARDIÃO" se ainda não existir
    let btnTrocar = document.getElementById('btn-trocar-guardiao-fim');
    if (!btnTrocar) {
        btnTrocar = document.createElement('button');
        btnTrocar.id = 'btn-trocar-guardiao-fim';
        btnTrocar.type = 'button';
        btnTrocar.className = 'btn-retro';
        btnTrocar.innerText = 'TROCAR GUARDIÃO';
        containerFim.insertBefore(btnTrocar, document.getElementById('btn-voltar-menu-fim'));

        btnTrocar.addEventListener('click', () => {
            audioManager.tocarClique();
            if (audioManager.pararDublagem) audioManager.pararDublagem();
            if (telaFimJogo) telaFimJogo.classList.add('hidden');
            renderizarSelecao();
            if (telaSelecao) telaSelecao.classList.remove('hidden');
            if (audioManager.musicaAtivada) audioManager.iniciarBGM();
        });
    }

    // Substitui o comportamento de "JOGAR NOVAMENTE" para fazer Revanche Imediata na Arena!
    const novoBtnRevanche = btnNovamente.cloneNode(true);
    novoBtnRevanche.innerText = 'REVANCHE RÁPIDA';
    btnNovamente.parentNode.replaceChild(novoBtnRevanche, btnNovamente);

    novoBtnRevanche.addEventListener('click', () => {
        audioManager.tocarClique();
        if (audioManager.pararDublagem) audioManager.pararDublagem();
        if (telaFimJogo) telaFimJogo.classList.add('hidden');

        if (jogadorAtual) {
            // Na campanha, se perdeu na fase > 1, garante pelo menos 60% do PV ou o PV persistente daquela fase
            if (modoCampanhaAtivo && pvPersistenteJogador <= 0) {
                pvPersistenteJogador = jogadorAtual.pv;
            }
            iniciarBatalha(jogadorAtual);
            if (audioManager.musicaAtivada) audioManager.iniciarBGM();
        } else {
            renderizarSelecao();
            if (telaSelecao) telaSelecao.classList.remove('hidden');
        }
    });
})();

// =========================================================
// MELHORIA QoL 2: CENTRAL DE ATALHOS DE TECLADO ARCADE
// =========================================================
document.addEventListener('keydown', (e) => {
    // Ignora se estiver digitando em algum campo de texto
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName) && e.key !== 'Enter') {
        return;
    }

    // 2. CUTSCENE DE DIÁLOGO: Enter ou Espaço avança fala
    const modalCutscene = document.getElementById('modal-cutscene');
    if (modalCutscene && !modalCutscene.classList.contains('hidden')) {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            document.getElementById('btn-avancar-dialogo')?.click();
        }
        return;
    }

    // 3. TELA DE BATALHA (Quando não está pausado e é a vez do jogador)
    if (telaJogo && !telaJogo.classList.contains('hidden') && !jogoPausado && turnoDoJogador) {
        // FASE 1: Menu de Comandos Pokémon (1 = Básico, 2 = ULT, 3 = Descansar)
        if (faseAtual === 1) {
            if (e.key === '1') {
                e.preventDefault();
                btnCmdBasico?.click();
            } else if (e.key === '2' && btnCmdUlt && !btnCmdUlt.disabled) {
                e.preventDefault();
                btnCmdUlt.click();
            } else if (e.key === '3') {
                e.preventDefault();
                btnCmdDescansar?.click();
            }
        }
        // FASE 3: Calibragem de Parâmetros (Enter = Confirmar, Backspace/Q = Voltar)
        else if (faseAtual === 3) {
            if (e.key === 'Enter' && btnConfirmar && !btnConfirmar.disabled) {
                e.preventDefault();
                btnConfirmar.click();
            } else if (e.key === 'Backspace' || e.key.toLowerCase() === 'q') {
                e.preventDefault();
                btnVoltarComandos?.click();
            } else if (jogadorAtual?.id === 'faraday' && !modoUltimatoSelecionado) {
                if (e.key === '1') escolherAcaoFaraday('atacar');
                if (e.key === '2') escolherAcaoFaraday('defender');
            }
        }
        // FASE 4: Pergunta de Previsão Física (1 = Opção 1, 2 = Opção 2)
        else if (faseAtual === 4) {
            const botoesPrev = document.querySelectorAll('#botoes-previsao .btn-previsao');
            if (e.key === '1' && botoesPrev[0]) {
                e.preventDefault();
                botoesPrev[0].click();
            } else if (e.key === '2' && botoesPrev[1]) {
                e.preventDefault();
                botoesPrev[1].click();
            }
        }
    }
});

// =========================================================
// CONTROLES DESLIZANTES DE VOLUME (SFX E BGM) + TEMA DO BOSS
// =========================================================
(function conectarSlidersDeVolumeUI() {
    if (typeof audioManager === 'undefined') return;

    function sincronizarSlidersUI() {
        const pctSfx = Math.round((audioManager.somAtivado ? audioManager.volumeSfx : 0) * 100);
        const pctBgm = Math.round((audioManager.musicaAtivada ? audioManager.volumeBgm : 0) * 100);

        ['slider-sfx-config', 'slider-sfx-pausa'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = pctSfx;
        });
        ['txt-pct-sfx-config', 'txt-pct-sfx-pausa'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.innerText = `${pctSfx}%`;
        });

        ['slider-bgm-config', 'slider-bgm-pausa'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = pctBgm;
        });
        ['txt-pct-bgm-config', 'txt-pct-bgm-pausa'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.innerText = `${pctBgm}%`;
        });

        audioManager.atualizarVolumeBGM();
    }

    const pares = [
        { btnId: 'btn-toggle-sfx', tipo: 'sfx', sliderId: 'slider-sfx-config', txtId: 'txt-pct-sfx-config' },
        { btnId: 'btn-toggle-bgm', tipo: 'bgm', sliderId: 'slider-bgm-config', txtId: 'txt-pct-bgm-config' },
        { btnId: 'btn-pausa-sfx',  tipo: 'sfx', sliderId: 'slider-sfx-pausa',  txtId: 'txt-pct-sfx-pausa' },
        { btnId: 'btn-pausa-bgm',  tipo: 'bgm', sliderId: 'slider-bgm-pausa',  txtId: 'txt-pct-bgm-pausa' }
    ];

    pares.forEach(({ btnId, tipo, sliderId, txtId }) => {
        const btn = document.getElementById(btnId);
        if (!btn || !btn.parentElement || document.getElementById(sliderId)) return;

        const valorInicial = Math.round((tipo === 'sfx' ? audioManager.volumeSfx : audioManager.volumeBgm) * 100);
        const linha = document.createElement('div');
        linha.className = 'linha-audio-compacta';

        btn.parentElement.insertBefore(linha, btn);
        btn.classList.add('btn-audio-quadrado');
        linha.appendChild(btn);

        const inputEl = document.createElement('input');
        inputEl.type = 'range';
        inputEl.id = sliderId;
        inputEl.className = 'input-slider-volume slider-audio-compacto';
        inputEl.min = '0';
        inputEl.max = '100';
        inputEl.step = '5';
        inputEl.value = String(valorInicial);
        linha.appendChild(inputEl);

        const pctEl = document.createElement('span');
        pctEl.id = txtId;
        pctEl.className = 'valor-pct-volume pct-audio-compacto';
        pctEl.innerText = `${valorInicial}%`;
        linha.appendChild(pctEl);

        inputEl.addEventListener('input', (e) => {
            const novoPct = parseInt(e.target.value, 10) || 0;
            if (tipo === 'sfx') {
                audioManager.definirVolumeSfx(novoPct / 100);
            } else {
                audioManager.definirVolumeBgm(novoPct / 100);
            }
            atualizarBotoesAudioUI();
            sincronizarSlidersUI();
        });
    });

    [btnToggleSfx, btnPausaSfx, btnToggleBgm, btnPausaBgm].forEach(btn => {
        if (!btn) return;
        btn.addEventListener('click', () => {
            if (audioManager.somAtivado && audioManager.volumeSfx <= 0.01) audioManager.volumeSfx = 0.80;
            if (audioManager.musicaAtivada && audioManager.volumeBgm <= 0.01) audioManager.volumeBgm = 0.70;
            audioManager.atualizarVolumeBGM();
            audioManager.salvarConfig();
            sincronizarSlidersUI();
        });
    });

    // Ativa o tema acelerado do Boss Final quando lutar no Mapa 5 (Núcleo) ou contra Ohm
    const iniciarBatalhaOrig = iniciarBatalha;
    iniciarBatalha = function(guardiaoEscolhido) {
        iniciarBatalhaOrig(guardiaoEscolhido);
        audioManager.inicializar();
        audioManager.modoBossAtivo = (estagioCenarioAtual === 5) || (inimigoAtual && inimigoAtual.id === 'ohm');
        if (audioManager.musicaAtivada) {
            audioManager.iniciarBGM();
        }
    };

    const sairParaMenuOrig = sairParaMenu;
    sairParaMenu = function() {
        audioManager.modoBossAtivo = false;
        sairParaMenuOrig();
    };

    atualizarBotoesAudioUI();
    sincronizarSlidersUI();
})();

// =========================================================
// MÓDULO FINAL: BOTÃO COMEÇAR, CONQUISTAS LATERAIS,
// ÁRVORE RPG NO CODEX, TELEMETRIA E MANUAL ATUALIZADO
// =========================================================
(function inicializarExpansaoRPGEManual() {
    const CHAVE_DOMINIO = 'guardioes_dominio_fisico';
    const CHAVE_UPGRADES = 'guardioes_upgrades_rpg';

    let dominioSalvo = JSON.parse(localStorage.getItem(CHAVE_DOMINIO) || '{}');
    let upgradesSalvos = JSON.parse(localStorage.getItem(CHAVE_UPGRADES) || '{}');

    // Catálogo dos 3 Módulos RPG disponíveis para cada Guardião
    const CATALOGO_MODULOS_RPG = [
        {
            id: 'capacitor_pv',
            nome: '1. CAPACITOR DE SAFIRA',
            desc: 'Aumenta a vida do personagem em +15 PV Máximo.',
            custo: 1
        },
        {
            id: 'bobina_dano',
            nome: '2. BOBINA SUPERCONDUTORA',
            desc: 'Adiciona +3 de Dano em todos os ataques acertados.',
            custo: 1
        },
        {
            id: 'reator_oersted',
            nome: '3. REATOR DE ŒRSTED',
            desc: 'Inicia a batalha com +1 Carga de ULT e 10% de Escudos.',
            custo: 1
        }
    ];

    // Calcula os bônus ativos do Guardião escolhido pelo jogador
    window.obterBonusUpgradeGuardiao = function(idGuardiao) {
        const lista = upgradesSalvos[idGuardiao] || [];
        return {
            pvExtra: lista.includes('capacitor_pv') ? 15 : 0,
            danoExtra: lista.includes('bobina_dano') ? 3 : 0,
            focoInicial: lista.includes('reator_oersted') ? 1 : 0,
            escudoExtra: lista.includes('reator_oersted') ? 0.10 : 0
        };
    };

    function obterPontosCalibracaoTotais(idGuardiao) {
        const reg = dominioSalvo[idGuardiao] || { acertos: 0, tentativas: 0 };
        // Ganha 1 PC aos 3 acertos (30%), 2 PC aos 6 acertos (60%) e 3 PC aos 10 acertos (100%)
        if (reg.acertos >= 10) return 3;
        if (reg.acertos >= 6) return 2;
        if (reg.acertos >= 3) return 1;
        return 0;
    }

    // ---------------------------------------------------------
    // 1. BOTÃO "COMEÇAR COMBATE" NA SALA DE COMBATE
    // ---------------------------------------------------------
    function instalarBotaoComecarSelecao() {
        const btnVoltar = document.getElementById('btn-voltar-inicio');
        if (!btnVoltar || document.getElementById('btn-comecar-combate-selecao')) return;

        const rodape = document.createElement('div');
        rodape.className = 'rodape-botoes-selecao';
        btnVoltar.parentNode.insertBefore(rodape, btnVoltar);

        const btnComecar = document.createElement('button');
        btnComecar.id = 'btn-comecar-combate-selecao';
        btnComecar.type = 'button';
        btnComecar.className = 'btn-retro';
        btnComecar.innerText = 'COMEÇAR';
        btnComecar.disabled = true;

        rodape.appendChild(btnVoltar);
        rodape.appendChild(btnComecar);

        btnComecar.addEventListener('click', () => {
            const pronto = modoCampanhaAtivo
                ? !!guardiaoSelecionadoP1
                : !!(guardiaoSelecionadoP1 && guardiaoSelecionadoCPU && mapaSelecionadoLivre);
            if (!pronto) return;

            audioManager.tocarClique();
            if (modoCampanhaAtivo) {
                const bonus = window.obterBonusUpgradeGuardiao(guardiaoSelecionadoP1.id);
                if (faseAtualCampanha === 1) {
                    pvPersistenteJogador = guardiaoSelecionadoP1.pv + bonus.pvExtra;
                }
                const boss = obterInimigoCampanha(guardiaoSelecionadoP1.id);
                iniciarCutsceneCampanha(faseAtualCampanha, guardiaoSelecionadoP1, boss, () => {
                    iniciarBatalha(guardiaoSelecionadoP1);
                });
            } else {
                iniciarBatalha(guardiaoSelecionadoP1);
            }
        });
    }

    window.atualizarEstadoBotaoComecarSelecao = function() {
        const btnComecar = document.getElementById('btn-comecar-combate-selecao');
        if (!btnComecar) return;
        const pronto = modoCampanhaAtivo
            ? !!guardiaoSelecionadoP1
            : !!(guardiaoSelecionadoP1 && guardiaoSelecionadoCPU && mapaSelecionadoLivre);
        btnComecar.disabled = !pronto;
    };

    instalarBotaoComecarSelecao();

    // ---------------------------------------------------------
    // 3. INTEGRAÇÃO DOS UPGRADES RPG E TELEMETRIA NA BATALHA
    // ---------------------------------------------------------
    let estatisticasPartida = {
        tentativas: 0,
        acertos: 0,
        danoTotalCausado: 0,
        ultsLancadas: 0
    };

    function salvarDominioGuardiao(idGuardiao, acertou) {
        if (!idGuardiao) return;
        if (!dominioSalvo[idGuardiao]) {
            dominioSalvo[idGuardiao] = { acertos: 0, tentativas: 0 };
        }
        dominioSalvo[idGuardiao].tentativas += 1;
        if (acertou) dominioSalvo[idGuardiao].acertos += 1;
        localStorage.setItem(CHAVE_DOMINIO, JSON.stringify(dominioSalvo));
    }

    const iniciarBatalhaBase = iniciarBatalha;
    iniciarBatalha = function(guardiaoEscolhido) {
        estatisticasPartida = { tentativas: 0, acertos: 0, danoTotalCausado: 0, ultsLancadas: 0 };
        const boxAntigo = document.getElementById('box-relatorio-cientifico-fim');
        if (boxAntigo) boxAntigo.remove();

        iniciarBatalhaBase(guardiaoEscolhido);

        // Aplica os Módulos RPG instalados para o Guardião do Jogador
        if (jogadorAtual) {
            const bonus = window.obterBonusUpgradeGuardiao(jogadorAtual.id);
            const listaAtivos = [];

            if (bonus.pvExtra > 0) {
                maxPvJogador = jogadorAtual.pv + bonus.pvExtra;
                let pvInicial = maxPvJogador;
                if (modoCampanhaAtivo && faseAtualCampanha > 1) {
                    pvInicial = Math.min(maxPvJogador, pvPersistenteJogador);
                }
                document.getElementById('pv-jogador').innerText = pvInicial;
                listaAtivos.push(`+${bonus.pvExtra} PV Máx`);
            }

            if (bonus.focoInicial > 0) {
                document.getElementById('foco-jogador').innerText = String(bonus.focoInicial);
                listaAtivos.push(`+${bonus.focoInicial} ULT Inicial & +10% Escudo`);
            }

            if (bonus.danoExtra > 0) {
                listaAtivos.push(`+${bonus.danoExtra} Dano Bobina`);
            }

            if (listaAtivos.length > 0) {
                adicionarLog(`[Módulos RPG de ${jogadorAtual.nome}]: ${listaAtivos.join(' | ')}`, 'jogador');
            }
            atualizarHUD();
        }
    };

    const executarAtaqueBase = window.executarAtaque || executarAtaque;
    window.executarAtaque = function(previsaoJogador) {
        const pvInimigoAntes = parseInt(document.getElementById('pv-inimigo')?.innerText || "0", 10);
        const protInimigoAntes = protecaoInimigo;
        const focoAntes = parseInt(document.getElementById('foco-jogador')?.innerText || "0", 10);
        const eraUlt = modoUltimatoSelecionado && focoAntes >= 3;

        let acertouPergunta = false;
        if (eraUlt) {
            acertouPergunta = perguntaDinamicaUltAtual ? (previsaoJogador === perguntaDinamicaUltAtual.correta) : true;
        } else {
            acertouPergunta = perguntaDinamicaAtual ? (previsaoJogador === perguntaDinamicaAtual.correta) : true;
        }

        executarAtaqueBase(previsaoJogador);

        // Aplica bônus RPG de Dano (+3) e Escudo (+10%) do Guardião se houve acerto
        if (jogadorAtual) {
            const bonus = window.obterBonusUpgradeGuardiao(jogadorAtual.id);
            const pvDepoisBase = parseInt(document.getElementById('pv-inimigo')?.innerText || "0", 10);
            const causouDano = pvDepoisBase < pvInimigoAntes;

            if (causouDano && bonus.danoExtra > 0) {
                const extraMitigado = protInimigoAntes > 0
                    ? Math.max(1, Math.round(bonus.danoExtra * (1 - protInimigoAntes)))
                    : bonus.danoExtra;
                const novoPvI = Math.max(0, pvDepoisBase - extraMitigado);
                document.getElementById('pv-inimigo').innerText = novoPvI;
                criarTextoFlutuante(`+${extraMitigado} RPG`, false, "dano");
            }

            if (protecaoJogador > 0 && bonus.escudoExtra > 0) {
                protecaoJogador = Math.min(0.85, Number((protecaoJogador + bonus.escudoExtra).toFixed(2)));
            }
            atualizarHUD();
        }

        const pvInimigoFinal = parseInt(document.getElementById('pv-inimigo')?.innerText || "0", 10);
        const danoCausado = Math.max(0, pvInimigoAntes - pvInimigoFinal);

        estatisticasPartida.tentativas += 1;
        if (acertouPergunta) estatisticasPartida.acertos += 1;
        if (eraUlt) estatisticasPartida.ultsLancadas += 1;
        estatisticasPartida.danoTotalCausado += danoCausado;

        if (jogadorAtual) {
            salvarDominioGuardiao(jogadorAtual.id, acertouPergunta);
        }
    };

    // Relatório Científico na Tela de Fim de Jogo
    function calcularRankCientifico(pctAcerto, tentativas, venceu) {
        if (tentativas === 0) return { letra: "B", titulo: "OBSERVADOR", cor: "#4da6ff" };
        if (pctAcerto >= 90 && venceu) return { letra: "S", titulo: "NOBEL DE FÍSICA", cor: "#f1c40f" };
        if (pctAcerto >= 75) return { letra: "A", titulo: "PESQUISADOR SÊNIOR", cor: "#2ecc71" };
        if (pctAcerto >= 50) return { letra: "B", titulo: "TÉCNICO DE CAMPO", cor: "#4da6ff" };
        return { letra: "C", titulo: "APRENDIZ DE LABORATÓRIO", cor: "#e67e22" };
    }

    function renderizarRelatorioNaTelaFim() {
        const telaFim = document.getElementById('tela-fim-jogo');
        const botoesFim = document.getElementById('menu-botoes-fim');
        if (!telaFim || !botoesFim) return;

        let painelRel = document.getElementById('box-relatorio-cientifico-fim');
        if (painelRel) painelRel.remove();

        const t = estatisticasPartida.tentativas;
        const a = estatisticasPartida.acertos;
        const pct = t > 0 ? Math.round((a / t) * 100) : 100;
        const pvJFinal = parseInt(document.getElementById('pv-jogador')?.innerText || "0", 10);
        const venceu = pvJFinal > 0;
        const rank = calcularRankCientifico(pct, t, venceu);

        painelRel = document.createElement('div');
        painelRel.id = 'box-relatorio-cientifico-fim';
        painelRel.className = 'painel-relatorio-cientifico';
        painelRel.innerHTML = `
            <div class="cabecalho-relatorio-cientifico">
                <span class="titulo-relatorio-cientifico">TELEMETRIA DA PARTIDA</span>
                <span class="badge-rank-cientifico" style="color: ${rank.cor};">RANK ${rank.letra} • ${rank.titulo}</span>
            </div>
            <div class="grade-metricas-relatorio">
                <div class="card-metrica-fim">
                    <span class="label-metrica-fim">PRECISÃO FÍSICA</span>
                    <span class="valor-metrica-fim" style="color: ${rank.cor};">${pct}%</span>
                </div>
                <div class="card-metrica-fim">
                    <span class="label-metrica-fim">PREVISÕES CORRETAS</span>
                    <span class="valor-metrica-fim">${a} / ${t}</span>
                </div>
                <div class="card-metrica-fim">
                    <span class="label-metrica-fim">DANO ELETROMAGNÉTICO</span>
                    <span class="valor-metrica-fim">${estatisticasPartida.danoTotalCausado} PV</span>
                </div>
                <div class="card-metrica-fim">
                    <span class="label-metrica-fim">TURNOS DE COMBATE</span>
                    <span class="valor-metrica-fim">${numeroTurno}</span>
                </div>
            </div>
        `;
        telaFim.insertBefore(painelRel, botoesFim);
    }

    const verificarFimBase = verificarFimDeJogo;
    verificarFimDeJogo = function() {
        const terminou = verificarFimBase();
        if (terminou) {
            agendarTimerBatalha(() => renderizarRelatorioNaTelaFim(), 2250);
        }
        return terminou;
    };

    // ---------------------------------------------------------
    // 4. ATUALIZAÇÃO DO MANUAL DE CAMPO (REGRAS, MAPAS E RPG)
    // ---------------------------------------------------------
    if (typeof codexDados !== 'undefined') {
        codexDados.regras.conteudo = `
            <div class="codex-grid-guia">
                <div class="codex-card-guia">
                    <h4><img src="assets/atk.png" class="icone-hud" alt="Modos"> MODOS DE JOGO</h4>
                    <p><strong>Duelo Livre:</strong> Escolha o Guardião, o rival e qualquer uma das 5 Arenas.</p>
                    <p><strong>Campanha:</strong> 5 fases com história, conquistas e PV persistente (+20 PV ao avançar).</p>
                </div>

                <div class="codex-card-guia amarelo">
                    <h4><img src="assets/pv.png" class="icone-hud" alt="Recursos"> RECURSOS DO TURNO</h4>
                    <p><img src="assets/pv.png" class="icone-hud" alt="PV"> <strong>PV:</strong> Zere a vida do rival para vencer.</p>
                    <p><img src="assets/en.png" class="icone-hud" alt="EN"> <strong>EN:</strong> Começa em 10 e recupera +4 por turno.</p>
                    <p><img src="assets/ult.png" class="icone-hud" alt="ULT"> <strong>ULT:</strong> 3 previsões certas liberam o golpe especial.</p>
                </div>

                <div class="codex-card-guia verde">
                    <h4><img src="assets/icon_dominio.png" class="icone-hud" alt="RPG"> DOMÍNIO & RPG</h4>
                    <p>Acerte previsões físicas para subir seu <strong>Domínio</strong> com cada Guardião.</p>
                    <p>Aos <strong>3, 6 e 10 acertos</strong>, ganhe <strong>Pontos</strong> na aba do personagem para instalar +PV, +Dano ou +ULT inicial.</p>
                </div>
            </div>

            <div class="codex-secao" style="margin-top: 12px; margin-bottom: 0;">
                <h4><img src="assets/icon_pontos.png" class="icone-hud" alt="Fluxo"> FLUXO DO COMBATE & ATALHOS</h4>
                <p><strong>1. Escolha a Ação</strong> (<span class="kbd-atalho">1</span> Básica, <span class="kbd-atalho">2</span> ULT ou <span class="kbd-atalho">3</span> Descansar) → <strong>2. Calibre os Parâmetros</strong> observando a Telemetria (<span class="kbd-atalho">ENTER</span> confirma) → <strong>3. Acerte a Previsão Física</strong> (<span class="kbd-atalho">1</span> ou <span class="kbd-atalho">2</span>) para causar impacto máximo! Use <span class="kbd-atalho">ESC</span> para pausar.</p>
            </div>
        `;

        codexDados.lore.conteudo = `
            <div class="codex-secao">
                <h4>O FENÔMENO E AS CONDIÇÕES FÍSICAS DE ARENA</h4>
                <p>O <strong>Pulso de Œrsted</strong> alterou as propriedades eletromagnéticas de 5 setores da cidade. Tanto no Modo Campanha quanto no Duelo Livre, cada mapa aplica um <strong>Bônus</strong> e uma <strong>Penalidade Física</strong> reais sobre os combatentes:</p>
            </div>
            <div class="codex-secao">
                <h4>OS 5 CENÁRIOS E SEUS MODIFICADORES</h4>
                <div class="codex-grid-cenarios">
                    <div class="codex-card-cenario">
                        <div class="codex-img-cenario-wrapper" style="border-color: #00e5ff;">
                            <img src="assets/bg_ciclotron.png" alt="Ciclotron de Partículas">
                        </div>
                        <div class="codex-info-cenario">
                            <div>
                                <h5 style="color: #00e5ff;">1. CICLOTRON DE PARTÍCULAS (LORENTZ)</h5>
                                <span class="codex-sub-cenario">Condição: VÁCUO DE ACELERAÇÃO</span>
                                <p>Feixes de íons viajam sem atrito atmosférico sob campo constante. <strong>Bônus:</strong> +15% de dano em todos os ataques básicos. <strong>Penalidade:</strong> Escudos gerados têm -15% de eficiência.</p>
                            </div>
                            <span class="codex-tag-fisica-cenario" style="border-color: #00e5ff; color: #00e5ff;">Campo: B = 3 T (⊗ Entrando) • +15% Atk Básico | -15% Escudos</span>
                        </div>
                    </div>

                    <div class="codex-card-cenario">
                        <div class="codex-img-cenario-wrapper" style="border-color: #f1c40f;">
                            <img src="assets/bg_usina.png" alt="Usina de Indução">
                        </div>
                        <div class="codex-info-cenario">
                            <div>
                                <h5 style="color: #f1c40f;">2. USINA DE INDUÇÃO (FARADAY)</h5>
                                <span class="codex-sub-cenario">Condição: CORRENTES DE FOUCAULT</span>
                                <p>Turbinas geram força eletromotriz contínua, mas induzem correntes parasitas no solo. <strong>Bônus:</strong> +1 EN extra recuperado por turno. <strong>Penalidade:</strong> Descanso Tático cura apenas +6 PV.</p>
                            </div>
                            <span class="codex-tag-fisica-cenario" style="border-color: #f1c40f; color: #f1c40f;">Campo: B = 4 T (⊙ Saindo) • +1 EN/turno | Descanso: 6 PV</span>
                        </div>
                    </div>

                    <div class="codex-card-cenario">
                        <div class="codex-img-cenario-wrapper" style="border-color: #ff5252;">
                            <img src="assets/bg_forja.png" alt="Forja Ferro-Magnética">
                        </div>
                        <div class="codex-info-cenario">
                            <div>
                                <h5 style="color: #ff5252;">3. FORJA FERRO-MAGNÉTICA (AMPÈRE)</h5>
                                <span class="codex-sub-cenario">Condição: CALOR DE CURIE & FERRO</span>
                                <p>Núcleos ferromagnéticos amplificam barreiras, mas a temperatura extrema desgasta sobrecargas. <strong>Bônus:</strong> +15% em qualquer Escudo ativado. <strong>Penalidade:</strong> Usar Ultimato drena -4 PV pelo calor.</p>
                            </div>
                            <span class="codex-tag-fisica-cenario" style="border-color: #ff5252; color: #ff5252;">Campo: B = 5 T (⊗ Entrando) • +15% Escudos | -4 PV ao usar ULT</span>
                        </div>
                    </div>

                    <div class="codex-card-cenario">
                        <div class="codex-img-cenario-wrapper" style="border-color: #18ffff;">
                            <img src="assets/bg_boreal.png" alt="Observatório Boreal">
                        </div>
                        <div class="codex-info-cenario">
                            <div>
                                <h5 style="color: #18ffff;">4. OBSERVATÓRIO BOREAL (WILHELM)</h5>
                                <span class="codex-sub-cenario">Condição: FRIO SUPERCONDUTOR</span>
                                <p>O frio criogênico zera a resistência das bobinas, mas congela circuitos instáveis. <strong>Bônus:</strong> Todas as ações custam -1 EN (mín. 1). <strong>Penalidade:</strong> -1 EN regenerado por turno e -4 PV ao errar previsão.</p>
                            </div>
                            <span class="codex-tag-fisica-cenario" style="border-color: #18ffff; color: #18ffff;">Campo: B = 3 T (⊙ Saindo) • -1 EN Custo | -1 EN/turno e -4 PV erro</span>
                        </div>
                    </div>

                    <div class="codex-card-cenario">
                        <div class="codex-img-cenario-wrapper" style="border-color: #e040fb;">
                            <img src="assets/bg_nucleo.png" alt="Núcleo de Alta Tensão">
                        </div>
                        <div class="codex-info-cenario">
                            <div>
                                <h5 style="color: #e040fb;">5. NÚCLEO DE ALTA TENSÃO (OHM)</h5>
                                <span class="codex-sub-cenario">Condição: TEMPESTADE DE PLASMA</span>
                                <p>O reator central ioniza o ar com descargas extremas. <strong>Bônus:</strong> Todos os Ultimatos causam +20% de dano. <strong>Penalidade:</strong> Errar uma previsão física provoca arco voltaico de -6 PV.</p>
                            </div>
                            <span class="codex-tag-fisica-cenario" style="border-color: #e040fb; color: #e040fb;">Campo: B = 6 T (⊗ Entrando) • +20% Dano ULT | -6 PV ao errar</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // Funções globais para instalar/resetar módulos RPG dentro do Manual de Campo
    window.instalarModuloRpgCodex = function(idGuardiao, idModulo) {
        const pcTotal = obterPontosCalibracaoTotais(idGuardiao);
        if (!upgradesSalvos[idGuardiao]) upgradesSalvos[idGuardiao] = [];
        const instalados = upgradesSalvos[idGuardiao];

        if (instalados.includes(idModulo) || instalados.length >= pcTotal) return;
        audioManager.tocarCura ? audioManager.tocarCura() : audioManager.tocarClique();
        instalados.push(idModulo);
        localStorage.setItem(CHAVE_UPGRADES, JSON.stringify(upgradesSalvos));
        window.mudarAbaCodex(idGuardiao);
        renderizarSelecao();
    };

    window.resetarModulosRpgCodex = function(idGuardiao) {
        audioManager.tocarClique();
        upgradesSalvos[idGuardiao] = [];
        localStorage.setItem(CHAVE_UPGRADES, JSON.stringify(upgradesSalvos));
        window.mudarAbaCodex(idGuardiao);
        renderizarSelecao();
    };

    // Sobrescreve mudarAbaCodex para injetar a Barra de Domínio + Árvore de Upgrades RPG
    const mudarAbaCodexBase = mudarAbaCodex;
    window.mudarAbaCodex = function(chaveAba) {
        mudarAbaCodexBase(chaveAba);

        let idLimpo = chaveAba;
        if (idLimpo === 'bobina') idLimpo = 'ampere';
        if (idLimpo === 'polaris') idLimpo = 'wilhelm';

        const dados = codexDados[idLimpo];
        if (!dados || !dados.isLore) return;

        const containerDetalhes = document.querySelector('#codex-conteudo .codex-detalhes');
        if (!containerDetalhes) return;

        const reg = dominioSalvo[idLimpo] || { acertos: 0, tentativas: 0 };
        const pctDominio = Math.min(100, Math.round((reg.acertos / 10) * 100));
        const precisaoHistorica = reg.tentativas > 0 ? Math.round((reg.acertos / reg.tentativas) * 100) : 0;

        const pcTotal = obterPontosCalibracaoTotais(idLimpo);
        const instalados = upgradesSalvos[idLimpo] || [];
        const pcRestantes = Math.max(0, pcTotal - instalados.length);

        // Atualiza o badge de PV da ficha no Codex caso o Capacitor (+15 PV) esteja instalado
        const bonusAtual = window.obterBonusUpgradeGuardiao(idLimpo);
        const badgePvEl = document.querySelector('#codex-conteudo .badge-ficha-codex.pv');
        if (badgePvEl && metaFichasCodex[idLimpo]) {
            const pvBaseNum = parseInt(metaFichasCodex[idLimpo].pv, 10) || 100;
            badgePvEl.innerHTML = `<img src="assets/pv.png" class="icone-hud" alt="PV"> ${pvBaseNum + bonusAtual.pvExtra} PV${bonusAtual.pvExtra > 0 ? ' (+15)' : ''}`;
        }

        let nivelTitulo = "INICIANTE (0/10)";
        if (pctDominio >= 100) nivelTitulo = "MESTRE DO FLUXO";
        else if (pctDominio >= 60) nivelTitulo = "PESQUISADOR AVANÇADO";
        else if (pctDominio >= 30) nivelTitulo = "TÉCNICO CALIBRADOR";

        const boxDominio = document.createElement('div');
        boxDominio.className = 'box-dominio-codex';
        boxDominio.innerHTML = `
            <div class="topo-dominio-codex">
                <span class="titulo-dominio-codex"><img src="assets/icon_dominio.png" class="icone-hud" alt="Domínio"> DOMÍNIO TEÓRICO ACUMULADO</span>
                <span class="status-dominio-codex">${pctDominio}% • ${nivelTitulo}</span>
            </div>
            <div class="barra-dominio-moldura">
                <div class="barra-dominio-fill" style="width: ${pctDominio}%;"></div>
            </div>
            <span class="sub-dominio-codex">
                Previsões corretas com ${dados.titulo}: ${reg.acertos} acerto(s) em ${reg.tentativas} tentativa(s) (Precisão: ${precisaoHistorica}%) • Desbloqueia 1 ponto aos 3, 6 e 10 acertos!
            </span>
        `;

        // Seção de Upgrades RPG
        const boxUpgrades = document.createElement('div');
        boxUpgrades.className = 'secao-upgrades-rpg';
        const cardsHtml = CATALOGO_MODULOS_RPG.map(mod => {
            const jaInstalado = instalados.includes(mod.id);
            const podeInstalar = !jaInstalado && pcRestantes >= mod.custo;
            return `
                <div class="card-modulo-rpg ${jaInstalado ? 'instalado' : ''}">
                    <div>
                        <div class="nome-modulo-rpg">${mod.nome}</div>
                        <p class="desc-modulo-rpg">${mod.desc}</p>
                    </div>
                    <button type="button"
                        class="btn-instalar-modulo-rpg ${jaInstalado ? 'ativo' : ''}"
                        ${(!podeInstalar && !jaInstalado) ? 'disabled' : ''}
                        onclick="instalarModuloRpgCodex('${idLimpo}', '${mod.id}')">
                        ${jaInstalado ? 'INSTALADO' : (podeInstalar ? 'INSTALAR (1 PC)' : 'REQUER +PC')}
                    </button>
                </div>
            `;
        }).join('');

        boxUpgrades.innerHTML = `
            <div class="topo-upgrades-rpg">
                <span class="titulo-upgrades-rpg">MÓDULOS DE APRIMORAMENTO</span>
                <div class="painel-pc-rpg">
                    <span class="badge-pc-disponivel"><img src="assets/icon_pontos.png" class="icone-hud" alt="Pontos"> PONTOS: ${pcRestantes} / ${pcTotal}</span>
                    ${instalados.length > 0 ? `<button type="button" class="btn-reset-upgrades-guardiao" onclick="resetarModulosRpgCodex('${idLimpo}')">RESETAR</button>` : ''}
                </div>
            </div>
            <div class="grade-cards-upgrade-rpg">
                ${cardsHtml}
            </div>
        `;

        const secoesEl = containerDetalhes.querySelector('.codex-secoes-grid');
        if (secoesEl) {
            containerDetalhes.insertBefore(boxDominio, secoesEl);
            containerDetalhes.insertBefore(boxUpgrades, secoesEl);
        } else {
            containerDetalhes.appendChild(boxDominio);
            containerDetalhes.appendChild(boxUpgrades);
        }
    };

    const btnResetSim = document.getElementById('btn-confirm-reset-sim');
    if (btnResetSim) {
        btnResetSim.addEventListener('click', () => {
            localStorage.removeItem(CHAVE_DOMINIO);
            localStorage.removeItem(CHAVE_UPGRADES);
            dominioSalvo = {};
            upgradesSalvos = {};
            renderizarSelecao();
        });
    }
})();

// =========================================================
// OTIMIZAÇÃO MOBILE & WEB: ROTAÇÃO E ÁUDIO EM SEGUNDO PLANO
// =========================================================
(function inicializarOtimizacaoMobile() {
    // 1. Injeta o aviso de modo paisagem no body
    if (!document.getElementById('aviso-girar-celular')) {
        const aviso = document.createElement('div');
        aviso.id = 'aviso-girar-celular';
        aviso.innerHTML = `
            <div class="box-girar-celular">
                <div class="icone-celular-girar"></div>
                <h2>GIRE O CELULAR</h2>
                <p>Guardiões do Fluxo foi projetado em formato Arcade Widescreen. Vire o aparelho na horizontal para jogar!</p>
            </div>
        `;
        document.body.appendChild(aviso);
    }

    // 2. Recalcula o auto-scale ao girar o celular (com leve delay para a barra do navegador assentar)
    window.addEventListener('orientationchange', () => {
        setTimeout(atualizarEscalaGabineteArcade, 180);
    });

    // 3. Pausa a BGM ao minimizar o navegador/bloquear a tela e retoma ao voltar
    let bgmEstavaTocandoAntes = false;
    document.addEventListener('visibilitychange', () => {
        if (typeof audioManager === 'undefined') return;
        if (document.hidden) {
            bgmEstavaTocandoAntes = audioManager.musicaAtivada && audioManager.bgmAudio && !audioManager.bgmAudio.paused;
            if (bgmEstavaTocandoAntes) {
                audioManager.pararBossBGM?.();
                audioManager.bgmAudio.pause();
            }
        } else if (bgmEstavaTocandoAntes && audioManager.musicaAtivada) {
            audioManager.iniciarBGM();
            bgmEstavaTocandoAntes = false;
        }
    });
})();

// =========================================================
// POLIMENTO FINAL: ABA FERNANDES NO CODEX & ÍCONES DE SETA
// =========================================================
(function finalizarPolimentoUISetasECodex() {
    const HTML_SETA = '<img src="assets/icone_seta.png" class="icone-seta-ui" alt=">">';

    // 1. Garante que a aba do Fernandes apareça no Codex quando desbloqueado
    function sincronizarAbaFernandesNoCodex() {
        const navCodex = document.querySelector('.codex-navegacao');
        if (!navCodex) return;

        let btnF = document.getElementById('btn-aba-codex-fernandes');
        const desbloqueado = typeof fernandesEstaDesbloqueado === 'function' && fernandesEstaDesbloqueado();

        if (desbloqueado) {
            if (!btnF) {
                btnF = document.createElement('button');
                btnF.id = 'btn-aba-codex-fernandes';
                btnF.type = 'button';
                btnF.className = 'btn-aba-codex aba-personagem';
                btnF.setAttribute('data-aba', 'fernandes');
                btnF.innerText = 'FERNANDES';
                btnF.addEventListener('click', () => window.mudarAbaCodex('fernandes'));
                navCodex.appendChild(btnF);
            }
        } else if (btnF) {
            btnF.remove();
        }
    }

    const btnCodexEl = document.getElementById('btn-codex');
    if (btnCodexEl) {
        btnCodexEl.addEventListener('click', sincronizarAbaFernandesNoCodex);
    }
    sincronizarAbaFernandesNoCodex();

    const HTML_SETA_ESQ = '<img src="assets/icone_seta.png" class="icone-seta-ui invertida" alt="<">';

    // 2. Substitui todos os emojis/caracteres de seta (direita e esquerda) por icone_seta.png
    function substituirSetasPorIcone() {
        const seletores = '.btn-retro, .btn-comecar-titulo, .seta-modulo, .seta-piscante';
        document.querySelectorAll(seletores).forEach(el => {
            if (el.querySelector('.icone-seta-ui')) return;
            let html = el.innerHTML;
            if (/[▶►→➜➤◀◄←]/.test(html)) {
                html = html.replace(/[▶►→➜➤]/g, HTML_SETA);
                html = html.replace(/[◀◄←]/g, HTML_SETA_ESQ);
                el.innerHTML = html;
            }
        });
    }

    substituirSetasPorIcone();
    window.addEventListener('DOMContentLoaded', substituirSetasPorIcone);
})();
// =========================================================
// MODAL DE CRÉDITOS (CONFIGURAÇÕES)
// =========================================================
(function conectarModalCreditos() {
    const btnAbrir = document.getElementById('btn-abrir-creditos');
    const btnFechar = document.getElementById('btn-fechar-creditos');
    const modal = document.getElementById('modal-creditos');
    if (!btnAbrir || !modal) return;

    btnAbrir.addEventListener('click', () => {
        audioManager.tocarClique();
        modal.classList.remove('hidden');
    });

    if (btnFechar) {
        btnFechar.addEventListener('click', () => {
            audioManager.tocarClique();
            modal.classList.add('hidden');
        });
    }

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            audioManager.tocarClique();
            modal.classList.add('hidden');
        }
    });
})();

// =========================================================
// TEXTOS CURTOS NA CAIXA DE ACERTO / FALHA (#feedback-causa)
// =========================================================
(function encurtarFeedbackCombate() {
    const elCausa = document.getElementById('feedback-causa');
    if (!elCausa) return;

    function resumirTexto(txt) {
        if (!txt) return txt;
        let t = txt
            .replace(/^\[SOBRECARGA \+4 DANO\]\s*/i, 'Crítico (+4)! ')
            .replace(/^(Acertou|Errou|Cálculo exato)!\s*/i, '')
            .replace(/\s*\(Escudo inimigo mitigou parte do dano!\)/i, ' (Escudo reduziu)')
            .replace(/\s*\(Seu escudo mitigou o impacto!\)/i, ' (Escudo reduziu)')
            .replace(/Você focou em recuperar suas forças e estabilizar o circuito!/i, 'Circuito estabilizado: PV e EN recuperados.')
            .replace(/Previsão incorreta! O Ultimato perdeu estabilidade e causou (\d+) de dano reduzido\./i, 'Previsão incorreta: Ultimato instável ($1 de dano).')
            .trim();
            

        // Se ainda passar de 95 caracteres, corta na primeira frase ou resume com reticências
        if (t.length > 95) {
            const primeiraFrase = t.split(/[.!]/)[0];
            if (primeiraFrase.length >= 25 && primeiraFrase.length <= 95) {
                t = primeiraFrase + '.';
            } else {
                t = t.slice(0, 92).trim() + '...';
            }
        }
        return t;
    }

    const observer = new MutationObserver(() => {
        const atual = elCausa.textContent;
        const curto = resumirTexto(atual);
        if (curto !== atual) {
            elCausa.textContent = curto;
        }
    });

    observer.observe(elCausa, { childList: true, characterData: true, subtree: true });
})();

// =========================================================
// SELETOR INTERATIVO DA ABA ANOMALIA (ZERO SCROLL)
// =========================================================
(function ativarSeletorAnomaliaCodex() {
    window.selecionarSetorAnomalia = function(num) {
        const bioma = estagiosCampanha[num] || estagiosCampanha[1];
        const idBoss = ordemChefesCampanha[num - 1] || 'lorentz';
        const boss = guardioesData.find(g => g.id === idBoss) || { nome: idBoss, retrato: `assets/${idBoss}.png` };

        document.querySelectorAll('.anomalia-thumb-btn').forEach(btn => {
            btn.classList.toggle('ativa', parseInt(btn.dataset.setor, 10) === num);
        });

        const painel = document.getElementById('anomalia-detalhe-ativo');
        if (!painel) return;

        const partes = (bioma.efeitoResumo || "").split('|');
        const txtBonus = (partes[0] || "").replace(/Bônus:\s*/i, '').trim();
        const txtNerf = (partes[1] || "").replace(/Penalidade:\s*/i, '').trim();
        const simb = bioma.sentido === 'entrando' ? '⊗ Entrando' : '⊙ Saindo';

        painel.style.setProperty('--cor-anomalia', bioma.corTema);
        painel.innerHTML = `
            <div class="anomalia-img-destaque">
                <img src="${bioma.bg}" alt="${bioma.nomeCurto}">
                <span class="anomalia-badge-efeito" style="color:${bioma.corTema}; border-color:${bioma.corTema};">${bioma.efeitoTitulo}</span>
            </div>

            <div class="anomalia-info-destaque">
                <div class="anomalia-topo-destaque">
                    <div>
                        <h4 style="color:${bioma.corTema};">0${num}. ${bioma.setor.replace(/^\d+\.\s*/, '')}</h4>
                        <span class="anomalia-sub-destaque">${bioma.subtitulo}</span>
                    </div>
                    <div class="anomalia-boss-pill">
                        <img src="${boss.retrato}" alt="${boss.nome}">
                        <span>${boss.nome.toUpperCase()}</span>
                    </div>
                </div>

                <p class="anomalia-lore-txt">${bioma.lore}</p>

                <div class="anomalia-chips-grid">
                    <div class="anomalia-chip campo">
                        <i>CAMPO</i>
                        <span>B = ${bioma.campoB} T (${simb})</span>
                    </div>
                    <div class="anomalia-chip bonus">
                        <i>BÔNUS</i>
                        <span>${txtBonus}</span>
                    </div>
                    <div class="anomalia-chip nerf">
                        <i>PENALIDADE</i>
                        <span>${txtNerf}</span>
                    </div>
                </div>
            </div>
        `;
    };

    const mudarOriginal = window.mudarAbaCodex;
    window.mudarAbaCodex = function(chaveAba) {
        mudarOriginal(chaveAba);
        if (chaveAba !== 'lore') return;

        const container = document.getElementById('codex-conteudo');
        if (!container) return;

        let thumbsHtml = '';
        for (let i = 1; i <= 5; i++) {
            const b = estagiosCampanha[i];
            thumbsHtml += `
                <button type="button" class="anomalia-thumb-btn ${i === 1 ? 'ativa' : ''}" data-setor="${i}" style="--cor-setor:${b.corTema};" onclick="audioManager.tocarClique(); selecionarSetorAnomalia(${i})">
                    <img src="${b.bg}" alt="${b.nomeCurto}">
                    <span>0${i}. ${b.nomeCurto.toUpperCase()}</span>
                </button>
            `;
        }

        container.innerHTML = `
            <div class="anomalia-wrapper-interativo">
                <div class="anomalia-intro-compacta">
                    <span class="anomalia-tag-pulso">PULSO DE ŒRSTED</span>
                    <p>A anomalia eletromagnética alterou 5 setores da cidade. Selecione uma arena para ver seu campo e modificadores:</p>
                </div>
                <div class="anomalia-grid-thumbs">${thumbsHtml}</div>
                <div id="anomalia-detalhe-ativo" class="anomalia-detalhe-card"></div>
            </div>
        `;
        window.selecionarSetorAnomalia(1);
    };
})();

// =========================================================
// POLIMENTO: CONTEXTO NA PAUSA & CARD DE FIM (DUELO LIVRE)
// =========================================================
(function polirPausaEFimDueloLivre() {
    // 1. Atualiza o subtítulo da Pausa com os combatentes e o turno atual
    if (typeof abrirModalPausaPadrao === 'function') {
        const abrirPausaOrig = abrirModalPausaPadrao;
        abrirModalPausaPadrao = function() {
            abrirPausaOrig();
            if (pausaConfigOpcoes) pausaConfigOpcoes.classList.remove('hidden');
            const ctxEl = document.getElementById('pausa-contexto-duelo');
            if (ctxEl && jogadorAtual && inimigoAtual) {
                const bioma = estagiosCampanha[estagioCenarioAtual];
                const arenaTxt = bioma ? bioma.nomeCurto.toUpperCase() : 'ARENA';
                ctxEl.innerText = `${jogadorAtual.nome.toUpperCase()} VS ${inimigoAtual.nome.toUpperCase()} • ${arenaTxt} • TURNO 0${numeroTurno}`;
            }
        };
    }

    // 2. Transforma a mensagem simples do Duelo Livre em Card Visual com Sprite
    const msgFimEl = document.getElementById('mensagem-fim');
    if (msgFimEl) {
        const obsFim = new MutationObserver(() => {
            if (modoCampanhaAtivo || msgFimEl.querySelector('.card-fim-duelo-livre')) return;
            const txt = (msgFimEl.textContent || '').trim();
            const isDerrota = txt.includes('sobrecarga e foi derrotado');
            const isVitoria = txt.includes('Guardião adversário foi derrotado');
            if (!isDerrota && !isVitoria) return;

            const bioma = estagiosCampanha[estagioCenarioAtual] || estagiosCampanha[1];
            const destaque = isVitoria ? jogadorAtual : inimigoAtual;
            const nomeDest = destaque ? destaque.nome.toUpperCase() : 'GUARDIÃO';
            const spriteDest = destaque
                ? `assets/${destaque.id}_body${isVitoria ? '_atk' : ''}.png`
                : '';

            msgFimEl.innerHTML = `
                <div class="card-fim-duelo-livre ${isVitoria ? 'vitoria' : 'derrota'}">
                    <div class="box-sprite-fim-livre">
                        <img src="${spriteDest}" alt="${nomeDest}">
                    </div>
                    <div class="info-fim-duelo-livre">
                        <span class="tag-fim-livre">${isVitoria ? 'VENCEDOR DO DUELO' : 'DERROTA NA ARENA'} • ${bioma.nomeCurto.toUpperCase()}</span>
                        <h4>${isVitoria ? `${nomeDest} DOMINOU O FLUXO!` : `${nomeDest} SUPEROU SEU CIRCUITO`}</h4>
                        <p>${isVitoria
                            ? 'Seus cálculos eletromagnéticos mantiveram o controle total da arena.'
                            : 'Recalibre seus parâmetros físicos ou teste uma nova estratégia na revanche!'}</p>
                    </div>
                </div>
            `;
        });
        obsFim.observe(msgFimEl, { childList: true, characterData: true });
    }
})();

let canvasPreviaHD = null;
let ctxPreviaHD = null;

const ehDispositivoLeve =
    window.matchMedia('(pointer: coarse)').matches ||
    (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);

function otimizarShadowBlurCanvas(contexto) {
    if (!contexto || contexto.__shadowOtimizado) return;
    contexto.__shadowOtimizado = true;
    const desc = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'shadowBlur');
    if (!desc || !desc.set) return;
    Object.defineProperty(contexto, 'shadowBlur', {
        get() { return 0; },
        set() { desc.set.call(this, 0); }
    });
}

if (ctx) otimizarShadowBlurCanvas(ctx);

let previaTinhaDesenho = false;

function obterContextoPreviaHD() {
    if (ctxPreviaHD) return ctxPreviaHD;
    const arenaEl = document.getElementById('arenaCanvas');
    const container = document.getElementById('arena-container');
    if (!arenaEl || !container) return null;

    canvasPreviaHD = document.createElement('canvas');
    canvasPreviaHD.id = 'previaCanvasHD';
    canvasPreviaHD.width = 960;
    canvasPreviaHD.height = 525;
    canvasPreviaHD.style.cssText = `
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 6;
        image-rendering: auto;
    `;
    arenaEl.insertAdjacentElement('afterend', canvasPreviaHD);

    ctxPreviaHD = canvasPreviaHD.getContext('2d');
    ctxPreviaHD.imageSmoothingEnabled = true;
    otimizarShadowBlurCanvas(ctxPreviaHD);
    return ctxPreviaHD;
}

function atualizarPreviaFisicaHD() {
    const precisaDesenhar = (faseAtual === 3 || faseAtual === 4) && !efeitoCanvas;
    if (!precisaDesenhar && !previaTinhaDesenho) return;

    const c = obterContextoPreviaHD();
    if (!c) return;
    c.clearRect(0, 0, 960, 525);

    if (precisaDesenhar && typeof desenharPreviaFisicaCanvas === 'function') {
        desenharPreviaFisicaCanvas(c);
        previaTinhaDesenho = true;
    } else {
        previaTinhaDesenho = false;
    }
}

// =========================================================
// PRÉ-VISUALIZAÇÃO FÍSICA HOLOGRÁFICA NO CANVAS (FASES 3 E 4)
// =========================================================
function desenharPreviaFisicaCanvas(contexto) {
    const emTurnoP2Pvp = !!window.modoPvpAtivo && !turnoDoJogador;
    const ativoPrevia = emTurnoP2Pvp ? inimigoAtual : jogadorAtual;
    if (!contexto || !canvas || (faseAtual !== 3 && faseAtual !== 4) || efeitoCanvas || !ativoPrevia) return;
    if (!turnoDoJogador && !emTurnoP2Pvp) return;

    const id = ativoPrevia.id;
    const isUlt = !!modoUltimatoSelecionado;
    const t = obterTempoArena() / 1000;

    const xOrig = emTurnoP2Pvp ? 735 : 245;
    const xDest = emTurnoP2Pvp ? 245 : 735;
    const yBase = 275;
    const xCentro = (xOrig + xDest) / 2;

    // --- Helpers visuais (HUD Pill, Mira Tática e Formas Chanfradas) ---
    function desenharRoundRect(x, y, w, h, r) {
        contexto.beginPath();
        contexto.moveTo(x + r, y);
        contexto.lineTo(x + w - r, y);
        contexto.quadraticCurveTo(x + w, y, x + w, y + r);
        contexto.lineTo(x + w, y + h - r);
        contexto.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        contexto.lineTo(x + r, y + h);
        contexto.quadraticCurveTo(x, y + h, x, y + h - r);
        contexto.lineTo(x, y + r);
        contexto.quadraticCurveTo(x, y, x + r, y);
        contexto.closePath();
    }

    function desenharPlacaChanfrada(x, y, w, h, chanfro) {
        contexto.beginPath();
        contexto.moveTo(x + chanfro, y);
        contexto.lineTo(x + w - chanfro, y);
        contexto.lineTo(x + w, y + chanfro);
        contexto.lineTo(x + w, y + h - chanfro);
        contexto.lineTo(x + w - chanfro, y + h);
        contexto.lineTo(x + chanfro, y + h);
        contexto.lineTo(x, y + h - chanfro);
        contexto.lineTo(x, y + chanfro);
        contexto.closePath();
    }

    function desenharPillHUD(cx, cy, titulo, detalhe, cor) {
        contexto.save();
        contexto.font = 'bold 17px "VT323", monospace';
        const textoCompleto = detalhe ? `${titulo}  •  ${detalhe}` : titulo;
        const larg = Math.max(150, contexto.measureText(textoCompleto).width + 28);
        const alt = 28;
        const rx = Math.round(cx - larg / 2);
        const ry = Math.round(cy - alt / 2);

        desenharRoundRect(rx, ry, larg, alt, 6);
        contexto.fillStyle = 'rgba(7, 12, 20, 0.90)';
        contexto.fill();

        contexto.strokeStyle = 'rgba(255, 255, 255, 0.14)';
        contexto.lineWidth = 1;
        contexto.stroke();

        contexto.fillStyle = cor;
        desenharRoundRect(rx, ry, 4, alt, 2);
        contexto.fill();

        contexto.fillStyle = 'rgba(255, 255, 255, 0.08)';
        contexto.fillRect(rx + 6, ry + 1, larg - 12, 1);

        contexto.textAlign = 'center';
        contexto.textBaseline = 'middle';
        contexto.fillStyle = '#eaf2f8';
        contexto.shadowBlur = 8;
        contexto.shadowColor = cor;
        contexto.fillText(textoCompleto, cx + 2, cy + 1);
        contexto.restore();
    }

    function desenharMiraTatica(mx, my, raio, cor) {
        contexto.save();
        contexto.translate(mx, my);

        contexto.save();
        contexto.rotate(t * 1.4);
        contexto.strokeStyle = cor;
        contexto.lineWidth = 2.4;
        contexto.shadowBlur = 14;
        contexto.shadowColor = cor;
        for (let q = 0; q < 4; q++) {
            const a0 = q * (Math.PI / 2) + 0.22;
            contexto.beginPath();
            contexto.arc(0, 0, raio, a0, a0 + 0.85);
            contexto.stroke();
        }
        contexto.restore();

        contexto.save();
        contexto.rotate(-t * 1.0);
        contexto.strokeStyle = 'rgba(255, 255, 255, 0.35)';
        contexto.lineWidth = 1.2;
        contexto.setLineDash([4, 6]);
        contexto.beginPath();
        contexto.arc(0, 0, raio * 0.65, 0, Math.PI * 2);
        contexto.stroke();
        contexto.restore();

        contexto.strokeStyle = 'rgba(255, 255, 255, 0.45)';
        contexto.lineWidth = 1;
        contexto.beginPath();
        contexto.moveTo(-raio - 6, 0); contexto.lineTo(-raio * 0.4, 0);
        contexto.moveTo(raio * 0.4, 0); contexto.lineTo(raio + 6, 0);
        contexto.moveTo(0, -raio - 6); contexto.lineTo(0, -raio * 0.4);
        contexto.moveTo(0, raio * 0.4); contexto.lineTo(0, raio + 6);
        contexto.stroke();

        contexto.beginPath();
        contexto.arc(0, 0, 3.5 + Math.sin(t * 7) * 1.2, 0, Math.PI * 2);
        contexto.fillStyle = cor;
        contexto.fill();
        contexto.restore();
    }

    contexto.save();

    // =========================================================
    // 1. LORENTZ — Arcos Ionizados com Rastro / Railgun Pulsante
    // =========================================================
    if (id === 'lorentz') {
        if (!isUlt) {
            const v = parseInt(document.getElementById('input-v')?.value || "3", 10);
            const q = parseInt(document.getElementById('input-carga')?.value || "1", 10);
            const raio = v / (arenaAtual.campoB || 3);
            const alturaArco = Math.max(42, 152 - (v * 13));
            const corQ = q > 0 ? '#ff5252' : '#00e5ff';
            const velFluxo = 0.32 + v * 0.065;

            // Eixo central com gradiente
            const gradEixo = contexto.createLinearGradient(xOrig, yBase, xDest, yBase);
            gradEixo.addColorStop(0, 'rgba(0, 229, 255, 0.35)');
            gradEixo.addColorStop(0.5, 'rgba(77, 166, 255, 0.12)');
            gradEixo.addColorStop(1, 'rgba(0, 229, 255, 0.35)');
            contexto.strokeStyle = gradEixo;
            contexto.lineWidth = 1.2;
            contexto.setLineDash([5, 6]);
            contexto.beginPath();
            contexto.moveTo(xOrig, yBase);
            contexto.lineTo(xDest, yBase);
            contexto.stroke();
            contexto.setLineDash([]);

            // Arcos simétricos com aura + linha neon + feixes com rastro
            [-1, 1].forEach(dir => {
                const pulsoArco = Math.sin(t * 3.5) * 3;
                const hAtual = alturaArco + pulsoArco;

                contexto.beginPath();
                for (let s = 0; s <= 32; s++) {
                    const f = s / 32;
                    const px = xOrig + (xDest - xOrig) * f;
                    const py = yBase + dir * Math.sin(f * Math.PI) * hAtual;
                    if (s === 0) contexto.moveTo(px, py);
                    else contexto.lineTo(px, py);
                }
                contexto.strokeStyle = 'rgba(0, 229, 255, 0.16)';
                contexto.lineWidth = 9;
                contexto.stroke();

                contexto.strokeStyle = 'rgba(0, 229, 255, 0.78)';
                contexto.lineWidth = 2.2;
                contexto.setLineDash([10, 8]);
                contexto.lineDashOffset = -t * (38 + v * 9);
                contexto.shadowBlur = 14;
                contexto.shadowColor = '#00e5ff';
                contexto.stroke();
                contexto.setLineDash([]);

                // 3 partículas com cauda luminosa deslizando no arco
                for (let p = 0; p < 3; p++) {
                    const fBase = ((t * velFluxo + p / 3) % 1);
                    for (let tail = 0; tail < 5; tail++) {
                        const f = Math.max(0, fBase - tail * 0.018);
                        const px = xOrig + (xDest - xOrig) * f;
                        const py = yBase + dir * Math.sin(f * Math.PI) * hAtual;
                        contexto.beginPath();
                        contexto.arc(px, py, Math.max(1.2, 4.2 - tail * 0.7), 0, Math.PI * 2);
                        contexto.fillStyle = tail === 0 ? '#ffffff' : `rgba(0, 229, 255, ${0.7 - tail * 0.14})`;
                        contexto.shadowBlur = tail === 0 ? 14 : 6;
                        contexto.shadowColor = '#00e5ff';
                        contexto.fill();
                    }
                }
            });

            // Orbe da partícula com 2 anéis orbitais cruzados
            const gradAura = contexto.createRadialGradient(xOrig, yBase, 4, xOrig, yBase, 34);
            gradAura.addColorStop(0, q > 0 ? 'rgba(255, 82, 82, 0.45)' : 'rgba(0, 229, 255, 0.45)');
            gradAura.addColorStop(1, 'rgba(0, 0, 0, 0)');
            contexto.fillStyle = gradAura;
            contexto.beginPath();
            contexto.arc(xOrig, yBase, 34, 0, Math.PI * 2);
            contexto.fill();

            [1, -1].forEach((sRot, idx) => {
                contexto.save();
                contexto.translate(xOrig, yBase);
                contexto.rotate(t * 2.6 * sRot + idx * 1.1);
                contexto.strokeStyle = idx === 0 ? corQ : '#ffffff';
                contexto.lineWidth = idx === 0 ? 1.8 : 1.1;
                contexto.shadowBlur = 10;
                contexto.shadowColor = corQ;
                contexto.beginPath();
                contexto.ellipse(0, 0, 24, 9, 0, 0, Math.PI * 2);
                contexto.stroke();
                contexto.restore();
            });

            const gradQ = contexto.createRadialGradient(xOrig - 4, yBase - 4, 2, xOrig, yBase, 15);
            gradQ.addColorStop(0, '#ffffff');
            gradQ.addColorStop(0.55, corQ);
            gradQ.addColorStop(1, '#070b11');
            contexto.beginPath();
            contexto.arc(xOrig, yBase, 15, 0, Math.PI * 2);
            contexto.fillStyle = gradQ;
            contexto.fill();

            contexto.fillStyle = '#070b11';
            contexto.font = 'bold 19px "VT323", monospace';
            contexto.textAlign = 'center';
            contexto.textBaseline = 'middle';
            contexto.fillText(q > 0 ? '+' : '−', xOrig, yBase + 1);

            desenharMiraTatica(xDest, yBase, 22, '#00e5ff');
            desenharPillHUD(xCentro, yBase - alturaArco - 24, `RAIO r = ${raio.toFixed(1)} m`, `v = ${v} • q = ${q > 0 ? '+' : '−'}`, '#00e5ff');
        } else {
            const iVal = parseInt(document.getElementById('input-i-trilho')?.value || "5", 10);
            const ang = parseInt(document.getElementById('input-ang-trilho')?.value || "90", 10);
            const rad = (ang * Math.PI) / 180;
            const comp = xDest - xOrig;

            // Canal de plasma interno pulsante
            const gradCanal = contexto.createLinearGradient(xOrig, yBase - 24, xOrig, yBase + 24);
            gradCanal.addColorStop(0, 'rgba(0, 229, 255, 0.25)');
            gradCanal.addColorStop(0.5, `rgba(255, 0, 255, ${0.12 + Math.sin(t * 7) * 0.06})`);
            gradCanal.addColorStop(1, 'rgba(0, 229, 255, 0.25)');
            contexto.fillStyle = gradCanal;
            contexto.fillRect(xOrig, yBase - 24, comp, 48);

            // Trilhos chanfrados metálicos com borda neon
            [-28, 20].forEach(dy => {
                desenharPlacaChanfrada(xOrig, yBase + dy, comp, 8, 4);
                contexto.fillStyle = '#101c2b';
                contexto.fill();
                contexto.strokeStyle = '#00e5ff';
                contexto.lineWidth = 2;
                contexto.shadowBlur = 14;
                contexto.shadowColor = '#00e5ff';
                contexto.stroke();
            });

            // Filamento central acelerando pelo trilho
            contexto.beginPath();
            contexto.moveTo(xOrig, yBase);
            contexto.lineTo(xDest, yBase);
            contexto.strokeStyle = '#ff00ff';
            contexto.lineWidth = 2 + iVal * 0.5;
            contexto.setLineDash([18, 12]);
            contexto.lineDashOffset = -t * (70 + iVal * 22);
            contexto.shadowBlur = 16;
            contexto.shadowColor = '#ff00ff';
            contexto.stroke();
            contexto.setLineDash([]);

            // 6 anéis aceleradores acendendo em cascata
            for (let a = 1; a <= 6; a++) {
                const ax = xOrig + (comp * a) / 7;
                const onda = 0.35 + 0.65 * Math.max(0, Math.sin(t * (5 + iVal) - a * 0.85));
                contexto.beginPath();
                contexto.ellipse(ax, yBase, 8, 30 + onda * 3, 0, 0, Math.PI * 2);
                contexto.strokeStyle = `rgba(255, 0, 255, ${onda})`;
                contexto.lineWidth = 1.8 + onda * 1.8;
                contexto.shadowBlur = 16 * onda;
                contexto.shadowColor = '#ff00ff';
                contexto.stroke();
            }

            // Transferidor holográfico do ângulo θ
            const rAng = 64;
            contexto.beginPath();
            contexto.moveTo(xOrig, yBase);
            contexto.arc(xOrig, yBase, rAng, -rad, 0);
            contexto.closePath();
            contexto.fillStyle = 'rgba(241, 196, 15, 0.22)';
            contexto.fill();

            contexto.beginPath();
            contexto.arc(xOrig, yBase, rAng, -rad, 0);
            contexto.strokeStyle = '#f1c40f';
            contexto.lineWidth = 2.2;
            contexto.stroke();

            const vx = xOrig + Math.cos(rad) * (rAng + 16);
            const vy = yBase - Math.sin(rad) * (rAng + 16);
            contexto.beginPath();
            contexto.moveTo(xOrig, yBase);
            contexto.lineTo(vx, vy);
            contexto.strokeStyle = '#f1c40f';
            contexto.lineWidth = 3.2;
            contexto.shadowBlur = 16;
            contexto.shadowColor = '#f1c40f';
            contexto.stroke();

            contexto.beginPath();
            contexto.arc(vx, vy, 4.5, 0, Math.PI * 2);
            contexto.fillStyle = '#ffffff';
            contexto.fill();

            desenharMiraTatica(xDest, yBase, 26, '#ff00ff');
            desenharPillHUD(xCentro, yBase - 62, `TRILHO DE FORÇA`, `i = ${iVal} A • θ = ${ang}°`, '#ff00ff');
        }
    }

    // =========================================================
    // 2. FARADAY — Espira 3D em Camadas / Escudo Hexagonal Lenz
    // =========================================================
    else if (id === 'faraday') {
        if (!isUlt && faradayModoDefesaAtivo) {
            const sx = xOrig - 25;
            const pulso = Math.sin(t * 4.5) * 4;

            const gradEsc = contexto.createRadialGradient(sx, yBase, 14, sx, yBase, 86 + pulso);
            gradEsc.addColorStop(0, 'rgba(46, 204, 113, 0.06)');
            gradEsc.addColorStop(0.65, 'rgba(46, 204, 113, 0.28)');
            gradEsc.addColorStop(1, 'rgba(46, 204, 113, 0)');
            contexto.fillStyle = gradEsc;
            contexto.beginPath();
            contexto.arc(sx, yBase, 86 + pulso, 0, Math.PI * 2);
            contexto.fill();

            // 3 anéis de energia girando em contra-rotação
            [46, 64, 80].forEach((r, idx) => {
                contexto.save();
                contexto.translate(sx, yBase);
                contexto.rotate(t * (idx % 2 === 0 ? 1.2 : -0.9) * (1 + idx * 0.15));
                contexto.strokeStyle = idx === 1 ? '#ffffff' : '#2ecc71';
                contexto.lineWidth = idx === 2 ? 3 : 1.8;
                contexto.shadowBlur = 16;
                contexto.shadowColor = '#2ecc71';
                const segs = idx === 0 ? 4 : 6;
                for (let k = 0; k < segs; k++) {
                    const a0 = k * ((Math.PI * 2) / segs) + 0.14;
                    contexto.beginPath();
                    contexto.arc(0, 0, r + (idx === 2 ? pulso * 0.5 : 0), a0, a0 + 0.65);
                    contexto.stroke();
                }
                contexto.restore();
            });

            // Partículas defensivas subindo ao redor do escudo
            for (let p = 0; p < 6; p++) {
                const fase = (t * 0.75 + p / 6) % 1;
                const px = sx + Math.sin(p * 2.1 + t * 2) * 58;
                const py = yBase + 65 - fase * 130;
                contexto.beginPath();
                contexto.arc(px, py, 2.8, 0, Math.PI * 2);
                contexto.fillStyle = `rgba(168, 255, 203, ${Math.sin(fase * Math.PI)})`;
                contexto.shadowBlur = 10;
                contexto.shadowColor = '#2ecc71';
                contexto.fill();
            }

            desenharPillHUD(sx + 25, yBase - 102, `BARREIRA DE LENZ`, `55% ESCUDO • +1 ULT`, '#2ecc71');
        } else {
            const A = parseInt(document.getElementById(isUlt ? 'input-a-ult' : 'input-a')?.value || "3", 10);
            const omega = parseInt(document.getElementById('input-omega')?.value || "4", 10);
            const ang = isUlt ? ((t * (omega * 78)) % 360) : parseInt(document.getElementById('input-angulo')?.value || "0", 10);
            const rad = (ang * Math.PI) / 180;
            const cosF = Math.abs(Math.cos(rad));
            const raioY = 30 + A * 10;
            const raioX = Math.max(10, cosF * raioY * 0.72);
            const cor = isUlt ? '#ff00ff' : '#2ecc71';
            const corSec = isUlt ? '#00e5ff' : '#f1c40f';
            const cxEsp = xCentro - 45;

            // 1) Metade TRASEIRA da espira
            contexto.beginPath();
            contexto.ellipse(cxEsp, yBase, raioX, raioY, 0, Math.PI / 2, (Math.PI * 3) / 2);
            contexto.strokeStyle = isUlt ? 'rgba(255, 0, 255, 0.35)' : 'rgba(46, 204, 113, 0.35)';
            contexto.lineWidth = 4.5;
            contexto.stroke();

            // 2) Campo de fluxo magnético atravessando o interior da espira (com partículas)
            const qtdLinhas = 5;
            const velFluxo = 46 + (isUlt ? omega * 18 : A * 6);
            for (let l = -2; l <= 2; l++) {
                const ly = yBase + l * 24;
                const gradL = contexto.createLinearGradient(cxEsp - 140, ly, cxEsp + 140, ly);
                gradL.addColorStop(0, 'rgba(46, 204, 113, 0)');
                gradL.addColorStop(0.5, isUlt ? 'rgba(0, 229, 255, 0.65)' : 'rgba(46, 204, 113, 0.65)');
                gradL.addColorStop(1, 'rgba(46, 204, 113, 0)');
                contexto.strokeStyle = gradL;
                contexto.lineWidth = 2;
                contexto.setLineDash([14, 9]);
                contexto.lineDashOffset = -t * velFluxo;
                contexto.beginPath();
                contexto.moveTo(cxEsp - 140, ly);
                contexto.lineTo(cxEsp + 140, ly);
                contexto.stroke();

                // Pulso de fluxo cruzando a área da espira
                const fP = ((t * (0.55 + (isUlt ? omega * 0.12 : 0.1)) + (l + 2) * 0.19) % 1);
                const px = (cxEsp - 130) + fP * 260;
                contexto.beginPath();
                contexto.arc(px, ly, 2.8, 0, Math.PI * 2);
                contexto.fillStyle = corSec;
                contexto.shadowBlur = 10;
                contexto.shadowColor = corSec;
                contexto.fill();
            }
            contexto.setLineDash([]);

            // 3) Preenchimento luminoso proporcional ao fluxo captado
            const gradEsp = contexto.createRadialGradient(cxEsp, yBase, 4, cxEsp, yBase, raioY);
            gradEsp.addColorStop(0, isUlt ? `rgba(255, 0, 255, ${0.18 + cosF * 0.22})` : `rgba(46, 204, 113, ${0.12 + cosF * 0.24})`);
            gradEsp.addColorStop(1, 'rgba(0, 0, 0, 0)');
            contexto.beginPath();
            contexto.ellipse(cxEsp, yBase, raioX, raioY, 0, 0, Math.PI * 2);
            contexto.fillStyle = gradEsp;
            contexto.fill();

            // 4) Metade FRONTAL da espira com brilho duplo + 3 cargas induzidas orbitando
            contexto.beginPath();
            contexto.ellipse(cxEsp, yBase, raioX, raioY, 0, -Math.PI / 2, Math.PI / 2);
            contexto.strokeStyle = cor;
            contexto.lineWidth = 5;
            contexto.shadowBlur = 20;
            contexto.shadowColor = cor;
            contexto.stroke();

            contexto.strokeStyle = '#ffffff';
            contexto.lineWidth = 1.6;
            contexto.stroke();

            for (let c = 0; c < 3; c++) {
                const angOrb = t * (isUlt ? omega * 2.2 : 3.4) + (c * Math.PI * 2) / 3;
                const ox = cxEsp + Math.cos(angOrb) * raioX;
                const oy = yBase + Math.sin(angOrb) * raioY;
                contexto.beginPath();
                contexto.arc(ox, oy, 4, 0, Math.PI * 2);
                contexto.fillStyle = '#ffffff';
                contexto.shadowBlur = 16;
                contexto.shadowColor = cor;
                contexto.fill();
            }

            desenharPillHUD(cxEsp, yBase - raioY - 26, isUlt ? `GERADOR MANUAL` : `ESPIRA DE LENZ`, isUlt ? `A = ${A} • ω = ${omega}` : `A = ${A} • θ = ${ang}°`, cor);
        }
    }

    // =========================================================
    // 3. AMPÈRE — Solenoide Animado + Núcleo Ferromagnético
    // =========================================================
    else if (id === 'ampere') {
        const n = parseInt(document.getElementById(isUlt ? 'input-n-inv' : 'input-n')?.value || "2", 10);
        const iVal = parseInt(document.getElementById(isUlt ? 'input-i-inv' : 'input-i')?.value || "2", 10);
        const nucleo = isUlt ? 3 : parseInt(document.getElementById('input-nucleo')?.value || "1", 10);
        const largSol = 200;
        const xIni = xCentro - largSol / 2;
        const cor = isUlt ? '#ff00ff' : '#ff5252';
        const corSec = isUlt ? '#00e5ff' : '#ffab00';
        const totalAneis = n * 2 + 1;
        const velOnda = 2.5 + iVal * 1.1;

        [-1, 1].forEach(dir => {
            const rxCampo = largSol * 0.74;
            const ryCampo = 48 + Math.sin(t * 3) * 3;
            const cyCampo = yBase + dir * 24;

            contexto.beginPath();
            contexto.ellipse(xCentro, cyCampo, rxCampo, ryCampo, 0, 0, Math.PI * 2);
            contexto.strokeStyle = isUlt ? 'rgba(255, 0, 255, 0.28)' : 'rgba(255, 171, 0, 0.30)';
            contexto.lineWidth = 1.6;
            contexto.setLineDash([10, 8]);
            contexto.lineDashOffset = -t * (28 + iVal * 14) * dir;
            contexto.stroke();

            for (let p = 0; p < 2; p++) {
                const angP = (t * (1.2 + iVal * 0.25) * dir) + p * Math.PI;
                const px = xCentro + Math.cos(angP) * rxCampo;
                const py = cyCampo + Math.sin(angP) * ryCampo;
                contexto.beginPath();
                contexto.arc(px, py, 3, 0, Math.PI * 2);
                contexto.fillStyle = corSec;
                contexto.shadowBlur = 10;
                contexto.shadowColor = corSec;
                contexto.fill();
            }
        });
        contexto.setLineDash([]);

        for (let k = 0; k < totalAneis; k++) {
            const frac = k / Math.max(1, totalAneis - 1);
            const xEsp = xIni + largSol * frac;
            const onda = 0.5 + 0.5 * Math.sin(t * velOnda * 2 - k * 0.8);
            contexto.beginPath();
            contexto.ellipse(xEsp, yBase, 13, 44 + onda * 3, 0, -Math.PI / 2, Math.PI / 2, true);
            contexto.strokeStyle = isUlt ? 'rgba(255, 0, 255, 0.32)' : 'rgba(255, 82, 82, 0.32)';
            contexto.lineWidth = 2 + iVal * 0.4;
            contexto.stroke();
        }

        if (nucleo === 3) {
            const nx = xIni - 30;
            const nw = largSol + 60;
            const nh = 30;
            const ny = yBase - nh / 2;

            const gradAura = contexto.createRadialGradient(xCentro, yBase, 10, xCentro, yBase, nw * 0.55);
            gradAura.addColorStop(0, isUlt ? 'rgba(255, 0, 255, 0.25)' : 'rgba(255, 82, 82, 0.22)');
            gradAura.addColorStop(1, 'rgba(0, 0, 0, 0)');
            contexto.fillStyle = gradAura;
            contexto.fillRect(nx - 20, ny - 20, nw + 40, nh + 40);

            desenharPlacaChanfrada(nx, ny, nw, nh, 10);
            const gradCore = contexto.createLinearGradient(0, ny, 0, ny + nh);
            gradCore.addColorStop(0, '#1b2636');
            gradCore.addColorStop(0.5, '#3b4e66');
            gradCore.addColorStop(1, '#101722');
            contexto.fillStyle = gradCore;
            contexto.fill();

            contexto.strokeStyle = corSec;
            contexto.lineWidth = 1.8;
            contexto.shadowBlur = 12;
            contexto.shadowColor = corSec;
            contexto.stroke();

            contexto.beginPath();
            contexto.moveTo(nx + 12, yBase);
            contexto.lineTo(nx + nw - 12, yBase);
            contexto.strokeStyle = corSec;
            contexto.lineWidth = 2.5;
            contexto.setLineDash([14, 10]);
            contexto.lineDashOffset = -t * (55 + iVal * 20);
            contexto.stroke();
            contexto.setLineDash([]);
        } else {
            const gradFluxo = contexto.createLinearGradient(xIni - 24, yBase, xIni + largSol + 24, yBase);
            gradFluxo.addColorStop(0, 'rgba(255, 82, 82, 0)');
            gradFluxo.addColorStop(0.5, 'rgba(255, 171, 0, 0.45)');
            gradFluxo.addColorStop(1, 'rgba(255, 82, 82, 0)');
            contexto.strokeStyle = gradFluxo;
            contexto.lineWidth = 6;
            contexto.setLineDash([16, 10]);
            contexto.lineDashOffset = -t * (45 + iVal * 18);
            contexto.beginPath();
            contexto.moveTo(xIni - 24, yBase);
            contexto.lineTo(xIni + largSol + 24, yBase);
            contexto.stroke();
            contexto.setLineDash([]);
        }

        for (let k = 0; k < totalAneis; k++) {
            const frac = k / Math.max(1, totalAneis - 1);
            const xEsp = xIni + largSol * frac;
            const onda = 0.5 + 0.5 * Math.sin(t * velOnda * 2 - k * 0.8);
            const raioY = 44 + onda * 3;

            contexto.beginPath();
            contexto.ellipse(xEsp, yBase, 13, raioY, 0, -Math.PI / 2, Math.PI / 2, false);
            contexto.strokeStyle = cor;
            contexto.lineWidth = 2.2 + iVal * 0.5 + onda * 1.4;
            contexto.shadowBlur = 10 + iVal * 3 + onda * 10;
            contexto.shadowColor = cor;
            contexto.stroke();

            contexto.strokeStyle = `rgba(255, 255, 255, ${0.35 + onda * 0.55})`;
            contexto.lineWidth = 1.2;
            contexto.stroke();

            const angE = (t * (3.5 + iVal * 0.8) + k * 0.7) % Math.PI - Math.PI / 2;
            const ex = xEsp + Math.cos(angE) * 13;
            const ey = yBase + Math.sin(angE) * raioY;
            contexto.beginPath();
            contexto.arc(ex, ey, 2.8, 0, Math.PI * 2);
            contexto.fillStyle = '#ffffff';
            contexto.fill();
        }

        desenharPillHUD(xCentro, yBase - 68, isUlt ? `INVERSÃO POLAR` : `SOLENOIDE`, `N = ${n} • i = ${iVal} A • ${nucleo === 3 ? 'FERRO' : 'AR'}`, cor);
    }

    // =========================================================
    // 4. WILHELM — Sonar Tático com Pulsos & Dipolos Energéticos
    // =========================================================
    else if (id === 'wilhelm') {
        if (!isUlt) {
            const agu = parseInt(document.getElementById('input-agu')?.value || "2", 10);

            // Onda expansiva contínua de sonar (B ∝ 1/r)
            const rOnda = 28 + ((t * 58) % 92);
            const alphaOnda = Math.max(0, 1 - (rOnda - 28) / 92);
            contexto.beginPath();
            contexto.arc(xDest, yBase, rOnda, 0, Math.PI * 2);
            contexto.strokeStyle = `rgba(241, 196, 15, ${alphaOnda * 0.55})`;
            contexto.lineWidth = 2.5;
            contexto.stroke();

            // Anéis concêntricos de intensidade
            [42, 76, 110].forEach((r, idx) => {
                contexto.beginPath();
                contexto.arc(xDest, yBase, r, 0, Math.PI * 2);
                contexto.strokeStyle = `rgba(241, 196, 15, ${0.42 - idx * 0.1})`;
                contexto.lineWidth = 1.6;
                contexto.setLineDash([8, 6]);
                contexto.lineDashOffset = t * (idx % 2 === 0 ? 22 : -22);
                contexto.stroke();
            });
            contexto.setLineDash([]);

            // Varredura radar suave
            contexto.save();
            contexto.translate(xDest, yBase);
            contexto.rotate(t * 2.1);
            contexto.beginPath();
            contexto.moveTo(0, 0);
            contexto.arc(0, 0, 110, 0, 0.55);
            contexto.closePath();
            contexto.fillStyle = 'rgba(241, 196, 15, 0.14)';
            contexto.fill();
            contexto.restore();

            desenharMiraTatica(xDest, yBase, 24, '#f1c40f');

            // Feixes laser de triangulação com setas vetoriais pulsantes
            const angulos = agu === 1 ? [0] : (agu === 2 ? [-0.46, 0.46] : [-0.66, 0, 0.66]);
            angulos.forEach((a, idx) => {
                const dist = 152;
                const ax = xDest - Math.cos(a) * dist;
                const ay = yBase + Math.sin(a) * dist;

                const gradLaser = contexto.createLinearGradient(ax, ay, xDest, yBase);
                gradLaser.addColorStop(0, 'rgba(241, 196, 15, 0.9)');
                gradLaser.addColorStop(1, 'rgba(241, 196, 15, 0.15)');
                contexto.beginPath();
                contexto.moveTo(ax, ay);
                contexto.lineTo(xDest, yBase);
                contexto.strokeStyle = gradLaser;
                contexto.lineWidth = 2.2;
                contexto.setLineDash([10, 6]);
                contexto.lineDashOffset = -t * 42;
                contexto.shadowBlur = 12;
                contexto.shadowColor = '#f1c40f';
                contexto.stroke();
                contexto.setLineDash([]);

                const angAlvo = Math.atan2(yBase - ay, xDest - ax);
                contexto.save();
                contexto.translate(ax, ay);
                contexto.rotate(angAlvo);

                // Anel de emissão na base do vetor
                contexto.beginPath();
                contexto.arc(0, 0, 12 + Math.sin(t * 5 + idx) * 2, 0, Math.PI * 2);
                contexto.strokeStyle = 'rgba(241, 196, 15, 0.45)';
                contexto.lineWidth = 1.5;
                contexto.stroke();

                // Seta vetorial neon
                contexto.beginPath();
                contexto.moveTo(12, 0);
                contexto.lineTo(-7, -7);
                contexto.lineTo(-2, 0);
                contexto.lineTo(-7, 7);
                contexto.closePath();
                contexto.fillStyle = '#f1c40f';
                contexto.shadowBlur = 16;
                contexto.shadowColor = '#f1c40f';
                contexto.fill();

                // 2 pulsos viajando até o alvo
                for (let p = 0; p < 2; p++) {
                    const fPulso = (t * 0.95 + idx * 0.33 + p * 0.5) % 1;
                    contexto.beginPath();
                    contexto.arc(fPulso * dist, 0, 3.2, 0, Math.PI * 2);
                    contexto.fillStyle = '#ffffff';
                    contexto.fill();
                }
                contexto.restore();
            });

            desenharPillHUD(xDest - 85, yBase - 128, `TRIANGULAÇÃO`, `${agu} AGULHA(S) • B ∝ 1/r`, '#f1c40f');
        } else {
            const polo = document.getElementById('input-polo-ult')?.value || 'N';
            const d = parseInt(document.getElementById('input-d-ult')?.value || "1", 10);
            const sep = 48 + d * 42;
            const corP = polo === 'N' ? '#ff5252' : '#00e5ff';

            // 4 linhas de força curvadas com partículas indicando atração/repulsão
            [-1, 1].forEach(dir => {
                [0.65, 1.15].forEach(escalaC => {
                    const curva = (polo === 'N' ? 56 : 26) * dir * escalaC;
                    contexto.beginPath();
                    contexto.moveTo(xCentro - sep, yBase);
                    contexto.quadraticCurveTo(xCentro, yBase + curva, xCentro + sep, yBase);
                    contexto.strokeStyle = corP;
                    contexto.lineWidth = escalaC > 1 ? 1.6 : 2.4;
                    contexto.setLineDash([8, 6]);
                    contexto.lineDashOffset = (polo === 'N' ? 1 : -1) * t * 48;
                    contexto.shadowBlur = 12;
                    contexto.shadowColor = corP;
                    contexto.stroke();

                    // Partícula viajando na curva
                    const u = (t * 0.85 + (dir > 0 ? 0.5 : 0)) % 1;
                    const inv = 1 - u;
                    const px = inv * inv * (xCentro - sep) + 2 * inv * u * xCentro + u * u * (xCentro + sep);
                    const py = inv * inv * yBase + 2 * inv * u * (yBase + curva) + u * u * yBase;
                    contexto.beginPath();
                    contexto.arc(px, py, 3, 0, Math.PI * 2);
                    contexto.fillStyle = '#ffffff';
                    contexto.fill();
                });
            });
            contexto.setLineDash([]);

            // Esferas dipolares com anéis orbitais giratórios
            [-1, 1].forEach((lado, idx) => {
                const px = xCentro + lado * sep;
                const letra = polo === 'N' ? 'N' : (idx === 0 ? 'S' : 'N');
                const corEsf = letra === 'N' ? '#ff5252' : '#00e5ff';

                contexto.save();
                contexto.translate(px, yBase);
                contexto.rotate(t * (idx === 0 ? 2 : -2));
                contexto.strokeStyle = corEsf;
                contexto.lineWidth = 1.6;
                contexto.beginPath();
                contexto.ellipse(0, 0, 32, 14, 0, 0, Math.PI * 2);
                contexto.stroke();
                contexto.restore();

                const gradD = contexto.createRadialGradient(px - 6, yBase - 6, 3, px, yBase, 24);
                gradD.addColorStop(0, '#ffffff');
                gradD.addColorStop(0.4, corEsf);
                gradD.addColorStop(1, 'rgba(8, 13, 20, 0.95)');
                contexto.beginPath();
                contexto.arc(px, yBase, 24, 0, Math.PI * 2);
                contexto.fillStyle = gradD;
                contexto.fill();
                contexto.strokeStyle = corEsf;
                contexto.lineWidth = 2.5;
                contexto.shadowBlur = 18;
                contexto.shadowColor = corEsf;
                contexto.stroke();

                contexto.fillStyle = '#070b11';
                contexto.font = 'bold 21px "VT323", monospace';
                contexto.textAlign = 'center';
                contexto.textBaseline = 'middle';
                contexto.fillText(letra, px, yBase + 1);
            });

            desenharPillHUD(xCentro, yBase - 72, `POLOS OPOSTOS`, `d = ${d} m • ${polo === 'N' ? 'REPULSÃO' : 'ATRAÇÃO + DRENO'}`, corP);
        }
    }

    // =========================================================
    // 5. OHM — Onda Zigue-Zague de Alta Tensão + Faíscas em Fluxo
    // =========================================================
    else if (id === 'ohm') {
        const r = parseFloat(document.getElementById(isUlt ? 'input-r-curto' : 'input-r')?.value || "3");
        const iVal = 12 / r;
        const sobrecarga = iVal > 6;
        const cor = sobrecarga ? '#ff5252' : (iVal >= 4 ? '#f1c40f' : '#2ecc71');
        const corSec = sobrecarga ? '#ffab00' : '#00e5ff';

        const segs = 12;
        const pontos = [{ x: xOrig, y: yBase }];
        for (let s = 1; s < segs; s++) {
            const frac = s / segs;
            const px = xOrig + (xDest - xOrig) * frac;
            const ampBase = (s >= 4 && s <= 8) ? (20 + iVal * 2.2) : 6;
            const vibracao = sobrecarga ? Math.sin(t * 28 + s * 2.3) * 5.5 : Math.sin(t * 10 + s * 1.4) * 2.2;
            const py = yBase + (s % 2 === 0 ? -(ampBase + vibracao) : (ampBase + vibracao));
            pontos.push({ x: px, y: py });
        }
        pontos.push({ x: xDest, y: yBase });

        const tracarOndaOhm = () => {
            contexto.beginPath();
            pontos.forEach((pt, idx) => {
                if (idx === 0) contexto.moveTo(pt.x, pt.y);
                else contexto.lineTo(pt.x, pt.y);
            });
        };

        // Aura de sobrecarga no centro quando i > 6 A
        if (sobrecarga) {
            const gradOver = contexto.createRadialGradient(xCentro, yBase, 8, xCentro, yBase, 85 + Math.sin(t * 12) * 10);
            gradOver.addColorStop(0, 'rgba(255, 82, 82, 0.28)');
            gradOver.addColorStop(1, 'rgba(255, 82, 82, 0)');
            contexto.fillStyle = gradOver;
            contexto.beginPath();
            contexto.arc(xCentro, yBase, 95, 0, Math.PI * 2);
            contexto.fill();
        }

        // 1) Aura externa luminosa
        tracarOndaOhm();
        contexto.strokeStyle = sobrecarga ? 'rgba(255, 82, 82, 0.28)' : 'rgba(241, 196, 15, 0.22)';
        contexto.lineWidth = Math.min(18, 7 + iVal);
        contexto.lineJoin = 'round';
        contexto.stroke();

        // 2) Arco principal neon em movimento
        tracarOndaOhm();
        contexto.strokeStyle = cor;
        contexto.lineWidth = Math.min(7.5, 2.4 + iVal * 0.52);
        contexto.shadowBlur = 18 + iVal * 2;
        contexto.shadowColor = cor;
        contexto.setLineDash([16, 8]);
        contexto.lineDashOffset = -t * (40 + iVal * 18);
        contexto.stroke();
        contexto.setLineDash([]);

        // 3) Núcleo elétrico branco brilhante
        tracarOndaOhm();
        contexto.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        contexto.lineWidth = 1.6;
        contexto.shadowBlur = 0;
        contexto.stroke();

        // 4) Elétrons/faíscas percorrendo os vértices do zigue-zague
        const qtdFaiscas = Math.min(6, Math.max(3, Math.round(iVal)));
        for (let f = 0; f < qtdFaiscas; f++) {
            const prog = (t * (0.45 + iVal * 0.08) + f / qtdFaiscas) % 1;
            const idxF = prog * (pontos.length - 1);
            const i0 = Math.floor(idxF);
            const i1 = Math.min(pontos.length - 1, i0 + 1);
            const fracSeg = idxF - i0;
            const fx = pontos[i0].x + (pontos[i1].x - pontos[i0].x) * fracSeg;
            const fy = pontos[i0].y + (pontos[i1].y - pontos[i0].y) * fracSeg;

            contexto.beginPath();
            contexto.arc(fx, fy, 4, 0, Math.PI * 2);
            contexto.fillStyle = '#ffffff';
            contexto.shadowBlur = 14;
            contexto.shadowColor = corSec;
            contexto.fill();
        }

        // Terminal emissor pulsante na origem
        contexto.beginPath();
        contexto.arc(xOrig, yBase, 9 + Math.sin(t * 8) * 2, 0, Math.PI * 2);
        contexto.fillStyle = '#0d1520';
        contexto.fill();
        contexto.strokeStyle = cor;
        contexto.lineWidth = 2.5;
        contexto.shadowBlur = 14;
        contexto.shadowColor = cor;
        contexto.stroke();

        desenharMiraTatica(xDest, yBase, 22, cor);
        desenharPillHUD(xCentro, yBase - 62, `CIRCUITO • R = ${r} Ω`, `V = 12 V${sobrecarga ? ' • SOBRECARGA' : ''}`, cor);
    }

    // =========================================================
    // 6. FERNANDES — Placas Chanfradas com Fluxo E / Capacitor
    // =========================================================
    else if (id === 'fernandes') {
        if (!isUlt) {
            const v = parseInt(document.getElementById('input-v-f')?.value || "4", 10);
            const placa = parseInt(document.getElementById('input-placa-f')?.value || "1", 10);
            const alvo = window.alvoFernandesAtual || { altura: 2, direcao: 'baixo' };
            const largP = 264;
            const xP = xCentro - largP / 2;
            const corSup = placa > 0 ? '#ff5252' : '#00e5ff';
            const corInf = placa > 0 ? '#00e5ff' : '#ff5252';

            // Campo elétrico uniforme com linhas e partículas derivando de + para -
            const gradE = contexto.createLinearGradient(0, 165, 0, 385);
            gradE.addColorStop(0, placa > 0 ? 'rgba(255, 82, 82, 0.14)' : 'rgba(0, 229, 255, 0.14)');
            gradE.addColorStop(0.5, 'rgba(46, 204, 113, 0.05)');
            gradE.addColorStop(1, placa > 0 ? 'rgba(0, 229, 255, 0.14)' : 'rgba(255, 82, 82, 0.14)');
            contexto.fillStyle = gradE;
            contexto.fillRect(xP, 165, largP, 220);

            for (let c = 1; c <= 5; c++) {
                const lx = xP + (largP * c) / 6;
                contexto.beginPath();
                contexto.moveTo(lx, 170);
                contexto.lineTo(lx, 380);
                contexto.strokeStyle = 'rgba(46, 204, 113, 0.22)';
                contexto.lineWidth = 1.4;
                contexto.setLineDash([6, 8]);
                contexto.lineDashOffset = -t * (25 + v * 6) * placa;
                contexto.stroke();

                const fE = ((t * (0.4 + v * 0.07) + c * 0.19) % 1);
                const pyE = placa > 0 ? (172 + fE * 206) : (378 - fE * 206);
                contexto.beginPath();
                contexto.arc(lx, pyE, 2.5, 0, Math.PI * 2);
                contexto.fillStyle = 'rgba(168, 255, 203, 0.8)';
                contexto.fill();
            }
            contexto.setLineDash([]);

            // Placas paralelas chanfradas (estilo núcleo do Ampère)
            [
                { y: 153, cor: corSup, sinal: placa > 0 ? '+   +   +   +' : '−   −   −   −', yTxt: 141 },
                { y: 386, cor: corInf, sinal: placa > 0 ? '−   −   −   −' : '+   +   +   +', yTxt: 411 }
            ].forEach(p => {
                desenharPlacaChanfrada(xP, p.y, largP, 12, 5);
                const gradP = contexto.createLinearGradient(0, p.y, 0, p.y + 12);
                gradP.addColorStop(0, '#1e2c3e');
                gradP.addColorStop(1, '#0c131d');
                contexto.fillStyle = gradP;
                contexto.fill();
                contexto.strokeStyle = p.cor;
                contexto.lineWidth = 2.2;
                contexto.shadowBlur = 14;
                contexto.shadowColor = p.cor;
                contexto.stroke();

                contexto.fillStyle = p.cor;
                contexto.font = 'bold 17px "VT323", monospace';
                contexto.textAlign = 'center';
                contexto.fillText(p.sinal, xCentro, p.yTxt);
            });

            const dirAlvo = alvo.direcao === 'cima' ? -1 : 1;
            const yAlvo = yBase + dirAlvo * (alvo.altura * 24);
            desenharMiraTatica(xDest - 15, yAlvo, 20, '#f1c40f');

            // Parábolas simétricas com pulsos acelerando
            const dyMag = (0.5 * v) * 24;
            [-1, 1].forEach(dir => {
                contexto.beginPath();
                for (let s = 0; s <= 24; s++) {
                    const f = s / 24;
                    const px = xOrig + (xDest - 15 - xOrig) * f;
                    const py = yBase + dir * (f * f) * dyMag;
                    if (s === 0) contexto.moveTo(px, py);
                    else contexto.lineTo(px, py);
                }
                contexto.strokeStyle = 'rgba(46, 204, 113, 0.2)';
                contexto.lineWidth = 7;
                contexto.stroke();

                contexto.strokeStyle = 'rgba(46, 204, 113, 0.8)';
                contexto.lineWidth = 2;
                contexto.setLineDash([8, 6]);
                contexto.lineDashOffset = -t * (35 + v * 7);
                contexto.shadowBlur = 12;
                contexto.shadowColor = '#2ecc71';
                contexto.stroke();
                contexto.setLineDash([]);

                for (let p = 0; p < 2; p++) {
                    const f = ((t * (0.45 + v * 0.06) + p * 0.5) % 1);
                    const px = xOrig + (xDest - 15 - xOrig) * f;
                    const py = yBase + dir * (f * f) * dyMag;
                    contexto.beginPath();
                    contexto.arc(px, py, 3.5, 0, Math.PI * 2);
                    contexto.fillStyle = '#ffffff';
                    contexto.fill();
                }
            });

            desenharPillHUD(xCentro, 110, `PLACAS ACELERADORAS`, `V = ${v} V • Δy = ${(0.5 * v).toFixed(1)} cél.`, '#2ecc71');
        } else {
            const A = parseInt(document.getElementById('input-a-cap')?.value || "3", 10);
            const d = parseInt(document.getElementById('input-d-cap')?.value || "1", 10);
            const V = parseInt(document.getElementById('input-v-cap')?.value || "5", 10);
            const k = parseInt(document.getElementById('input-diel-cap')?.value || "1", 10);
            const largP = 124 + A * 52;
            const gapY = 28 + d * 24;

            // Aura de energia armazenada U = ½·C·V²
            const gradU = contexto.createRadialGradient(xCentro, yBase, 10, xCentro, yBase, largP * 0.65);
            gradU.addColorStop(0, `rgba(241, 196, 15, ${0.15 + V * 0.035})`);
            gradU.addColorStop(1, 'rgba(0, 0, 0, 0)');
            contexto.fillStyle = gradU;
            contexto.fillRect(xCentro - largP, yBase - gapY - 30, largP * 2, gapY * 2 + 60);

            // Bloco dielétrico cristalino (quando κ = 2) com dipolos alinhados
            if (k === 2) {
                desenharPlacaChanfrada(xCentro - largP / 2 + 10, yBase - gapY + 6, largP - 20, gapY * 2 - 12, 6);
                contexto.fillStyle = 'rgba(0, 229, 255, 0.16)';
                contexto.fill();
                contexto.strokeStyle = 'rgba(0, 229, 255, 0.65)';
                contexto.lineWidth = 1.6;
                contexto.stroke();
            }

            // Descargas elétricas pulsando entre as placas proporcionalmente à tensão V
            for (let l = -2; l <= 2; l++) {
                const lx = xCentro + l * (largP * 0.18);
                const jitter = Math.sin(t * (12 + V * 2) + l * 2.1) * (4 + V);
                contexto.beginPath();
                contexto.moveTo(lx, yBase - gapY);
                contexto.lineTo(lx + jitter, yBase);
                contexto.lineTo(lx, yBase + gapY);
                contexto.strokeStyle = `rgba(241, 196, 15, ${0.32 + V * 0.1})`;
                contexto.lineWidth = 1.6 + V * 0.2;
                contexto.shadowBlur = 12;
                contexto.shadowColor = '#f1c40f';
                contexto.stroke();

                const fS = ((t * (0.7 + V * 0.1) + (l + 2) * 0.2) % 1);
                contexto.beginPath();
                contexto.arc(lx + jitter * Math.sin(fS * Math.PI), (yBase - gapY) + fS * (gapY * 2), 2.8, 0, Math.PI * 2);
                contexto.fillStyle = '#ffffff';
                contexto.fill();
            }

            // Placas chanfradas do capacitor
            [yBase - gapY - 12, yBase + gapY].forEach(py => {
                desenharPlacaChanfrada(xCentro - largP / 2, py, largP, 12, 5);
                const gradCap = contexto.createLinearGradient(0, py, 0, py + 12);
                gradCap.addColorStop(0, '#3a2d0a');
                gradCap.addColorStop(1, '#181204');
                contexto.fillStyle = gradCap;
                contexto.fill();
                contexto.strokeStyle = '#f1c40f';
                contexto.lineWidth = 2.4;
                contexto.shadowBlur = 14 + V * 2.5;
                contexto.shadowColor = '#f1c40f';
                contexto.stroke();
            });

            desenharPillHUD(xCentro, yBase - gapY - 34, `CAPACITOR`, `A = ${A} • d = ${d} • V = ${V} V${k === 2 ? ' • κ = 2' : ''}`, '#f1c40f');
        }
    }

    contexto.restore();
}

// =========================================================
// TUTORIAL INTERATIVO DE 1 TURNO (ONBOARDING GUIADO)
// =========================================================
(function inicializarTutorialInterativo() {
    const CHAVE_TUTORIAL = 'guardioes_tutorial_visto';
    let tutorialAtivo = false;
    let passoAtual = 0;
    let ultimoEstadoRenderizado = '';
    let bannerEl = null;

    function jaViuTutorial() {
        return localStorage.getItem(CHAVE_TUTORIAL) === '1';
    }

    function limparDestaquesTutorial() {
        document.querySelectorAll('.tutorial-destaque-alvo').forEach(el => {
            el.classList.remove('tutorial-destaque-alvo');
        });
    }

    function garantirBannerTutorial() {
        if (bannerEl) return bannerEl;
        const arenaContainer = document.getElementById('arena-container') || document.getElementById('tela-jogo');
        if (!arenaContainer) return null;

        bannerEl = document.createElement('div');
        bannerEl.id = 'tutorial-banner-arena';
        bannerEl.className = 'tutorial-banner-arena hidden';
        bannerEl.innerHTML = `
            <div class="tutorial-conteudo">
                <div class="tutorial-topo">
                    <span id="tut-badge-passo" class="tutorial-badge-passo">PASSO 1 / 3</span>
                    <span id="tut-titulo" class="tutorial-titulo">ESCOLHA SUA AÇÃO</span>
                </div>
                <p id="tut-texto" class="tutorial-texto"></p>
            </div>
            <button type="button" id="btn-pular-tutorial" class="btn-pular-tutorial">PULAR</button>
        `;
        arenaContainer.appendChild(bannerEl);

        const btnPular = bannerEl.querySelector('#btn-pular-tutorial');
        if (btnPular) {
            btnPular.addEventListener('click', () => {
                audioManager.tocarClique();
                encerrarTutorial(true);
            });
        }
        return bannerEl;
    }

    function encerrarTutorial(marcarComoVisto = true) {
        tutorialAtivo = false;
        passoAtual = 0;
        ultimoEstadoRenderizado = '';
        limparDestaquesTutorial();
        if (bannerEl) {
            bannerEl.classList.add('hidden');
            bannerEl.classList.remove('concluido');
        }
        if (marcarComoVisto) {
            localStorage.setItem(CHAVE_TUTORIAL, '1');
        }
    }

    function exibirPassoTutorial(numPasso, badge, titulo, htmlTexto, seletorAlvo, concluido = false) {
        const el = garantirBannerTutorial();
        if (!el) return;

        limparDestaquesTutorial();
        el.classList.remove('hidden');
        el.classList.toggle('concluido', concluido);

        el.querySelector('#tut-badge-passo').innerText = badge;
        el.querySelector('#tut-titulo').innerText = titulo;
        el.querySelector('#tut-texto').innerHTML = htmlTexto;
        el.querySelector('#btn-pular-tutorial').innerText = concluido ? 'ENTENDI' : 'PULAR';

        if (seletorAlvo) {
            const alvo = document.querySelector(seletorAlvo);
            if (alvo) alvo.classList.add('tutorial-destaque-alvo');
        }
        passoAtual = numPasso;
    }

    function atualizarTutorialFrame() {
        if (!tutorialAtivo) return;
        const el = garantirBannerTutorial();
        if (!el) return;

        // Oculta durante pausa, fora da tela de batalha ou enquanto roda o splash de "PREPARAR / BATALHAR"
        const telaVisivel = telaJogo && !telaJogo.classList.contains('hidden');
        const splashVisivel = !document.getElementById('splash-turno')?.classList.contains('hidden');

        if (!telaVisivel || jogoPausado || splashVisivel) {
            el.classList.add('hidden');
            limparDestaquesTutorial();
            ultimoEstadoRenderizado = 'oculto';
            return;
        }

        // Oculta durante o turno do inimigo caso o jogador tenha usado Descansar no turno 1
        if (!turnoDoJogador) {
            el.classList.add('hidden');
            limparDestaquesTutorial();
            ultimoEstadoRenderizado = 'inimigo';
            return;
        }

        const estadoChave = `${faseAtual}_${passoAtual}`;
        if (estadoChave === ultimoEstadoRenderizado) return;

        if (faseAtual === 1 && passoAtual < 4) {
            ultimoEstadoRenderizado = estadoChave;
            exibirPassoTutorial(
                1,
                'PASSO 1 / 3',
                'ESCOLHA SUA AÇÃO',
                'Use <strong>EN (Energia)</strong> para atacar. Clique no <strong>Ataque Básico</strong> (ou pressione <strong>1</strong>) para abrir o painel de calibragem.',
                '#btn-cmd-basico'
            );
        } else if (faseAtual === 3 && passoAtual < 4) {
            ultimoEstadoRenderizado = estadoChave;
            exibirPassoTutorial(
                2,
                'PASSO 2 / 3',
                'CALIBRE OS PARÂMETROS',
                'Ajuste os controles à esquerda e observe o <strong>Holograma no Canvas</strong> e a <strong>Telemetria</strong> mudarem ao vivo. Depois clique em <strong>CONFIRMAR</strong>.',
                '#btn-confirmar-parametros'
            );
        } else if (faseAtual === 4 && passoAtual < 4) {
            ultimoEstadoRenderizado = estadoChave;
            exibirPassoTutorial(
                3,
                'PASSO 3 / 3',
                'PREVISÃO FÍSICA',
                'Responda à <strong>Previsão Física</strong> para validar seu ataque! Acertar garante dano máximo e <strong>+1 carga de ULT</strong>.',
                '#botoes-previsao'
            );
        } else if (faseAtual === 5 && passoAtual >= 2 && passoAtual < 4) {
            ultimoEstadoRenderizado = 'concluido';
            exibirPassoTutorial(
                4,
                'CONCLUÍDO',
                'VOCÊ ESTÁ PRONTO!',
                'Acerte <strong>3 previsões</strong> para liberar o <strong>ULTIMATO</strong> e use <strong>DESCANSAR</strong> se ficar sem energia. Boa batalha!',
                null,
                true
            );
            localStorage.setItem(CHAVE_TUTORIAL, '1');
            agendarTimerBatalha(() => encerrarTutorial(true), 4200);
        }
    }

    // Monitora as transições de fase da batalha sem interferir no combate
    setInterval(atualizarTutorialFrame, 150);

    // Inicia automaticamente na primeira partida do jogador
    const iniciarBatalhaTutOrig = iniciarBatalha;
    iniciarBatalha = function(guardiaoEscolhido) {
        iniciarBatalhaTutOrig(guardiaoEscolhido);
        if (!jaViuTutorial()) {
            tutorialAtivo = true;
            passoAtual = 0;
            ultimoEstadoRenderizado = '';
        } else {
            encerrarTutorial(false);
        }
    };

    // Fecha o tutorial se o jogador sair para o menu no meio dele
    const sairParaMenuTutOrig = sairParaMenu;
    sairParaMenu = function() {
        encerrarTutorial(false);
        sairParaMenuTutOrig();
    };

    // Injeta botão "REVER TUTORIAL" nas Configurações
    const btnResetEl = document.getElementById('btn-reset-progresso');
    if (btnResetEl && btnResetEl.parentNode && !document.getElementById('btn-rever-tutorial')) {
        const btnRever = document.createElement('button');
        btnRever.id = 'btn-rever-tutorial';
        btnRever.type = 'button';
        btnRever.className = 'btn-retro';
        btnRever.innerText = 'REVER TUTORIAL';
        btnResetEl.parentNode.insertBefore(btnRever, btnResetEl);

        btnRever.addEventListener('click', () => {
            audioManager.tocarClique();
            localStorage.removeItem(CHAVE_TUTORIAL);
            const toast = document.getElementById('toast-conquista');
            const descEl = document.getElementById('nome-conquista-toast');
            if (toast && descEl) {
                descEl.innerText = 'TUTORIAL ATIVADO: Ele aparecerá na sua próxima batalha!';
                toast.classList.remove('hidden');
                setTimeout(() => toast.classList.add('hidden'), 3500);
            }
        });
    }

    // Limpa também a flag do tutorial ao resetar todo o progresso
    const btnResetSimEl = document.getElementById('btn-confirm-reset-sim');
    if (btnResetSimEl) {
        btnResetSimEl.addEventListener('click', () => {
            localStorage.removeItem(CHAVE_TUTORIAL);
        });
    }
})();

// =========================================================
// MODO 1v1 LOCAL (PvP) — TURNOS ALTERNADOS P1 vs P2
// =========================================================
window.modoPvpAtivo = false;

(function inicializarModoPvPLocal() {
    // 1. Injeta o botão "DUELO 1v1 LOCAL" no Menu Inicial
    const menuBotoes = document.querySelector('#tela-inicio .menu-botoes-moderno');
    const btnCodexMenu = document.getElementById('btn-codex');
    if (menuBotoes && !document.getElementById('btn-pvp-local')) {
        const btnPvp = document.createElement('button');
        btnPvp.id = 'btn-pvp-local';
        btnPvp.type = 'button';
        btnPvp.className = 'btn-retro btn-modulo-menu modulo-pvp';
        btnPvp.innerHTML = `
            <span class="icone-modulo"><img src="assets/icon_duelo.png" class="img-icone-modulo" alt="PvP"></span>
            <span class="titulo-modulo">DUELO 1v1 LOCAL</span>
            <span class="badge-pvp-menu">2 JOGADORES</span>
            <span class="seta-modulo"><img src="assets/icone_seta.png" class="icone-seta-ui" alt=">"></span>
        `;
        if (btnCodexMenu) menuBotoes.insertBefore(btnPvp, btnCodexMenu);
        else menuBotoes.appendChild(btnPvp);

        btnPvp.addEventListener('click', () => {
            audioManager.tocarClique();
            window.modoPvpAtivo = true;
            modoCampanhaAtivo = false;
            renderizarSelecao();
            if (telaInicio) telaInicio.classList.add('hidden');
            if (telaSelecao) telaSelecao.classList.remove('hidden');
        });
    }

    // Garante que Duelo Livre (vs IA) e Campanha desativem o PvP
    if (btnIniciar) {
        btnIniciar.addEventListener('click', () => {
            window.modoPvpAtivo = false;
        }, true);
    }
    if (btnCampanha) {
        btnCampanha.addEventListener('click', () => {
            window.modoPvpAtivo = false;
        }, true);
    }

    // 2. Adapta textos e badges da Sala de Combate para JOGADOR 1 / JOGADOR 2
    function aplicarRotulosSelecaoPvp() {
        const tituloSel = document.getElementById('titulo-tela-selecao');
        const tagP1 = document.querySelector('.p1-tag');
        const tagP2 = document.querySelector('.cpu-tag');

        if (tituloSel) {
            tituloSel.innerText = window.modoPvpAtivo ? 'ARENA 1v1 LOCAL (PvP)' : 'SALA DE COMBATE';
        }
        if (tagP1) tagP1.innerText = window.modoPvpAtivo ? 'JOGADOR 1' : 'JOGADOR';
        if (tagP2) tagP2.innerText = window.modoPvpAtivo ? 'JOGADOR 2' : 'OPONENTE';

        if (!window.modoPvpAtivo) return;

        // Atualiza stepper e badges dos cards
        const steps = document.querySelectorAll('#instrucao-selecao .step-item');
        if (steps[0] && !guardiaoSelecionadoP1) steps[0].innerHTML = '<i>1</i> JOGADOR 1';
        if (steps[1] && !guardiaoSelecionadoCPU) steps[1].innerHTML = '<i>2</i> JOGADOR 2';

        document.querySelectorAll('.badge-selecao-card.p1').forEach(b => b.innerText = 'P1');
        document.querySelectorAll('.badge-selecao-card.cpu').forEach(b => b.innerText = 'P2');
    }

    const atualizarCardsOrig = atualizarInterfaceCardsEMapas;
    atualizarInterfaceCardsEMapas = function() {
        atualizarCardsOrig();
        aplicarRotulosSelecaoPvp();
    };

    // Toca voz de seleção para o P2 também no modo 1v1
    const atualizarLateralOrig = atualizarPainelLateralVS;
    atualizarPainelLateralVS = function(lado, guardiao, animar = false) {
        atualizarLateralOrig(lado, guardiao, animar);
        if (window.modoPvpAtivo && lado === 'cpu' && guardiao && animar) {
            const idsVoz = ['ampere', 'wilhelm', 'ohm', 'lorentz', 'faraday'];
            if (idsVoz.includes(guardiao.id) && audioManager.tocarDublagem) {
                audioManager.tocarDublagem(`${guardiao.id}_selecao`);
            }
        }
        if (window.modoPvpAtivo && !guardiao) {
            const classeEl = document.getElementById(lado === 'p1' ? 'vs-classe-p1' : 'vs-classe-cpu');
            if (classeEl) classeEl.innerText = lado === 'p1' ? 'Guardião 1...' : 'Guardião 2...';
        }
    };

    // 3. Início da batalha em PvP (status base balanceados sem upgrades RPG + rótulo P1 vs P2)
    const iniciarBatalhaPvpOrig = iniciarBatalha;
    iniciarBatalha = function(guardiaoEscolhido) {
        iniciarBatalhaPvpOrig(guardiaoEscolhido);
        if (telaJogo) telaJogo.classList.remove('pvp-turno-p2');

        if (!window.modoPvpAtivo) return;

        // Garante equilíbrio justo no 1v1 (remove upgrades RPG aplicados ao P1)
        if (jogadorAtual) {
            maxPvJogador = jogadorAtual.pv;
            document.getElementById('pv-jogador').innerText = jogadorAtual.pv;
            document.getElementById('foco-jogador').innerText = '0';
        }
        if (inimigoAtual) {
            maxPvInimigo = inimigoAtual.pv;
            document.getElementById('pv-inimigo').innerText = inimigoAtual.pv;
            document.getElementById('foco-inimigo').innerText = '0';
        }

        // Oculta o tutorial durante partidas 1v1
        const tutBanner = document.getElementById('tutorial-banner-arena');
        if (tutBanner) tutBanner.classList.add('hidden');

        const textoFase = document.getElementById('fase-atual');
        if (textoFase) {
            textoFase.innerText = `TURNO 01 • VEZ DO JOGADOR 1`;
            textoFase.className = 'texto-turno-jogador';
        }

        const bioma = estagiosCampanha[estagioCenarioAtual] || estagiosCampanha[1];
        const logContainer = document.getElementById('log-batalha');
        if (logContainer) logContainer.innerHTML = '';
        adicionarLog(`Duelo 1v1 Local [${bioma.nomeCurto}]: P1 (${jogadorAtual.nome}) vs P2 (${inimigoAtual.nome})!`, 'neutro');
        adicionarLog(`[Condição da Arena] ${bioma.efeitoTitulo}: ${bioma.efeitoResumo}`, 'neutro');
        atualizarHUD();
    };

    // 4. validarEN adaptada para ler a energia do P2 quando for o turno dele
    const validarEnOrig = validarEN;
    validarEN = function(custo) {
        if (!window.modoPvpAtivo || turnoDoJogador) {
            validarEnOrig(custo);
            return;
        }
        let custoFinal = estagioCenarioAtual === 4 ? Math.max(1, custo - 1) : custo;
        const enAtual = parseInt(document.getElementById('en-inimigo')?.innerText || '0', 10);
        const txtEn = document.getElementById('custo-en');
        if (!txtEn) return;
        txtEn.innerText = estagioCenarioAtual === 4 ? `${custoFinal} (-1)` : custoFinal;

        if (custoFinal > enAtual) {
            txtEn.style.color = '#e74c3c';
            btnConfirmar.disabled = true;
            btnConfirmar.innerText = 'EN INSUFICIENTE';
        } else {
            txtEn.style.color = estagioCenarioAtual === 4 ? '#18ffff' : '#ecf0f1';
            btnConfirmar.disabled = false;
            btnConfirmar.innerText = 'CONFIRMAR';
        }
    };

    // 5. Menu de Comandos Pokémon adaptado para o Jogador 2 no PvP
    const atualizarMenuOrig = atualizarMenuComandosPokemon;
    atualizarMenuComandosPokemon = function() {
        if (!window.modoPvpAtivo) {
            if (telaJogo) telaJogo.classList.remove('pvp-turno-p2');
            atualizarMenuOrig();
            return;
        }

        const painelCmd = document.getElementById('menu-comandos-pokemon');
        const statusTxt = document.getElementById('status-comandos-txt');
        const btnBasico = document.getElementById('btn-cmd-basico');
        const btnUlt = document.getElementById('btn-cmd-ult');
        const btnDescanso = document.getElementById('btn-cmd-descansar');
        const ativo = turnoDoJogador ? jogadorAtual : inimigoAtual;

        if (!painelCmd || !ativo) return;

        if (telaJogo) telaJogo.classList.toggle('pvp-turno-p2', !turnoDoJogador);

        const infoHab = nomesHabilidadesGuardioes[ativo.id] || nomesHabilidadesGuardioes.lorentz;
        const ultAtual = parseInt(document.getElementById(turnoDoJogador ? 'foco-jogador' : 'foco-inimigo')?.innerText || '0', 10);
        const podeAgir = (faseAtual === 1);

        document.getElementById('nome-cmd-basico').innerHTML = `<span class="kbd-atalho">1</span>${infoHab.basica}`;
        document.getElementById('sub-cmd-basico').innerText = infoHab.subBasica;
        document.getElementById('nome-cmd-ult').innerHTML = `<span class="kbd-atalho">2</span>ULT: ${infoHab.ult}`;
        document.getElementById('sub-cmd-ult').innerText = ultAtual >= 3 ? 'PRONTO PARA DISPARAR!' : `Carga de Foco: ${ultAtual} / 3`;

        const tituloDescanso = btnDescanso ? btnDescanso.querySelector('.titulo-cmd-poke') : null;
        if (tituloDescanso) tituloDescanso.innerHTML = `<span class="kbd-atalho">3</span>DESCANSAR`;

        painelCmd.classList.toggle('comandos-inativos', !podeAgir);
        if (statusTxt) {
            const tagJogador = turnoDoJogador ? 'P1' : 'P2';
            statusTxt.innerText = podeAgir ? `${tagJogador} • ESCOLHA A AÇÃO` : `${tagJogador} • CALIBRANDO...`;
        }

        if (btnBasico) btnBasico.disabled = !podeAgir;
        if (btnDescanso) btnDescanso.disabled = !podeAgir;
        if (btnUlt) btnUlt.disabled = !(podeAgir && ultAtual >= 3);
    };

    // 6. Dica didática exibindo o avatar e nome do Jogador 2 quando ele errar
    const exibirDicaOrig = exibirDicaDidaticaPersonagem;
    exibirDicaDidaticaPersonagem = function(idGuardiao, textoCustomizado = null) {
        exibirDicaOrig(idGuardiao, textoCustomizado);
        if (window.modoPvpAtivo && !turnoDoJogador && inimigoAtual) {
            const imgAvatar = document.getElementById('img-dica-jogador');
            const txtAutor = document.getElementById('nome-dica-jogador');
            if (imgAvatar) imgAvatar.src = inimigoAtual.retrato;
            if (txtAutor) txtAutor.innerText = `${inimigoAtual.nome.toUpperCase()} (P2) EXPLICA:`;
        }
    };

    // 7. Cliques dos botões de ação para o Jogador 2 (quando !turnoDoJogador)
    if (btnCmdBasico) {
        btnCmdBasico.addEventListener('click', () => {
            if (!window.modoPvpAtivo || jogoPausado || turnoDoJogador || faseAtual !== 1 || !inimigoAtual) return;
            audioManager.tocarClique();
            modoUltimatoSelecionado = false;
            faseAtual = 3;
            document.getElementById('fase-previsao').classList.add('hidden');
            document.getElementById('fase-configuracao').classList.remove('hidden');
            painelAcoes.classList.remove('hidden');
            gerarInputsPorGuardiao(inimigoAtual.id);
            atualizarMenuComandosPokemon();
        });
    }

    if (btnCmdUlt) {
        btnCmdUlt.addEventListener('click', () => {
            const ultP2 = parseInt(document.getElementById('foco-inimigo')?.innerText || '0', 10);
            if (!window.modoPvpAtivo || jogoPausado || turnoDoJogador || faseAtual !== 1 || ultP2 < 3 || !inimigoAtual) return;
            audioManager.tocarClique();
            modoUltimatoSelecionado = true;
            faseAtual = 3;
            document.getElementById('fase-previsao').classList.add('hidden');
            document.getElementById('fase-configuracao').classList.remove('hidden');
            painelAcoes.classList.remove('hidden');
            gerarInputsUlt(inimigoAtual.id);
            atualizarMenuComandosPokemon();
        });
    }

    if (btnCmdDescansar) {
        btnCmdDescansar.addEventListener('click', () => {
            if (!window.modoPvpAtivo || jogoPausado || turnoDoJogador || faseAtual !== 1 || !inimigoAtual) return;
            audioManager.tocarClique();
            faseAtual = 5;
            painelAcoes.classList.add('hidden');
            document.getElementById('fase-previsao').classList.add('hidden');
            atualizarMenuComandosPokemon();

            const pvMax = maxPvInimigo;
            const pvAtual = parseInt(document.getElementById('pv-inimigo').innerText, 10) || 0;
            let cura = (estagioCenarioAtual === 2) ? 6 : 10;
            if (pvAtual + cura > pvMax) cura = pvMax - pvAtual;

            document.getElementById('pv-inimigo').innerText = pvAtual + cura;
            if (cura > 0) criarTextoFlutuante('+' + cura, false, 'cura');
            aplicarEfeitoCuraVisual(false);

            const enAtual = parseInt(document.getElementById('en-inimigo').innerText, 10) || 0;
            const energiaRecuperada = 4;
            document.getElementById('en-inimigo').innerText = Math.min(10, enAtual + energiaRecuperada);

            document.getElementById('feedback-titulo').innerText = 'Descanso Tático (P2)';
            document.getElementById('feedback-causa').innerText = `${inimigoAtual.nome} estabilizou o circuito e recuperou forças!`;
            document.getElementById('feedback-dano').innerHTML = `<img src="assets/pv.png" class="icone-hud" alt="PV"> Cura: +${cura}`;
            document.getElementById('feedback-foco').innerHTML = `<img src="assets/en.png" class="icone-hud" alt="EN"> Energia: +${energiaRecuperada}`;

            adicionarLog(`[P2] ${inimigoAtual.nome} descansou (+${cura} PV e +${energiaRecuperada} EN).`, 'inimigo');

            painelFeedback.classList.remove('hidden', 'erro', 'painel-flutuante-esquerdo');
            painelFeedback.classList.add('sucesso', 'painel-flutuante-direito');
            atualizarHUD();

            agendarTimerBatalha(() => {
                painelFeedback.classList.add('hidden');
                passarTurno();
            }, 3500);
        });
    }

    // 8. Confirmação de Parâmetros do Jogador 2 (chamada pelo btnConfirmar no Passo 2)
    window.confirmarParametrosPvpP2 = function() {
        if (!inimigoAtual) return;
        audioManager.tocarClique();
        const ultAtiva = modoUltimatoSelecionado && (parseInt(document.getElementById('foco-inimigo').innerText, 10) >= 3);

        if (inimigoAtual.id === 'faraday' && faradayModoDefesaAtivo && !ultAtiva) {
            if (audioManager.tocarEscudo) audioManager.tocarEscudo();
            faseAtual = 5;
            painelAcoes.classList.add('hidden');

            const spriteIBody = document.getElementById('sprite-inimigo-body');
            const spriteIPeq = document.getElementById('sprite-inimigo-peq');
            if (spriteIPeq) {
                spriteIPeq.classList.add('atacar-peq-dir');
                agendarTimerBatalha(() => spriteIPeq.classList.remove('atacar-peq-dir'), 800);
            }
            if (spriteIBody) {
                spriteIBody.src = 'assets/faraday_body.png';
                spriteIBody.className = 'sprite-grande idle-dir sprite-batalha-inimigo';
            }
            criarParticulasAscendentes(740, 275, '#2ecc71', 22);
            criarCalloutTatico('BARREIRA DE LENZ!', false, '#2ecc71');

            const enAtual = parseInt(document.getElementById('en-inimigo').innerText, 10) || 0;
            const custoEsc = estagioCenarioAtual === 4 ? 2 : 3;
            document.getElementById('en-inimigo').innerText = Math.max(0, enAtual - custoEsc);
            protecaoInimigo = 0.55;
            if (estagioCenarioAtual === 1) protecaoInimigo = 0.40;
            if (estagioCenarioAtual === 3) protecaoInimigo = 0.70;

            const focoAtual = parseInt(document.getElementById('foco-inimigo').innerText, 10) || 0;
            if (focoAtual < 3) document.getElementById('foco-inimigo').innerText = focoAtual + 1;

            painelFeedback.classList.remove('painel-flutuante-esquerdo', 'erro', 'sucesso');
            painelFeedback.classList.add('painel-flutuante-direito', 'sucesso');
            document.getElementById('feedback-titulo').innerText = 'Barreira de Lenz (P2)';
            document.getElementById('feedback-causa').innerText = `Faraday ergueu barreira defensiva (${Math.round(protecaoInimigo * 100)}%) e ganhou +1 ULT!`;
            document.getElementById('feedback-dano').innerHTML = `<img src="assets/dfs.png" class="icone-hud" alt="Def"> Proteção: ${Math.round(protecaoInimigo * 100)}%`;
            document.getElementById('feedback-foco').innerHTML = `<img src="assets/ult.png" class="icone-hud" alt="ULT"> Ult: +1`;

            adicionarLog(`[P2] Faraday ativou a Barreira de Lenz (${Math.round(protecaoInimigo * 100)}% e +1 ULT).`, 'inimigo');
            painelFeedback.classList.remove('hidden');
            atualizarHUD();

            agendarTimerBatalha(() => {
                painelFeedback.classList.add('hidden');
                if (!verificarFimDeJogo()) passarTurno();
            }, 3500);
            return;
        }

        faseAtual = 4;
        if (inputsDinamicos) inputsDinamicos.classList.add('hidden');
        document.getElementById('fase-configuracao').classList.add('hidden');
        document.getElementById('fase-previsao').classList.remove('hidden');
        const botoesPrevisao = document.getElementById('botoes-previsao');

        const equacoesPorGuardiao = {
            lorentz: ultAtiva ? 'F = B · i · L · sen(θ)' : 'F = |q|·v·B  |  r = m·v / (|q|·B)',
            faraday: ultAtiva ? 'ε = - ΔΦ / Δt  (Giro ω)' : 'Φ = B · A · cos(θ)  |  ε = -ΔΦ/Δt',
            ampere:  ultAtiva ? 'B = μ · (N / L) · i  (Polos N ⇄ S)' : 'B = μ · (N / L) · i',
            wilhelm: ultAtiva ? 'Força Dipolar: F ∝ 1 / d²' : 'Biot-Savart: B = μ₀·i / (2π·r)',
            ohm:     ultAtiva ? 'i = V / R  |  P = V² / R (12 V)' : '1ª Lei de Ohm: i = V / R  (V = 12 V)',
            fernandes: ultAtiva ? 'C = κ · (A / d)  |  U = ½ · C · V²' : 'E = V / d  |  F = q·E  |  Δy = 0,5·V'
        };
        const formulaAtual = equacoesPorGuardiao[inimigoAtual.id] || 'Eletromagnetismo';

        if (!ultAtiva) {
            perguntaDinamicaAtual = gerarPerguntaDinamica(inimigoAtual.id);
            document.getElementById('texto-pregunta-previsao').innerText = perguntaDinamicaAtual.pergunta;
            botoesPrevisao.innerHTML = `
                <div class="badge-equacao-previsao">${formulaAtual}</div>
                ${perguntaDinamicaAtual.opcoes
                    .map((op, idx) => `<button class="btn-previsao" type="button" onclick="executarAtaque('${op.valor}')"><span class="kbd-atalho">${idx + 1}</span> ${op.texto}</button>`)
                    .join('')}
            `;
        } else {
            perguntaDinamicaUltAtual = gerarPerguntaDinamicaUlt(inimigoAtual.id);
            document.getElementById('texto-pregunta-previsao').innerText = perguntaDinamicaUltAtual.pergunta;
            botoesPrevisao.innerHTML = `
                <div class="badge-equacao-previsao">${formulaAtual}</div>
                ${perguntaDinamicaUltAtual.opcoes
                    .map((op, idx) => `<button class="btn-previsao" type="button" onclick="executarAtaque('${op.valor}')"><span class="kbd-atalho">${idx + 1}</span> ${op.texto}</button>`)
                    .join('')}
            `;
        }
    };

    // 9. Execução do ataque do Jogador 2 no PvP
    function executarAtaquePvpP2(previsaoP2) {
        if (jogoPausado || faseAtual !== 4 || !inimigoAtual) return;
        faseAtual = 5;
        painelAcoes.classList.add('hidden');

        const ultAtiva = modoUltimatoSelecionado && (parseInt(document.getElementById('foco-inimigo').innerText, 10) >= 3);
        if (ultAtiva) audioManager.tocarUltimato();
        else audioManager.tocarAtaque();

        const txtTitulo = document.getElementById('feedback-titulo');
        const txtCausa = document.getElementById('feedback-causa');
        const txtDano = document.getElementById('feedback-dano');
        const txtFoco = document.getElementById('feedback-foco');

        const spriteJPeq = document.getElementById('sprite-jogador-peq');
        const spriteJBody = document.getElementById('sprite-jogador-body');
        const spriteIPeq = document.getElementById('sprite-inimigo-peq');
        const spriteIBody = document.getElementById('sprite-inimigo-body');

        painelFeedback.classList.remove('painel-flutuante-esquerdo', 'erro', 'sucesso');
        painelFeedback.classList.add('painel-flutuante-direito');

        efeitoCanvas = { tipo: inimigoAtual.id, tempo: 0, isUlt: ultAtiva, isEnemy: true, params: { previsao: previsaoP2 } };

        let danoFinal = 0;
        let acertouAlvo = false;
        let acertouPrevisao = true;
        let escudoGanho = 0;

        const custoAplicado = parseInt(document.getElementById('custo-en')?.innerText || '0', 10);
        const enAtual = parseInt(document.getElementById('en-inimigo').innerText, 10) || 0;
        document.getElementById('en-inimigo').innerText = Math.max(0, enAtual - custoAplicado);

        if (spriteIPeq) {
            spriteIPeq.classList.add('atacar-peq-dir');
            agendarTimerBatalha(() => spriteIPeq.classList.remove('atacar-peq-dir'), 800);
        }
        if (spriteIBody) {
            spriteIBody.src = `assets/${inimigoAtual.id}_body_atk.png`;
            spriteIBody.className = 'sprite-grande atacar-gr-dir sprite-batalha-inimigo';
            agendarTimerBatalha(() => {
                spriteIBody.src = `assets/${inimigoAtual.id}_body.png`;
                spriteIBody.className = 'sprite-grande idle-dir sprite-batalha-inimigo';
            }, 800);
        }

        if (ultAtiva) {
            document.getElementById('foco-inimigo').innerText = '0';
            if (telaJogo) {
                telaJogo.classList.add('shake-ativo');
                agendarTimerBatalha(() => telaJogo.classList.remove('shake-ativo'), 500);
            }
            if (['ampere', 'wilhelm', 'ohm', 'lorentz', 'faraday'].includes(inimigoAtual.id) && audioManager.tocarDublagem) {
                audioManager.tocarDublagem(`${inimigoAtual.id}_ult`);
            }

            const pUlt = perguntaDinamicaUltAtual || gerarPerguntaDinamicaUlt(inimigoAtual.id);
            const acertouUlt = (previsaoP2 === pUlt.correta);

            if (inimigoAtual.id === 'faraday') {
                const omega = parseInt(document.getElementById('input-omega')?.value || '4', 10);
                const A = parseInt(document.getElementById('input-a-ult')?.value || '4', 10);
                danoFinal = calcularGeradorManual(omega, A).dano;
                escudoGanho = 0.30;
                txtCausa.innerText = `Gerador Manual em rotação máxima! Induziu ${danoFinal} de dano e 30% de Escudo!`;
            } else if (inimigoAtual.id === 'lorentz') {
                const i = parseInt(document.getElementById('input-i-trilho')?.value || '5', 10);
                const ang = parseInt(document.getElementById('input-ang-trilho')?.value || '90', 10);
                const res = calcularTrilhoForca(i, ang);
                danoFinal = res.dano;
                txtCausa.innerText = `Trilho de Força energizado! Força de ${res.forca.toFixed(1)} N no alvo.`;
            } else if (inimigoAtual.id === 'ampere') {
                const n = parseInt(document.getElementById('input-n-inv')?.value || '3', 10);
                const i = parseInt(document.getElementById('input-i-inv')?.value || '3', 10);
                danoFinal = Math.min(36, (n + i) * 4 + arenaAtual.campoB);
                escudoGanho = 0.30;
                txtCausa.innerText = `Inversão de Polaridade! Colapso magnético com barreira de 30%!`;
            } else if (inimigoAtual.id === 'wilhelm') {
                const polo = document.getElementById('input-polo-ult')?.value || 'N';
                const d = parseInt(document.getElementById('input-d-ult')?.value || '1', 10);
                const res = calcularPolosOpostosUlt(polo, d);
                danoFinal = res.dano;
                if (res.drenoEn > 0) {
                    const enI = parseInt(document.getElementById('en-inimigo').innerText, 10) || 0;
                    document.getElementById('en-inimigo').innerText = Math.min(10, enI + res.drenoEn);
                    txtCausa.innerText = `Atração Dipolar (d=${d}m)! Causou ${danoFinal} de dano e drenou +${res.drenoEn} EN!`;
                } else {
                    txtCausa.innerText = `Repulsão Magnética Explosiva (d=${d}m)! Impacto de ${danoFinal} de dano!`;
                }
            } else if (inimigoAtual.id === 'fernandes') {
                const A = parseInt(document.getElementById('input-a-cap')?.value || '3', 10);
                const d = parseInt(document.getElementById('input-d-cap')?.value || '1', 10);
                const V = parseInt(document.getElementById('input-v-cap')?.value || '5', 10);
                const k = parseInt(document.getElementById('input-diel-cap')?.value || '1', 10);
                const res = calcularDescargaCapacitor(A, d, V, k);
                danoFinal = res.dano;
                txtCausa.innerText = `Descarga de Capacitor (U = ${res.energiaU.toFixed(1)} J)! Surto de ${danoFinal} de dano!`;
            } else if (inimigoAtual.id === 'ohm') {
                const r = parseInt(document.getElementById('input-r-curto')?.value || '1', 10);
                const res = calcularUltOhm(r);
                danoFinal = res.dano;
                escudoGanho = res.escudo;
                if (res.cura > 0) {
                    const pvI = parseInt(document.getElementById('pv-inimigo').innerText, 10) || 0;
                    const curaReal = Math.min(maxPvInimigo - pvI, res.cura);
                    document.getElementById('pv-inimigo').innerText = pvI + curaReal;
                    if (curaReal > 0) criarTextoFlutuante('+' + curaReal, false, 'cura');
                }
                txtCausa.innerText = `Curto Controlado (i = ${res.corrente.toFixed(1)} A)! Descarga de ${danoFinal} de dano!`;
            }

            if (acertouUlt) {
                danoFinal += 4;
                txtTitulo.innerText = 'ULTIMATO CRÍTICO (P2)!';
                txtCausa.innerText = `[SOBRECARGA +4 DANO] ` + txtCausa.innerText;
                const boxBalao = document.getElementById('balao-dica-jogador');
                if (boxBalao) boxBalao.classList.add('hidden');
                painelFeedback.classList.add('sucesso');
            } else {
                if (audioManager.tocarErroFisica) audioManager.tocarErroFisica();
                danoFinal = Math.max(12, Math.round(danoFinal * 0.6));
                txtTitulo.innerText = 'ULTIMATO INSTÁVEL (P2)!';
                txtCausa.innerText = `Previsão incorreta! O Ultimato perdeu estabilidade (${danoFinal} de dano).`;
                exibirDicaDidaticaPersonagem(inimigoAtual.id, pUlt.dicaErro);
                painelFeedback.classList.add('erro');
            }

            if (escudoGanho > 0) protecaoInimigo = Math.max(protecaoInimigo, escudoGanho);
            acertouAlvo = true;
            txtDano.innerHTML = `<img src="assets/atk.png" class="icone-hud" alt="Atk"> Dano Ult: ${danoFinal}`;
            txtFoco.innerHTML = `<img src="assets/ult.png" class="icone-hud" alt="Ult"> Ult: Consumida`;
            adicionarLog(`[P2] ${inimigoAtual.nome} usou ULTIMATO causando ${danoFinal} de dano!`, 'inimigo');
        } else {
            const pDin = perguntaDinamicaAtual || gerarPerguntaDinamica(inimigoAtual.id);
            acertouPrevisao = (previsaoP2 === pDin.correta);
            if (pDin.desvioCanvas) efeitoCanvas.params.desvio = pDin.desvioCanvas;

            if (acertouPrevisao) {
                if (inimigoAtual.id === 'ohm' && parseFloat(document.getElementById('input-r')?.value) === 1.5) {
                    const pvI = parseInt(document.getElementById('pv-inimigo').innerText, 10) || 1;
                    document.getElementById('pv-inimigo').innerText = Math.max(1, pvI - 3);
                    criarTextoFlutuante('-3 FUSÍVEL', false, 'dano');
                }
                danoFinal = pDin.dano;
                txtCausa.innerText = pDin.msgAcerto;
                if (pDin.escudo > 0) {
                    escudoGanho = pDin.escudo;
                    protecaoInimigo = Math.max(protecaoInimigo, escudoGanho);
                }

                const boxBalao = document.getElementById('balao-dica-jogador');
                if (boxBalao) boxBalao.classList.add('hidden');

                painelFeedback.classList.add('sucesso');
                let ganhoUlt = 0;
                const focoAtual = parseInt(document.getElementById('foco-inimigo').innerText, 10) || 0;
                if (focoAtual < 3) {
                    ganhoUlt = 1;
                    document.getElementById('foco-inimigo').innerText = focoAtual + 1;
                }
                txtTitulo.innerText = 'Ação Bem Sucedida (P2)!';
                txtDano.innerHTML = `<img src="assets/atk.png" class="icone-hud" alt="Atk"> Dano: ${danoFinal}`;
                txtFoco.innerHTML = `<img src="assets/ult.png" class="icone-hud" alt="Ult"> Ult: +${ganhoUlt}`;
                if (danoFinal > 0) {
                    acertouAlvo = true;
                    adicionarLog(`[P2] ${inimigoAtual.nome} acertou a previsão causando ${danoFinal} de dano.`, 'inimigo');
                }
            } else {
                danoFinal = 0;
                txtCausa.innerText = pDin.msgErro;
                if (audioManager.tocarErroFisica) audioManager.tocarErroFisica();
                painelFeedback.classList.add('erro');
                txtTitulo.innerText = 'Falha Crítica (P2)!';
                txtDano.innerHTML = `<img src="assets/atk.png" class="icone-hud" alt="Atk"> Dano: 0`;
                txtFoco.innerHTML = `<img src="assets/ult.png" class="icone-hud" alt="Ult"> Ult: +0`;
                adicionarLog(`[P2] ${inimigoAtual.nome} errou a previsão (0 de dano).`, 'inimigo');
                exibirDicaDidaticaPersonagem(inimigoAtual.id, pDin.dicaErro);
            }
        }

        // Modificadores de Arena aplicados ao Jogador 2
        if (estagioCenarioAtual === 1) {
            if (!ultAtiva && danoFinal > 0) danoFinal = Math.round(danoFinal * 1.15);
            if (escudoGanho > 0) protecaoInimigo = Math.max(0.05, Number((protecaoInimigo - 0.15).toFixed(2)));
        } else if (estagioCenarioAtual === 3) {
            if (escudoGanho > 0) protecaoInimigo = Math.min(0.85, Number((protecaoInimigo + 0.15).toFixed(2)));
            if (ultAtiva) {
                const pvI = parseInt(document.getElementById('pv-inimigo').innerText, 10) || 1;
                document.getElementById('pv-inimigo').innerText = Math.max(1, pvI - 4);
                criarTextoFlutuante('-4 CALOR', false, 'dano');
            }
        } else if (estagioCenarioAtual === 4) {
            if (!acertouPrevisao || (ultAtiva && txtTitulo.innerText.includes('INSTÁVEL'))) {
                const pvI = parseInt(document.getElementById('pv-inimigo').innerText, 10) || 0;
                document.getElementById('pv-inimigo').innerText = Math.max(0, pvI - 4);
                audioManager.tocarDano();
                criarTextoFlutuante('-4 FRIO', false, 'dano');
                criarCalloutTatico('CONGELADO!', false, '#18ffff');
                criarExplosaoParticulas(740, 275, '#18ffff', 28);
            }
        } else if (estagioCenarioAtual === 5) {
            if (ultAtiva && danoFinal > 0) danoFinal = Math.round(danoFinal * 1.20);
            if (!acertouPrevisao || (ultAtiva && txtTitulo.innerText.includes('INSTÁVEL'))) {
                const pvI = parseInt(document.getElementById('pv-inimigo').innerText, 10) || 1;
                document.getElementById('pv-inimigo').innerText = Math.max(1, pvI - 6);
                criarTextoFlutuante('-6 ARCO', false, 'dano');
            }
        }

        if (protecaoJogador > 0) {
            if (danoFinal > 0) {
                danoFinal = Math.round(danoFinal * (1 - protecaoJogador));
                txtCausa.innerText += ' (Escudo do P1 mitigou!)';
                txtDano.innerHTML = `<img src="assets/atk.png" class="icone-hud" alt="Atk"> Dano Final: ${danoFinal}`;
            }
            protecaoJogador = 0;
        }

        if (!acertouPrevisao && !ultAtiva) {
            criarCalloutTatico('FALHA FÍSICA!', false, '#e74c3c');
        }

        if (danoFinal > 0) {
            acertouAlvo = true;
            audioManager.tocarDano();
            const pvJAtual = parseInt(document.getElementById('pv-jogador').innerText, 10) || 0;
            document.getElementById('pv-jogador').innerText = Math.max(0, pvJAtual - danoFinal);
            criarTextoFlutuante('-' + danoFinal, true, 'dano');
            if (ultAtiva) criarCalloutTatico('IMPACTO MÁXIMO!', true, '#ff00ff');
            else if (danoFinal >= 20) criarCalloutTatico('ALTA POTÊNCIA!', true, '#f1c40f');
        }

        if (acertouAlvo && spriteJPeq && spriteJBody) {
            agendarTimerBatalha(() => {
                criarExplosaoParticulas(220, 275, ultAtiva ? '#ff00ff' : '#ff5252', ultAtiva ? 36 : 20);
                if (!ultAtiva && telaJogo) {
                    telaJogo.classList.add('shake-leve');
                    agendarTimerBatalha(() => telaJogo.classList.remove('shake-leve'), 300);
                }
                spriteJPeq.classList.add('sofrer-dano-peq-esq');
                spriteJBody.className = 'sprite-grande sofrer-dano-gr-esq sprite-batalha-jogador';
                agendarTimerBatalha(() => {
                    spriteJPeq.classList.remove('sofrer-dano-peq-esq');
                    spriteJBody.className = 'sprite-grande idle-esq sprite-batalha-jogador';
                }, 500);
            }, 200);
        }

        painelFeedback.classList.remove('hidden');
        atualizarHUD();

        agendarTimerBatalha(() => {
            painelFeedback.classList.add('hidden');
            if (!verificarFimDeJogo()) passarTurno();
        }, 4500);
    }

    const executarAtaquePvpOrig = window.executarAtaque;
    window.executarAtaque = function(previsao) {
        if (window.modoPvpAtivo && !turnoDoJogador) {
            executarAtaquePvpP2(previsao);
            return;
        }
        executarAtaquePvpOrig(previsao);
    };

    // 10. Alternância de turnos entre P1 e P2 (sem chamar a IA)
    const passarTurnoOrig = passarTurno;
    passarTurno = function() {
        if (!window.modoPvpAtivo) {
            passarTurnoOrig();
            return;
        }

        const textoFase = document.getElementById('fase-atual');
        const boxBalao = document.getElementById('balao-dica-jogador');
        if (boxBalao) boxBalao.classList.add('hidden');
        if (timerTypewriterDica) clearInterval(timerTypewriterDica);

        const bonusEnArena = (estagioCenarioAtual === 2) ? 1 : ((estagioCenarioAtual === 4) ? -1 : 0);
        const ganhoEnTurno = Math.max(2, 4 + bonusEnArena);

        if (turnoDoJogador) {
            turnoDoJogador = false;
            faseAtual = 1;
            if (textoFase) {
                textoFase.innerText = `TURNO 0${numeroTurno} • VEZ DO JOGADOR 2`;
                textoFase.className = 'texto-turno-inimigo';
            }
            if (telaJogo) telaJogo.classList.add('turno-inimigo-ativo', 'pvp-turno-p2');

            const enI = parseInt(document.getElementById('en-inimigo').innerText, 10) || 0;
            document.getElementById('en-inimigo').innerText = Math.min(10, enI + ganhoEnTurno);

            mostrarSplash('VEZ DO JOGADOR 2', '#e74c3c');
        } else {
            turnoDoJogador = true;
            faseAtual = 1;
            numeroTurno++;
            if (textoFase) {
                textoFase.innerText = `TURNO 0${numeroTurno} • VEZ DO JOGADOR 1`;
                textoFase.className = 'texto-turno-jogador';
            }
            if (telaJogo) telaJogo.classList.remove('turno-inimigo-ativo', 'pvp-turno-p2');

            const enJ = parseInt(document.getElementById('en-jogador').innerText, 10) || 0;
            document.getElementById('en-jogador').innerText = Math.min(10, enJ + ganhoEnTurno);

            mostrarSplash('VEZ DO JOGADOR 1', '#4da6ff');
        }

        if (inputsDinamicos) inputsDinamicos.innerHTML = '';
        const fasePrevisao = document.getElementById('fase-previsao');
        const faseConfiguracao = document.getElementById('fase-configuracao');
        if (fasePrevisao) fasePrevisao.classList.add('hidden');
        if (faseConfiguracao) faseConfiguracao.classList.remove('hidden');
        atualizarHUD();
    };

    // 11. Atalhos de teclado também na vez do Jogador 2 no PvP
    document.addEventListener('keydown', (e) => {
        if (!window.modoPvpAtivo || turnoDoJogador || jogoPausado) return;
        if (!telaJogo || telaJogo.classList.contains('hidden')) return;
        if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName) && e.key !== 'Enter') return;

        if (faseAtual === 1) {
            if (e.key === '1') { e.preventDefault(); btnCmdBasico?.click(); }
            else if (e.key === '2' && btnCmdUlt && !btnCmdUlt.disabled) { e.preventDefault(); btnCmdUlt.click(); }
            else if (e.key === '3') { e.preventDefault(); btnCmdDescansar?.click(); }
        } else if (faseAtual === 3) {
            if (e.key === 'Enter' && btnConfirmar && !btnConfirmar.disabled) { e.preventDefault(); btnConfirmar.click(); }
            else if (e.key === 'Backspace' || e.key.toLowerCase() === 'q') { e.preventDefault(); btnVoltarComandos?.click(); }
            else if (inimigoAtual?.id === 'faraday' && !modoUltimatoSelecionado) {
                if (e.key === '1') escolherAcaoFaraday('atacar');
                if (e.key === '2') escolherAcaoFaraday('defender');
            }
        } else if (faseAtual === 4) {
            const botoesPrev = document.querySelectorAll('#botoes-previsao .btn-previsao');
            if (e.key === '1' && botoesPrev[0]) { e.preventDefault(); botoesPrev[0].click(); }
            else if (e.key === '2' && botoesPrev[1]) { e.preventDefault(); botoesPrev[1].click(); }
        }
    });

    const sairMenuPvpOrig = sairParaMenu;
    sairParaMenu = function() {
        window.modoPvpAtivo = false;
        if (telaJogo) telaJogo.classList.remove('pvp-turno-p2');
        sairMenuPvpOrig();
    };
})();

// =========================================================
// TELA INICIAL ASSIMÉTRICA (MENU ESQUERDA + VITRINE DIREITA)
// =========================================================
(function montarTelaInicialModerna() {
    const telaInicioEl = document.getElementById('tela-inicio');
    if (!telaInicioEl || telaInicioEl.querySelector('.coluna-menu-esquerda')) return;

    const cabecalho = telaInicioEl.querySelector('.cabecalho-menu-inicio');
    const menuBotoes = telaInicioEl.querySelector('.menu-botoes-moderno');
    const barraProgresso = telaInicioEl.querySelector('.barra-progresso-menu');
    const btnContraIA = document.getElementById('btn-iniciar');
    const btnCampanhaEl = document.getElementById('btn-campanha');
    const btnCodexEl = document.getElementById('btn-codex');
    const btnConfigEl = document.getElementById('btn-config');

    if (!cabecalho || !menuBotoes || !barraProgresso) return;

    // 1. Efeitos ambientais de fundo (feixe diagonal + varredura)
    const fxFundo = document.createElement('div');
    fxFundo.className = 'fx-fundo-inicio';
    fxFundo.innerHTML = `
        <div class="fx-feixe-diagonal-inicio"></div>
        <div class="fx-scan-inicio"></div>
    `;
    telaInicioEl.prepend(fxFundo);

    // 3. Ordem no Menu Inicial: DUELO LIVRE -> CAMPANHA -> MANUAL -> CONFIGURAÇÕES
    menuBotoes.innerHTML = '';
    if (btnContraIA) menuBotoes.appendChild(btnContraIA);
    if (btnCampanhaEl) menuBotoes.appendChild(btnCampanhaEl);
    if (btnCodexEl) menuBotoes.appendChild(btnCodexEl);
    if (btnConfigEl) menuBotoes.appendChild(btnConfigEl);

    // 4. Monta a Coluna Esquerda
    const colEsquerda = document.createElement('div');
    colEsquerda.className = 'coluna-menu-esquerda';
    colEsquerda.appendChild(cabecalho);
    colEsquerda.appendChild(menuBotoes);
    colEsquerda.appendChild(barraProgresso);
    telaInicioEl.appendChild(colEsquerda);

    // 5. Monta a Coluna Direita (Vitrine dos Guardiões com respiração e efeitos)
    const palcoVitrine = document.createElement('div');
    palcoVitrine.className = 'palco-vitrine-inicio';
    palcoVitrine.innerHTML = `
        <div class="vitrine-halo-reator"></div>
        <div class="vitrine-anel-hud externo"></div>
        <div class="vitrine-anel-hud interno"></div>
        <div class="vitrine-plataforma-chao"></div>
        <div id="vitrine-elenco-inicio" class="vitrine-elenco"></div>
    `;

    // Partículas flutuantes com as cores dos Guardiões
    const coresPart = ['#00e5ff', '#2ecc71', '#ff5252', '#f1c40f', '#e040fb', '#00e5ff', '#f1c40f', '#2ecc71'];
    coresPart.forEach((cor, idx) => {
        const p = document.createElement('span');
        p.className = 'vitrine-particula';
        p.style.left = `${12 + idx * 11}%`;
        p.style.setProperty('--cor-part', cor);
        p.style.setProperty('--dur', `${3.8 + (idx % 4) * 0.75}s`);
        p.style.setProperty('--delay', `${(idx * 0.55).toFixed(2)}s`);
        palcoVitrine.appendChild(p);
    });

    telaInicioEl.appendChild(palcoVitrine);

    function renderizarElencoVitrine() {
        const elencoEl = document.getElementById('vitrine-elenco-inicio');
        if (!elencoEl) return;

        const temFernandes = typeof fernandesEstaDesbloqueado === 'function' && fernandesEstaDesbloqueado();
        elencoEl.innerHTML = `
            <img src="assets/fernandes_body.png" alt="Fernandes" class="vitrine-heroi hero-fernandes">
            <img src="assets/wilhelm_body.png" alt="Wilhelm" class="vitrine-heroi hero-wilhelm">
            <img src="assets/ohm_body.png" alt="Ohm" class="vitrine-heroi hero-ohm">
            <img src="assets/faraday_body.png" alt="Faraday" class="vitrine-heroi hero-faraday">
            <img src="assets/ampere_body.png" alt="Ampère" class="vitrine-heroi hero-ampere">
            <img src="assets/lorentz_body.png" alt="Lorentz" class="vitrine-heroi hero-lorentz">
        `;
    }

    renderizarElencoVitrine();

    // Atualiza a vitrine ao voltar para o menu (caso tenha acabado de liberar o Fernandes ou resetar)
    const atualizarContOrig = atualizarContadoresMenuInicio;
    atualizarContadoresMenuInicio = function() {
        atualizarContOrig();
        renderizarElencoVitrine();
    };
})();

// =========================================================
// POLIMENTO: ESC GLOBAL, BOTÕES DE SISTEMA & COMO JOGAR
// =========================================================
(function aplicarAjustesNavegacaoEConfig() {
    // 1. Atalho ESC para Voltar nas telas e abrir Configurações na tela inicial
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;

        // Fecha modais abertos primeiro, se houver algum visível
        const modalCreditos = document.getElementById('modal-creditos');
        if (modalCreditos && !modalCreditos.classList.contains('hidden')) {
            e.preventDefault();
            document.getElementById('btn-fechar-creditos')?.click();
            return;
        }
        const modalReset = document.getElementById('modal-confirm-reset');
        if (modalReset && !modalReset.classList.contains('hidden')) {
            e.preventDefault();
            document.getElementById('btn-confirm-reset-nao')?.click();
            return;
        }
        const modalConq = document.getElementById('modal-conquistas');
        if (modalConq && !modalConq.classList.contains('hidden')) {
            e.preventDefault();
            document.getElementById('btn-fechar-conquistas')?.click();
            return;
        }

        const estaVisivel = (id) => {
            const el = document.getElementById(id);
            return el && !el.classList.contains('hidden');
        };

        if (estaVisivel('tela-selecao')) {
            e.preventDefault();
            document.getElementById('btn-voltar-inicio')?.click();
        } else if (estaVisivel('tela-campanha')) {
            e.preventDefault();
            document.getElementById('btn-voltar-campanha')?.click();
        } else if (estaVisivel('tela-codex')) {
            e.preventDefault();
            document.getElementById('btn-voltar-codex')?.click();
        } else if (estaVisivel('tela-config')) {
            e.preventDefault();
            document.getElementById('btn-voltar-config')?.click();
        } else if (estaVisivel('tela-inicio')) {
            e.preventDefault();
            document.getElementById('btn-config')?.click();
        }
    });

    // 2. Agrupa REVER TUTORIAL (vermelho + icon_rever.png) e RESETAR lado a lado
    const btnRever = document.getElementById('btn-rever-tutorial');
    const btnReset = document.getElementById('btn-reset-progresso');
    if (btnRever && btnReset && btnReset.parentNode && !document.querySelector('.linha-botoes-sistema')) {
        btnRever.className = 'btn-retro btn-perigo btn-config-icone';
        btnRever.innerHTML = `<img src="assets/icon_rever.png" class="icone-btn-config" alt="Rever"><span>REVER TUTORIAL</span>`;

        const spanReset = btnReset.querySelector('span');
        if (spanReset) spanReset.innerText = 'RESETAR DADOS';

        const linha = document.createElement('div');
        linha.className = 'linha-botoes-sistema';
        btnReset.parentNode.insertBefore(linha, btnRever);
        linha.appendChild(btnRever);
        linha.appendChild(btnReset);
    }

    // 3. Atualiza o texto da aba "COMO JOGAR" no Manual
    if (typeof codexDados !== 'undefined' && codexDados.regras) {
        codexDados.regras.conteudo = `
            <div class="codex-grid-guia">
                <div class="codex-card-guia">
                    <h4><img src="assets/atk.png" class="icone-hud" alt="Modos"> MODOS DE JOGO</h4>
                    <p><strong>Duelo Local (1v1):</strong> Dois jogadores no mesmo dispositivo em turnos alternados e balanceados.</p>
                    <p><strong>Contra IA:</strong> Duelo livre escolhendo Guardiões e qualquer uma das 5 Arenas.</p>
                    <p><strong>Campanha:</strong> 5 fases com história, estrelas (★), conquistas e desbloqueio secreto.</p>
                </div>

                <div class="codex-card-guia amarelo">
                    <h4><img src="assets/pv.png" class="icone-hud" alt="Recursos"> RECURSOS & HOLOGRAMA</h4>
                    <p><img src="assets/pv.png" class="icone-hud" alt="PV"> <strong>PV:</strong> Zere a vida do adversário para vencer.</p>
                    <p><img src="assets/en.png" class="icone-hud" alt="EN"> <strong>EN:</strong> Começa em 10 e recupera +4 por turno.</p>
                    <p><img src="assets/ult.png" class="icone-hud" alt="ULT"> <strong>ULT:</strong> 3 previsões corretas liberam o golpe especial.</p>
                    <p><strong>Holograma ao Vivo:</strong> Ajuste os sliders e veja a física reagir no Canvas em tempo real.</p>
                </div>

                <div class="codex-card-guia verde">
                    <h4><img src="assets/icon_dominio.png" class="icone-hud" alt="RPG"> DOMÍNIO & APRIMORAMENTO</h4>
                    <p>Acerte previsões físicas para evoluir seu <strong>Domínio</strong> com cada Guardião.</p>
                    <p>Aos <strong>3, 6 e 10 acertos</strong>, ganhe <strong>Pontos</strong> na aba do personagem para instalar +PV, +Dano ou +ULT inicial (ativos no Contra IA e Campanha).</p>
                </div>
            </div>

            <div class="codex-secao" style="margin-top: 12px; margin-bottom: 0;">
                <h4><img src="assets/icon_pontos.png" class="icone-hud" alt="Fluxo"> FLUXO DO COMBATE & ATALHOS</h4>
                <p><strong>1. Ação</strong> (<span class="kbd-atalho">1</span> Básica, <span class="kbd-atalho">2</span> ULT ou <span class="kbd-atalho">3</span> Descansar) → <strong>2. Calibragem</strong> observando a Telemetria e o Holograma (<span class="kbd-atalho">ENTER</span> confirma) → <strong>3. Previsão Física</strong> (<span class="kbd-atalho">1</span> ou <span class="kbd-atalho">2</span>). Use <span class="kbd-atalho">ESC</span> para pausar, voltar ou abrir Configurações.</p>
            </div>
        `;
    }
})();

// =========================================================
// MODO VALETECH, DUELO LIVRE UNIFICADO & RELÂMPAGOS ROXOS
// =========================================================
window.modoValeTechAtivo = false;

(function inicializarModoValeTechEDueloUnificado() {
    // 1. Registra o cenário exclusivo bg_valetech.png (Estágio 6)
    estagiosCampanha[6] = {
        setor: "6. ARENA VALETECH",
        nomeCurto: "ValeTech",
        bg: "assets/bg_valetech.png",
        subtitulo: "Edição de Evento",
        lore: "Arena exclusiva do ValeTech com aceleração de fluxo e relâmpagos de alta tensão.",
        campoB: 4,
        sentido: "entrando",
        corTema: "#a855f7",
        overlayCor: "rgba(168, 85, 247, 0.04)",
        clima: "valetech",
        efeitoTitulo: "SOBRECARGA VALETECH",
        efeitoResumo: "Bônus: +5 EN/turno & ULT em 2 acertos | 65 PV"
    };

    const imgValeTech = new Image();
    imgValeTech.src = "assets/bg_valetech.png";
    imagensCenarios[6] = imgValeTech;

    // 2. Relâmpagos roxos animados no cenário do ValeTech
    let raiosValeTech = [];
    let proxRaioVt = 45;

    function gerarRaioValeTech() {
        const xIni = 110 + Math.random() * 740;
        const pontos = [{ x: xIni, y: 0 }];
        let cx = xIni;
        const passos = 6 + Math.floor(Math.random() * 4);
        const altTotal = 260 + Math.random() * 210;

        for (let s = 1; s <= passos; s++) {
            cx += (Math.random() - 0.5) * 85;
            pontos.push({ x: cx, y: (altTotal * s) / passos });
        }

        const ramificacoes = [];
        const qtdRam = 1 + Math.floor(Math.random() * 2);
        for (let r = 0; r < qtdRam; r++) {
            const idxBase = 2 + Math.floor(Math.random() * Math.max(1, pontos.length - 3));
            const origem = pontos[idxBase];
            const dir = Math.random() > 0.5 ? 1 : -1;
            const ramo = [{ x: origem.x, y: origem.y }];
            let rx = origem.x;
            let ry = origem.y;
            for (let k = 1; k <= 3; k++) {
                rx += dir * (18 + Math.random() * 28);
                ry += 26 + Math.random() * 26;
                ramo.push({ x: rx, y: ry });
            }
            ramificacoes.push(ramo);
        }

        raiosValeTech.push({
            pontos,
            ramificacoes,
            vida: 1.0,
            decaimento: 0.055 + Math.random() * 0.025,
            cor: Math.random() > 0.35 ? '#c084fc' : '#e040fb'
        });
    }

    const desenharAtmosferaOrig = desenharAtmosferaBioma;
    desenharAtmosferaBioma = function(contexto) {
        desenharAtmosferaOrig(contexto);
        if (estagioCenarioAtual !== 6 || !contexto || !canvas) return;

        if (!jogoPausado) {
            proxRaioVt--;
            if (proxRaioVt <= 0) {
                gerarRaioValeTech();
                proxRaioVt = 55 + Math.floor(Math.random() * 90);
            }
        }

        contexto.save();
        for (let i = raiosValeTech.length - 1; i >= 0; i--) {
            const raio = raiosValeTech[i];

            // Clarão roxo suave no céu durante o relâmpago
            contexto.fillStyle = `rgba(168, 85, 247, ${(raio.vida * 0.11).toFixed(3)})`;
            contexto.fillRect(0, 0, canvas.width, canvas.height);

            // Traçado do raio principal (aura roxa + núcleo branco)
            contexto.globalAlpha = Math.max(0, raio.vida);
            contexto.lineCap = 'round';
            contexto.lineJoin = 'miter';

            const tracar = (pts) => {
                contexto.beginPath();
                pts.forEach((p, idx) => {
                    if (idx === 0) contexto.moveTo(p.x, p.y);
                    else contexto.lineTo(p.x, p.y);
                });
            };

            tracar(raio.pontos);
            contexto.strokeStyle = raio.cor;
            contexto.lineWidth = 5.5;
            contexto.shadowBlur = 22;
            contexto.shadowColor = '#a855f7';
            contexto.stroke();

            tracar(raio.pontos);
            contexto.strokeStyle = '#f5f3ff';
            contexto.lineWidth = 2;
            contexto.shadowBlur = 10;
            contexto.shadowColor = '#ffffff';
            contexto.stroke();

            // Ramificações secundárias
            raio.ramificacoes.forEach(ramo => {
                tracar(ramo);
                contexto.strokeStyle = raio.cor;
                contexto.lineWidth = 2.2;
                contexto.shadowBlur = 14;
                contexto.shadowColor = '#a855f7';
                contexto.stroke();
            });

            if (!jogoPausado) {
                raio.vida -= raio.decaimento;
                if (raio.vida <= 0) raiosValeTech.splice(i, 1);
            }
        }
        contexto.restore();
    };

    // 3. Libera todos os 6 Guardiões durante o Modo ValeTech
    const fernandesDesbOrig = fernandesEstaDesbloqueado;
    fernandesEstaDesbloqueado = function() {
        if (window.modoValeTechAtivo) return true;
        return fernandesDesbOrig();
    };
    
    // 4. Efeito comemorativo roxo ao clicar no botão ValeTech
    function dispararEfeitoComemorativoValeTech(btnEl) {
        const rect = btnEl.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;

        const onda = document.createElement('div');
        onda.className = 'onda-comemorativa-valetech';
        onda.style.left = `${cx}px`;
        onda.style.top = `${cy}px`;
        document.body.appendChild(onda);
        setTimeout(() => onda.remove(), 680);

        const cores = ['#a855f7', '#c084fc', '#e9d5ff', '#f1c40f', '#00e5ff'];
        for (let i = 0; i < 24; i++) {
            const part = document.createElement('span');
            part.className = 'particula-comemorativa-valetech';
            const ang = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.3;
            const dist = 60 + Math.random() * 140;
            part.style.left = `${cx}px`;
            part.style.top = `${cy}px`;
            part.style.color = cores[i % cores.length];
            part.style.backgroundColor = cores[i % cores.length];
            part.style.setProperty('--dx', `${Math.round(Math.cos(ang) * dist)}px`);
            part.style.setProperty('--dy', `${Math.round(Math.sin(ang) * dist - 18)}px`);
            document.body.appendChild(part);
            setTimeout(() => part.remove(), 750);
        }
    }

    const menuBotoes = document.querySelector('#tela-inicio .menu-botoes-moderno');
    if (menuBotoes) {
        const btnDuelo = document.getElementById('btn-iniciar');

        if (btnDuelo) {
            const tit = btnDuelo.querySelector('.titulo-modulo');
            if (tit) tit.innerText = 'DUELO LIVRE';
            const ico = btnDuelo.querySelector('.img-icone-modulo');
            if (ico) ico.src = 'assets/icon_duelo.png';
        }
        document.getElementById('btn-pvp-local')?.remove();

        if (!document.getElementById('btn-modo-valetech')) {
            const btnVt = document.createElement('button');
            btnVt.id = 'btn-modo-valetech';
            btnVt.type = 'button';
            btnVt.className = 'btn-retro btn-modulo-menu modulo-valetech';
            btnVt.innerHTML = `
                <span class="icone-modulo"><img src="assets/icon_valetech.png" class="img-icone-modulo" alt="ValeTech"></span>
                <span class="titulo-modulo">MODO VALETECH</span>
                <span class="badge-valetech-evento">EVENTO</span>
                <span class="seta-modulo"><img src="assets/icone_seta.png" class="icone-seta-ui" alt=">"></span>
            `;
            menuBotoes.prepend(btnVt);

            btnVt.addEventListener('click', () => {
                audioManager.tocarClique();
                if (audioManager.tocarCura) audioManager.tocarCura();
                dispararEfeitoComemorativoValeTech(btnVt);

                window.modoValeTechAtivo = true;
                window.modoPvpAtivo = false;
                modoCampanhaAtivo = false;

                setTimeout(() => {
                    renderizarSelecao();
                    if (telaInicio) telaInicio.classList.add('hidden');
                    if (telaSelecao) telaSelecao.classList.remove('hidden');
                }, 340);
            });
        }
    }

    ['btn-iniciar', 'btn-campanha'].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener('click', () => {
                window.modoValeTechAtivo = false;
                window.modoPvpAtivo = false;
            }, true);
        }
    });

    if (btnVoltarInicio) {
        btnVoltarInicio.addEventListener('click', () => {
            window.modoValeTechAtivo = false;
            window.modoPvpAtivo = false;
            if (telaSelecao) telaSelecao.classList.remove('modo-valetech');
        }, true);
    }

    // 6. Sala de Combate: seletor CONTRA IA | 1v1 LOCAL no Duelo Livre E no ValeTech (sem destruir a grade de mapas)
    const renderizarSelecaoVtOrig = renderizarSelecao;
    renderizarSelecao = function() {
        renderizarSelecaoVtOrig();
        if (window.modoValeTechAtivo) {
            mapaSelecionadoLivre = 6;
            atualizarInterfaceCardsEMapas();
        }
    };

    const atualizarCardsVtOrig = atualizarInterfaceCardsEMapas;
    atualizarInterfaceCardsEMapas = function() {
        if (window.modoValeTechAtivo) {
            mapaSelecionadoLivre = 6;
        }
        atualizarCardsVtOrig();

        if (!telaSelecao) return;
        telaSelecao.classList.toggle('modo-valetech', !!window.modoValeTechAtivo);

        const tituloSel = document.getElementById('titulo-tela-selecao');
        if (tituloSel) {
            if (window.modoValeTechAtivo) {
                tituloSel.innerText = 'ARENA VALETECH';
            } else if (modoCampanhaAtivo) {
                tituloSel.innerText = `CAMPANHA • FASE 0${faseAtualCampanha}`;
            } else {
                tituloSel.innerText = 'DUELO LIVRE';
            }
        }

        // Atualiza textos dos painéis vazios ao alternar Contra IA <-> 1v1 Local
        if (!guardiaoSelecionadoP1) {
            const c1 = document.getElementById('vs-classe-p1');
            if (c1) c1.innerText = window.modoPvpAtivo ? 'Guardião 1' : 'Escolha o Guardião';
        }
        if (!guardiaoSelecionadoCPU) {
            const c2 = document.getElementById('vs-classe-cpu');
            if (c2) c2.innerText = window.modoPvpAtivo ? 'Guardião 2' : 'Escolha o Oponente';
        }

        // Seletor CONTRA IA | 1v1 LOCAL disponível no Duelo Livre e no ValeTech (oculto na Campanha)
        const instrucaoEl = document.getElementById('instrucao-selecao');
        let barSub = document.getElementById('seletor-submodo-valetech');
        if (modoCampanhaAtivo) {
            if (barSub) barSub.remove();
        } else if (instrucaoEl) {
            if (!barSub) {
                barSub = document.createElement('div');
                barSub.id = 'seletor-submodo-valetech';
                instrucaoEl.insertAdjacentElement('afterend', barSub);
            }
            barSub.className = `seletor-submodo-selecao ${window.modoValeTechAtivo ? 'tema-vt' : ''}`;
            barSub.innerHTML = `
                <span>MODO:</span>
                <button type="button" class="btn-submodo-sel ${!window.modoPvpAtivo ? 'ativo' : ''}" data-pvp="0">
                    <img src="assets/icon_ia.png" alt="IA"> CONTRA IA
                </button>
                <button type="button" class="btn-submodo-sel ${window.modoPvpAtivo ? 'ativo' : ''}" data-pvp="1">
                    <img src="assets/icon_duelo.png" alt="1v1"> 1v1 LOCAL
                </button>
            `;
            barSub.querySelectorAll('.btn-submodo-sel').forEach(btn => {
                btn.addEventListener('click', () => {
                    audioManager.tocarClique();
                    window.modoPvpAtivo = btn.dataset.pvp === '1';
                    atualizarInterfaceCardsEMapas();
                });
            });
        }

        // Alterna a caixa de mapas entre Grade Normal (5 arenas) e Cenário Exclusivo ValeTech (sem apagar o DOM!)
        const secaoMapas = document.getElementById('secao-mapas-selecao');
        if (secaoMapas) {
            const tituloMapas = secaoMapas.querySelector('.titulo-secao-mapas');
            const listaMapas = document.getElementById('lista-mapas-selecao');
            const infoMapa = document.getElementById('info-mapa-selecao-ativa');
            let boxVt = document.getElementById('arena-exclusiva-valetech-box');

            if (window.modoValeTechAtivo) {
                secaoMapas.classList.remove('aguardando-lutadores');
                secaoMapas.classList.add('pronto-para-mapa');
                secaoMapas.style.borderColor = '#a855f7';
                if (tituloMapas) {
                    tituloMapas.innerText = 'CENÁRIO EXCLUSIVO';
                    tituloMapas.style.color = '#d8b4fe';
                }
                if (listaMapas) listaMapas.classList.add('hidden');
                if (infoMapa) infoMapa.classList.add('hidden');

                if (!boxVt) {
                    boxVt = document.createElement('div');
                    boxVt.id = 'arena-exclusiva-valetech-box';
                    boxVt.className = 'arena-exclusiva-valetech-box';
                    boxVt.innerHTML = `
                        <div class="thumb-exclusiva-vt">
                            <img src="assets/bg_valetech.png" alt="Arena ValeTech">
                            <span class="tag-fixo-vt">FIXA</span>
                        </div>
                        <div class="info-exclusiva-vt">
                            <h4>ARENA VALETECH • B = 4 T (⊗)</h4>
                            <p><strong>65 PV</strong> • <strong>+5 EN/turno</strong> • <strong>ULT em 2 acertos</strong></p>
                        </div>
                    `;
                    secaoMapas.appendChild(boxVt);
                }
                boxVt.classList.remove('hidden');
            } else {
                secaoMapas.style.borderColor = '';
                if (tituloMapas) tituloMapas.style.color = '';
                if (listaMapas) listaMapas.classList.remove('hidden');
                if (infoMapa) infoMapa.classList.remove('hidden');
                if (boxVt) boxVt.classList.add('hidden');
            }
        }
    };

    // 7. Regras do Modo ValeTech na Batalha (65 PV, +5 EN/turno, ULT em 2 acertos)
    const iniciarBatalhaVtOrig = iniciarBatalha;
    iniciarBatalha = function(guardiaoEscolhido) {
        raiosValeTech = [];
        proxRaioVt = 40;
        if (window.modoValeTechAtivo) {
            mapaSelecionadoLivre = 6;
        }
        iniciarBatalhaVtOrig(guardiaoEscolhido);

        if (telaJogo) {
            telaJogo.classList.toggle('modo-valetech-batalha', !!window.modoValeTechAtivo);
        }

        if (!window.modoValeTechAtivo) return;

        maxPvJogador = 65;
        maxPvInimigo = 65;
        document.getElementById('pv-jogador').innerText = '65';
        document.getElementById('pv-inimigo').innerText = '65';
        document.getElementById('foco-jogador').innerText = '0';
        document.getElementById('foco-inimigo').innerText = '0';

        const logContainer = document.getElementById('log-batalha');
        if (logContainer) logContainer.innerHTML = '';
        adicionarLog(`VALETECH: ${jogadorAtual.nome} vs ${inimigoAtual.nome}!`, 'neutro');
        adicionarLog(`65 PV • +5 EN/turno • ULTIMATO em 2 acertos!`, 'neutro');
        atualizarHUD();
    };

    function sincronizarCargasUltValeTech() {
        if (!window.modoValeTechAtivo) return;
        const fj = document.getElementById('foco-jogador');
        const fi = document.getElementById('foco-inimigo');
        if (fj && parseInt(fj.innerText, 10) === 2) fj.innerText = '3';
        if (fi && parseInt(fi.innerText, 10) === 2) fi.innerText = '3';
    }

    const atualizarHudVtOrig = atualizarHUD;
    atualizarHUD = function() {
        sincronizarCargasUltValeTech();
        const elPvJ = document.getElementById('pv-jogador');
        const elPvI = document.getElementById('pv-inimigo');
        if (elPvJ && parseInt(elPvJ.innerText, 10) > maxPvJogador) elPvJ.innerText = String(maxPvJogador);
        if (elPvI && parseInt(elPvI.innerText, 10) > maxPvInimigo) elPvI.innerText = String(maxPvInimigo);
        atualizarHudVtOrig();
    };

    const atualizarMenuVtOrig = atualizarMenuComandosPokemon;
    atualizarMenuComandosPokemon = function() {
        atualizarMenuVtOrig();
        if (!window.modoValeTechAtivo) return;
        const ultAtual = parseInt(document.getElementById(turnoDoJogador ? 'foco-jogador' : 'foco-inimigo')?.innerText || '0', 10);
        const subUlt = document.getElementById('sub-cmd-ult');
        if (subUlt) {
            subUlt.innerText = ultAtual >= 2 ? 'PRONTO PARA DISPARAR!' : `Carga: ${ultAtual} / 2`;
        }
    };

    const passarTurnoVtOrig = passarTurno;
    passarTurno = function() {
        const eraTurnoJogador = turnoDoJogador;
        passarTurnoVtOrig();
        if (!window.modoValeTechAtivo) return;

        if (eraTurnoJogador) {
            const enI = parseInt(document.getElementById('en-inimigo')?.innerText || '0', 10);
            const extra = window.modoPvpAtivo ? 1 : 3;
            document.getElementById('en-inimigo').innerText = String(Math.min(10, enI + extra));
        } else {
            const enJ = parseInt(document.getElementById('en-jogador')?.innerText || '0', 10);
            document.getElementById('en-jogador').innerText = String(Math.min(10, enJ + 1));
        }
        atualizarHUD();
    };

    // 8. Cartão de Resultado conciso da Edição ValeTech
    const verificarFimVtOrig = verificarFimDeJogo;
    verificarFimDeJogo = function() {
        const terminou = verificarFimVtOrig();
        if (terminou && window.modoValeTechAtivo) {
            agendarTimerBatalha(() => {
                if (telaFimJogo) telaFimJogo.classList.add('modo-valetech-fim');
                const pvJ = parseInt(document.getElementById('pv-jogador')?.innerText || '0', 10);
                const p1Venceu = pvJ > 0;
                const vencedor = p1Venceu ? jogadorAtual : inimigoAtual;
                const perdedor = p1Venceu ? inimigoAtual : jogadorAtual;
                const nomeVenc = vencedor ? vencedor.nome.toUpperCase() : 'GUARDIÃO';
                const nomePerd = perdedor ? perdedor.nome.toUpperCase() : 'OPONENTE';
                const formatoTxt = window.modoPvpAtivo ? '1v1 LOCAL' : 'CONTRA IA';

                const tituloFim = document.getElementById('titulo-fim');
                if (tituloFim && window.modoPvpAtivo) {
                    tituloFim.innerText = p1Venceu ? 'JOGADOR 1 VENCEU!' : 'JOGADOR 2 VENCEU!';
                    tituloFim.style.color = '#d8b4fe';
                    tituloFim.style.textShadow = '3px 3px 0px #000, 0 0 18px rgba(168, 85, 247, 0.75)';
                }

                const msgFim = document.getElementById('mensagem-fim');
                if (msgFim && vencedor) {
                    msgFim.innerHTML = `
                        <div class="card-fim-valetech">
                            <div class="box-sprite-fim-vt">
                                <img src="assets/${vencedor.id}_body${p1Venceu || window.modoPvpAtivo ? '_atk' : ''}.png" alt="${nomeVenc}">
                            </div>
                            <div class="info-fim-vt">
                                <div class="topo-tags-fim-vt">
                                    <span class="tag-edicao-vt">EVENTO</span>
                                    <span class="tag-arena-vt">${formatoTxt} • ${numeroTurno} TURNO(S)</span>
                                </div>
                                <h4>${p1Venceu
                                    ? `${nomeVenc} DOMINOU A ARENA!`
                                    : (window.modoPvpAtivo ? `${nomeVenc} (P2) VENCEU!` : `${nomeVenc} VENCEU O DUELO`)}</h4>
                                <p>${p1Venceu || window.modoPvpAtivo
                                    ? `Vitória sobre ${nomePerd} na Arena ValeTech.`
                                    : `Recalibre e tente a revanche na Arena ValeTech!`}</p>
                                <span class="rodape-selo-vt">EVENTO</span>
                            </div>
                        </div>
                    `;
                }
            }, 2260);
        }
        return terminou;
    };

    const sairMenuVtOrig = sairParaMenu;
    sairParaMenu = function() {
        window.modoValeTechAtivo = false;
        if (telaSelecao) telaSelecao.classList.remove('modo-valetech');
        if (telaJogo) telaJogo.classList.remove('modo-valetech-batalha');
        if (telaFimJogo) telaFimJogo.classList.remove('modo-valetech-fim');
        sairMenuVtOrig();
    };

    // 9. Mantém o "Como Jogar" do Manual sincronizado com o Duelo Livre unificado + ValeTech
    if (typeof codexDados !== 'undefined' && codexDados.regras) {
        codexDados.regras.conteudo = `
            <div class="codex-grid-guia">
                <div class="codex-card-guia">
                    <h4><img src="assets/atk.png" class="icone-hud" alt="Modos"> MODOS DE JOGO</h4>
                    <p><strong>Modo ValeTech:</strong> Partida rápida (65 PV, ULT em 2 acertos) na arena exclusiva do evento.</p>
                    <p><strong>Duelo Livre:</strong> Jogue <strong>Contra IA</strong> ou <strong>1v1 Local</strong> em qualquer uma das 5 Arenas.</p>
                    <p><strong>Campanha:</strong> 5 fases com história, estrelas (★), conquistas e Guardião secreto.</p>
                </div>

                <div class="codex-card-guia amarelo">
                    <h4><img src="assets/pv.png" class="icone-hud" alt="Recursos"> RECURSOS & HOLOGRAMA</h4>
                    <p><img src="assets/pv.png" class="icone-hud" alt="PV"> <strong>PV:</strong> Zere a vida do adversário para vencer.</p>
                    <p><img src="assets/en.png" class="icone-hud" alt="EN"> <strong>EN:</strong> Começa em 10 e recupera +4 por turno.</p>
                    <p><img src="assets/ult.png" class="icone-hud" alt="ULT"> <strong>ULT:</strong> 3 previsões certas liberam o golpe especial.</p>
                    <p><strong>Holograma:</strong> Ajuste os controles e veja a física ao vivo no Canvas.</p>
                </div>

                <div class="codex-card-guia verde">
                    <h4><img src="assets/icon_dominio.png" class="icone-hud" alt="RPG"> DOMÍNIO & APRIMORAMENTO</h4>
                    <p>Acerte previsões para evoluir seu <strong>Domínio</strong> com cada Guardião.</p>
                    <p>Aos <strong>3, 6 e 10 acertos</strong>, ganhe <strong>PC</strong> na aba do personagem para instalar +PV, +Dano ou +ULT inicial.</p>
                </div>
            </div>

            <div class="codex-secao" style="margin-top: 12px; margin-bottom: 0;">
                <h4><img src="assets/icon_pontos.png" class="icone-hud" alt="Fluxo"> COMBATE & ATALHOS</h4>
                <p><strong>1. Ação</strong> (<span class="kbd-atalho">1</span> Básica, <span class="kbd-atalho">2</span> ULT, <span class="kbd-atalho">3</span> Descansar) → <strong>2. Calibragem</strong> (<span class="kbd-atalho">ENTER</span>) → <strong>3. Previsão</strong> (<span class="kbd-atalho">1</span> ou <span class="kbd-atalho">2</span>). Use <span class="kbd-atalho">ESC</span> para pausar, voltar ou abrir Configurações.</p>
            </div>
        `;
    }
})();

// =========================================================
// CAMPANHA CENTRALIZADA & ACESSO ÀS CONQUISTAS PELO MENU
// =========================================================
(function modernizarCampanhaEConquistasNoMenu() {
    // 1. Torna o bloco CONQUISTAS da Tela Inicial clicável para abrir o modal
    const contConqMenu = document.getElementById('menu-contador-conquistas');
    const itemConqMenu = contConqMenu ? contConqMenu.closest('.item-progresso-menu') : null;
    const modalConqEl = document.getElementById('modal-conquistas');

    if (itemConqMenu && !itemConqMenu.dataset.conquistasClick) {
        itemConqMenu.dataset.conquistasClick = '1';
        itemConqMenu.classList.add('btn-conquistas-menu');
        itemConqMenu.title = 'Ver todas as Conquistas';

        itemConqMenu.addEventListener('click', () => {
            audioManager.tocarClique();
            if (typeof renderizarConquistas === 'function') renderizarConquistas();
            if (modalConqEl) modalConqEl.classList.remove('hidden');
        });
    }

    // Permite fechar o modal de conquistas clicando fora da caixa
    if (modalConqEl) {
        modalConqEl.addEventListener('click', (e) => {
            if (e.target === modalConqEl) {
                audioManager.tocarClique();
                modalConqEl.classList.add('hidden');
            }
        });
    }

    // 2. Reorganiza o topo da Campanha com título + contador de estrelas
    const telaCampanhaEl = document.getElementById('tela-campanha');
    if (telaCampanhaEl && !telaCampanhaEl.querySelector('.cabecalho-campanha-moderno')) {
        const subtituloEl = telaCampanhaEl.querySelector('.subtitulo');
        if (subtituloEl) {
            const topo = document.createElement('div');
            topo.className = 'cabecalho-campanha-moderno';
            topo.innerHTML = `
                <div class="cabecalho-campanha-esq">
                    <span class="badge-campanha-topo">5 SETORES</span>
                </div>
                <div class="pill-estrelas-campanha-topo">
                    <img src="assets/icon_estrelas.png" alt="Estrelas">
                    <span id="campanha-contador-estrelas">0 / 15</span>
                </div>
            `;
            telaCampanhaEl.insertBefore(topo, subtituloEl);
            topo.querySelector('.cabecalho-campanha-esq').prepend(subtituloEl);
        }
    }

    function atualizarTopoECorMapaCampanha() {
        // Atualiza o contador de estrelas no topo da Campanha
        const elEstrelasCamp = document.getElementById('campanha-contador-estrelas');
        if (elEstrelasCamp && typeof progressoCampanhaSalvo !== 'undefined') {
            let total = 0;
            for (let f = 1; f <= 5; f++) {
                total += (progressoCampanhaSalvo.estrelas[f] || 0);
            }
            elEstrelasCamp.innerText = `${total} / 15`;
        }

        // Sincroniza a cor neon da borda superior do mapa com o setor selecionado
        const gridMapa = document.getElementById('grid-fases-campanha');
        const bioma = (typeof estagiosCampanha !== 'undefined')
            ? (estagiosCampanha[faseSelecionadaNoMapa] || estagiosCampanha[1])
            : null;
        if (gridMapa && bioma) {
            gridMapa.style.setProperty('--cor-setor-preview', bioma.corTema);
        }
    }

    // Atualiza ao abrir a Campanha e ao trocar de fase no mapa
    if (typeof window.abrirModoCampanha === 'function') {
        const abrirCampOrig = window.abrirModoCampanha;
        window.abrirModoCampanha = function() {
            abrirCampOrig();
            atualizarTopoECorMapaCampanha();
        };
    }

    if (typeof atualizarPreviewFaseCampanha === 'function') {
        const prevOrig = atualizarPreviewFaseCampanha;
        atualizarPreviewFaseCampanha = function() {
            prevOrig();
            atualizarTopoECorMapaCampanha();
        };
    }

    atualizarTopoECorMapaCampanha();
})();

// =========================================================
// POLIMENTO FINAL: ESTRELAS CLICÁVEL, FARADAY NO MAPA & VT
// =========================================================
(function aplicarAjustesFinaisMenuCampanhaEValeTech() {
    // 1. Torna o bloco "ESTRELAS" da tela inicial clicável (mesmo padrão de Conquistas)
    const contEstrelasMenu = document.getElementById('menu-contador-estrelas');
    const itemEstrelasMenu = contEstrelasMenu ? contEstrelasMenu.closest('.item-progresso-menu') : null;
    if (itemEstrelasMenu && !itemEstrelasMenu.dataset.estrelasClick) {
        itemEstrelasMenu.dataset.estrelasClick = '1';
        itemEstrelasMenu.classList.add('btn-conquistas-menu');
        itemEstrelasMenu.title = 'Ir para o Modo Campanha';
        itemEstrelasMenu.addEventListener('click', () => {
            document.getElementById('btn-campanha')?.click();
        });
    }

    // 2. Ajusta a posição da Faraday (Fase 2) um pouco mais à esquerda no mapa da Campanha
    if (typeof coordenadasPedestaisMapa !== 'undefined' && coordenadasPedestaisMapa[2]) {
        coordenadasPedestaisMapa[2].left = '33.4%';
    }

    // 3. Remove as badges "5 SETORES" e "EVENTO" caso já existam no DOM
    document.querySelector('.badge-campanha-topo')?.remove();
    document.querySelector('.badge-valetech-evento')?.remove();

    // 4. Atualiza a descrição da Arena ValeTech (todos os personagens liberados + modo frenético)
    function atualizarTextoArenaValeTech() {
        const boxVt = document.getElementById('arena-exclusiva-valetech-box');
        if (!boxVt) return;
        const infoVt = boxVt.querySelector('.info-exclusiva-vt');
        if (!infoVt) return;

        infoVt.innerHTML = `
            <h4>ARENA VALETECH • MODO FRENÉTICO</h4>
            <p class="sub-destaque-vt"><strong>Todos os 6 Guardiões liberados!</strong> Duelos acelerados para o evento • Campo B = 4 T (⊗).</p>
            <p><strong>65 PV</strong> • <strong>+5 EN/turno</strong> • <strong>ULT em 2 acertos</strong></p>
        `;
    }

    const atualizarCardsFinalOrig = atualizarInterfaceCardsEMapas;
    atualizarInterfaceCardsEMapas = function() {
        atualizarCardsFinalOrig();
        if (window.modoValeTechAtivo) {
            atualizarTextoArenaValeTech();
        }
    };
})();

// =========================================================
// PASSO 1: PULAR FEEDBACK COM CLIQUE/TECLA & TELA CHEIA
// =========================================================
(function inicializarRitmoAgilEFullscreen() {
    // ---------------------------------------------------------
    // A. AVANÇO RÁPIDO DO PAINEL DE FEEDBACK
    // ---------------------------------------------------------
    const painelFb = document.getElementById('painel-feedback');
    let feedbackAtivo = null;

    function garantirElementosFeedback() {
        if (!painelFb) return null;

        let barraWrap = painelFb.querySelector('.barra-tempo-feedback');
        if (!barraWrap) {
            barraWrap = document.createElement('div');
            barraWrap.className = 'barra-tempo-feedback';
            barraWrap.innerHTML = '<div class="barra-tempo-feedback-fill"></div>';
            painelFb.appendChild(barraWrap);
        }

        return barraWrap.querySelector('.barra-tempo-feedback-fill');
    }

    function limparEstadoFeedback() {
        feedbackAtivo = null;
        if (painelFb) painelFb.classList.remove('feedback-pulavel');
    }

    function pularFeedbackAtual() {
        if (!feedbackAtivo || !feedbackAtivo.liberado || jogoPausado) return;
        if (!painelFb || painelFb.classList.contains('hidden')) return;

        const { idTimer, executarOriginal } = feedbackAtivo;
        limparEstadoFeedback();
        cancelarTimerBatalha(idTimer);
        if (typeof audioManager !== 'undefined') audioManager.tocarClique();
        executarOriginal();
    }

    // Intercepta apenas os timers de encerramento do painel de feedback
    const agendarOrig = agendarTimerBatalha;
    agendarTimerBatalha = function(callback, delayMs) {
        const codigo = typeof callback === 'function' ? callback.toString() : '';
        const ehFeedbackTurno = codigo.includes('painelFeedback') && codigo.includes('passarTurno');

        if (!ehFeedbackTurno) {
            return agendarOrig(callback, delayMs);
        }

        // No Modo ValeTech o avanço automático também fica mais frenético
        const duracaoFinal = window.modoValeTechAtivo
            ? (delayMs >= 4000 ? 2700 : 2200)
            : delayMs;

        limparEstadoFeedback();

        // Reinicia a barrinha de tempo visual na base da caixa de feedback
        const fillEl = garantirElementosFeedback();
        if (fillEl) {
            fillEl.style.animation = 'none';
            fillEl.style.setProperty('--dur-feedback', `${duracaoFinal}ms`);
            void fillEl.offsetWidth;
            fillEl.style.animation = '';
        }

        let jaExecutou = false;
        const executarSeguro = () => {
            if (jaExecutou) return;
            jaExecutou = true;
            limparEstadoFeedback();
            callback();
        };

        const idTimer = agendarOrig(executarSeguro, duracaoFinal);
        const registro = { idTimer, executarOriginal: executarSeguro, liberado: false };
        feedbackAtivo = registro;

        // Libera o clique/atalho após 850ms para não cortar as animações de impacto
        agendarOrig(() => {
            if (feedbackAtivo === registro && !jaExecutou) {
                registro.liberado = true;
                if (painelFb) painelFb.classList.add('feedback-pulavel');
            }
        }, 850);

        return idTimer;
    };

    const limparTimersOrig = limparTimersBatalha;
    limparTimersBatalha = function() {
        limparEstadoFeedback();
        limparTimersOrig();
    };

    if (painelFb) {
        painelFb.addEventListener('click', pularFeedbackAtual);
    }

    document.addEventListener('keydown', (e) => {
        if (!feedbackAtivo || !feedbackAtivo.liberado || jogoPausado) return;
        if (!telaJogo || telaJogo.classList.contains('hidden')) return;
        if (e.code === 'Space' || e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            pularFeedbackAtual();
        }
    });

    // ---------------------------------------------------------
    // B. BOTÃO DE TELA CHEIA (FULLSCREEN) NO MENU E NA ARENA
    // ---------------------------------------------------------
    const docEl = document.documentElement;
    const suportaFS = !!(docEl.requestFullscreen || docEl.webkitRequestFullscreen);
    if (!suportaFS) return;

    const SVG_ENTRAR = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>`;
    const SVG_SAIR   = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>`;

    function estaEmFullscreen() {
        return !!(document.fullscreenElement || document.webkitFullscreenElement);
    }

    function alternarFullscreen() {
        if (typeof audioManager !== 'undefined') audioManager.tocarClique();
        try {
            if (!estaEmFullscreen()) {
                if (docEl.requestFullscreen) docEl.requestFullscreen();
                else if (docEl.webkitRequestFullscreen) docEl.webkitRequestFullscreen();
            } else {
                if (document.exitFullscreen) document.exitFullscreen();
                else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
            }
        } catch (err) {
            console.warn('Fullscreen indisponível:', err);
        }
    }

    const botoesFS = [];

    // Botão no canto superior direito do Menu Inicial
    const telaInicioEl = document.getElementById('tela-inicio');
    if (telaInicioEl && !document.getElementById('btn-fullscreen-menu')) {
        const btnMenu = document.createElement('button');
        btnMenu.id = 'btn-fullscreen-menu';
        btnMenu.type = 'button';
        btnMenu.className = 'btn-fullscreen-menu';
        btnMenu.addEventListener('click', alternarFullscreen);
        telaInicioEl.appendChild(btnMenu);
        botoesFS.push({ el: btnMenu, tipo: 'menu' });
    }

    // Botão na barra superior da Arena (ao lado de PAUSA)
    const controlesTopo = document.querySelector('#tela-jogo .controles-topo');
    const btnPausaEl = document.getElementById('btn-pausa');
    if (controlesTopo && !document.getElementById('btn-fullscreen-arena')) {
        const btnArena = document.createElement('button');
        btnArena.id = 'btn-fullscreen-arena';
        btnArena.type = 'button';
        btnArena.className = 'btn-icone-topo btn-fullscreen-arena';
        btnArena.addEventListener('click', alternarFullscreen);
        if (btnPausaEl) controlesTopo.insertBefore(btnArena, btnPausaEl);
        else controlesTopo.appendChild(btnArena);
        botoesFS.push({ el: btnArena, tipo: 'arena' });
    }

    function atualizarEstadoBotoesFS() {
        const ativo = estaEmFullscreen();
        botoesFS.forEach(({ el }) => {
            el.innerHTML = ativo ? SVG_SAIR : SVG_ENTRAR;
            el.title = ativo ? 'Sair da Tela Cheia' : 'Tela Cheia';
        });
        if (typeof atualizarEscalaGabineteArcade === 'function') {
            atualizarEscalaGabineteArcade();
            setTimeout(atualizarEscalaGabineteArcade, 160);
        }
    }

    document.addEventListener('fullscreenchange', atualizarEstadoBotoesFS);
    document.addEventListener('webkitfullscreenchange', atualizarEstadoBotoesFS);
    atualizarEstadoBotoesFS();
})();

// =========================================================
// CORREÇÃO DE VOLUME NO MOBILE (WEB AUDIO GAINNODE PARA iOS)
// =========================================================
(function corrigirVolumeSliderMobile() {
    if (typeof audioManager === 'undefined') return;

    // Garante resposta tanto ao arrastar (input) quanto ao tocar/soltar (change) no celular
    ['slider-sfx-config', 'slider-sfx-pausa', 'slider-bgm-config', 'slider-bgm-pausa'].forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('change', () => {
            el.dispatchEvent(new Event('input', { bubbles: true }));
        });
    });

    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

    // Só ativa o roteamento por GainNode no iOS e via HTTP/HTTPS (GitHub Pages)
    if (!isIOS || window.location.protocol === 'file:') return;

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    let ctxMobile = null;
    const mapaGanhos = new WeakMap();

    function obterCtxAudio() {
        const existente = audioManager.ctx || audioManager.audioCtx;
        if (existente) ctxMobile = existente;
        if (!ctxMobile) ctxMobile = new AudioCtx();
        if (ctxMobile.state === 'suspended') {
            ctxMobile.resume().catch(() => {});
        }
        return ctxMobile;
    }

    function conectarNoGain(elAudio, tipo) {
        if (!elAudio || !(elAudio instanceof HTMLAudioElement)) return null;
        if (mapaGanhos.has(elAudio)) return mapaGanhos.get(elAudio);

        try {
            const c = obterCtxAudio();
            const source = c.createMediaElementSource(elAudio);
            const gainNode = c.createGain();
            source.connect(gainNode);
            gainNode.connect(c.destination);
            const registro = { gainNode, tipo };
            mapaGanhos.set(elAudio, registro);
            return registro;
        } catch (err) {
            return null;
        }
    }

    function sincronizarGanhosIOS() {
        const volBgm = audioManager.musicaAtivada ? Math.max(0, Math.min(1, audioManager.volumeBgm)) : 0;
        const volSfx = audioManager.somAtivado ? Math.max(0, Math.min(1, audioManager.volumeSfx)) : 0;

        Object.entries(audioManager).forEach(([chave, valor]) => {
            if (!(valor instanceof HTMLAudioElement)) return;
            const ehBgm = /bgm|music|boss/i.test(chave);
            const alvoVol = ehBgm ? volBgm : volSfx;
            const reg = conectarNoGain(valor, ehBgm ? 'bgm' : 'sfx');

            valor.muted = alvoVol <= 0.001;
            if (reg && reg.gainNode) {
                reg.gainNode.gain.value = alvoVol;
            }
        });
    }

    // Intercepta as funções do audioManager para manter o GainNode sempre sincronizado
    ['iniciarBGM', 'atualizarVolumeBGM', 'definirVolumeBgm', 'definirVolumeSfx', 'tocarDublagem'].forEach(fn => {
        if (typeof audioManager[fn] !== 'function') return;
        const orig = audioManager[fn].bind(audioManager);
        audioManager[fn] = function(...args) {
            const res = orig(...args);
            sincronizarGanhosIOS();
            return res;
        };
    });

    ['touchstart', 'click'].forEach(evt => {
        document.addEventListener(evt, () => {
            if (ctxMobile && ctxMobile.state === 'suspended') {
                ctxMobile.resume().catch(() => {});
            }
        }, { passive: true });
    });
})();