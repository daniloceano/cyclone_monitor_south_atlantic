/**
 * Textos da interface em português. Único lugar dos textos em português: a forma vem
 * de en/ui.tsx (`UiMessages`), e uma chave que falte aqui quebra a checagem de tipos.
 */
import type { UiMessages } from "../en/ui";

const n1 = (n: number, one: string, many: string) => (n === 1 ? one : many);

export const ui: UiMessages = {
  siteName: "Monitor de Ciclones do Atlântico Sul",
  months: ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"],
  compass: { N: "N", NE: "NE", E: "L", SE: "SE", S: "S", SW: "SO", W: "O", NW: "NO" },
  hemis: { n: "N", s: "S", e: "L", w: "O" },
  language: "Idioma",
  loading: "Carregando…",
  institutions: "Instituições",

  header: {
    display: "Mostrar",
    displayVariable: "Variável mostrada",
    colourBy: (label, unit) => `Colorir as trajetórias e filtrar a intensidade por ${label} (${unit})`,
    about: "Sobre",
    map: "Mapa",
    largeText: "Texto maior (projetor)",
    normalText: "Texto no tamanho normal",
    share: "Copiar link",
    shareHint: "Copia um link para exatamente esta tela: ciclone, horário, camadas, filtros e idioma",
    shareDone: "Link copiado",
    shareFail: "Copie o endereço na barra do navegador",
  },

  vars: {
    max_vor42: { label: "Vorticidade relativa central", short: "Vorticidade" },
    max_wind10_6deg: { label: "Vento a 10 m", short: "Vento a 10 m" },
  },

  data: {
    regions: {
      "La Plata River Discharge": "Foz do Rio da Prata",
      "Southeast Brazil": "Sudeste do Brasil",
      "Southeastern Argentina": "Sudeste da Argentina",
      "South Atlantic (ocean)": "Atlântico Sul (oceano)",
      "South America (continent)": "América do Sul (continente)",
    },
    cpsGroups: {
      Extratropical: "Extratropical",
      Subtropical: "Subtropical",
      Tropical: "Tropical",
      "Subtropical transition": "Transição subtropical",
      "Subtropical decay": "Decaimento subtropical",
      "Tropical transition": "Transição tropical",
      "Extratropical transition": "Transição extratropical",
      "Not sustained (<36 h)": "Não sustentado (<36 h)",
      Undetermined: "Indeterminado",
      "No CPS data": "Sem dados de CPS",
    },
    cpsLabels: {
      Extratropical: "Extratropical",
      Subtropical: "Subtropical",
      Tropical: "Tropical",
      "Subtropical transition (EC→SC)": "Transição subtropical (EC→SC)",
      "Subtropical decay (SC→EC)": "Decaimento subtropical (SC→EC)",
      "Tropical transition": "Transição tropical",
      "Extratropical transition": "Transição extratropical",
      "Extratropical characteristics (not sustained 36 h)": "Características extratropicais (não sustentadas por 36 h)",
      "Hybrid characteristics (not sustained 36 h)": "Características híbridas (não sustentadas por 36 h)",
      "Warm-core characteristics (not sustained 36 h)": "Características de núcleo quente (não sustentadas por 36 h)",
      Undetermined: "Indeterminado",
      "No CPS data": "Sem dados de CPS",
    },
    satellite: {
      "Enhanced infrared (GOES-16 10.3 µm / GridSat 11 µm)": "Infravermelho realçado (GOES-16 10,3 µm / GridSat 11 µm)",
      "Infrared (GOES-16 10.3 µm / GridSat 11 µm)": "Infravermelho (GOES-16 10,3 µm / GridSat 11 µm)",
      "Water vapour (GOES-16 6.9 µm / GridSat 6.7 µm)": "Vapor d'água (GOES-16 6,9 µm / GridSat 6,7 µm)",
      "True colour (GOES-16, 12 UTC)": "Cor verdadeira (GOES-16, 12 UTC)",
    },
  },
  cpsStates: {
    extratropical: "extratropical",
    subtropical: "subtropical",
    tropical: "tropical",
    unclassified: "sem classificação",
  },

  phases: {
    incipient: "Incipiente",
    intensification: "Intensificação",
    mature: "Maturidade",
    decay: "Decaimento",
    residual: "Residual",
  },

  rank: {
    "top 5%": "entre os 5% mais intensos",
    "top 10%": "entre os 10% mais intensos",
    "top 25%": "entre os 25% mais intensos",
    "top 50%": "na metade mais intensa",
    "bottom 50%": "na metade menos intensa",
  },

  page: {
    menu: "Menu",
    hideMenu: "Esconder o menu lateral",
    showMenu: "Mostrar o menu lateral",
    resizeMenu: "Arraste para alargar ou estreitar o menu (dois cliques: largura padrão)",
    initMap: "Preparando o mapa…",
    loadingData: "Carregando os ciclones…",
    loadFailed: "Não foi possível carregar os dados",
    detailFailed: "Não foi possível carregar os detalhes da trajetória.",
    preprocess: (cmd) => <>Confira se {cmd} foi executado para gerar os arquivos de dados.</>,
    partial: "Mostrando os ciclones com gênese na América do Sul; carregando o catálogo completo…",
    linkWaiting: "Abrindo o ciclone do link; carregando o catálogo completo…",
    linkMissing: (id) => `O link aponta para o ciclone ${id}, que não está neste catálogo.`,
    close: "Fechar",
    showPanel: "Ver painel",
    showMap: "Ver mapa",
  },

  filters: {
    title: "Filtros",
    visible: (n) => `${n} trajetórias visíveis`,
    clearAll: "Limpar tudo",
    year: "Ano",
    month: "Mês",
    region: "Região",
    intensity: (v) => `Intensidade (${v})`,
    type: "Tipo de ciclone (CPS)",
    typeNote:
      "Estrutura térmica pelo Diagrama de Fase de Ciclones (CPS). Uma classe só é atribuída quando persiste por ≥ 36 h.",
    exactCodes: "Códigos exatos das classes",
    codeTip: (label, n) => `${label} — ${n} ciclones`,
    warmOnly: "Só com seclusão quente",
    warmNote:
      "Sistemas com um período persistente rejeitado por ser seclusão quente de Shapiro–Keyser, e não um núcleo híbrido genuíno.",
    explosive: "Ciclones explosivos",
    explosiveOnly: "Só os explosivos",
    explosiveNote: "Ciclones em que a pressão caiu muito depressa em 24 horas. Pode acontecer com qualquer tipo.",
    sequence: "Fases da vida",
    sequenceNote: "Por quais fases o ciclone passou, em ordem. Escolha uma ou mais.",
    modes: {
      title: "El Niño e SAM",
      note: "Estado do clima no mês em que o ciclone nasceu. El Niño e La Niña: índice RONI, da NOAA.",
      nino: "El Niño", nina: "La Niña", sam: "Modo Anular Sul (SAM)",
      samNote: "Positivo: os ventos de oeste se deslocam para a Antártica. Negativo: para o norte.",
      any: "Qualquer força", none: "Limpar",
      months: (n) => `${n} meses`,
      short: { e1: "Fraco", e2: "Moderado", e3: "Forte", en: "Nenhum dos dois (neutro)", l1: "Fraca", l2: "Moderada", l3: "Forte", sp: "Positivo", s0: "Entre as fases", sm: "Negativo" },
      long: {
        e1: "El Niño fraco", e2: "El Niño moderado", e3: "El Niño forte", en: "sem El Niño nem La Niña",
        l1: "La Niña fraca", l2: "La Niña moderada", l3: "La Niña forte", sp: "SAM positivo", s0: "SAM entre as fases", sm: "SAM negativo",
      },
      compare: "Comparar de uma vez",
      pairs: { enso: "El Niño (A) e La Niña (B)", sam: "SAM positivo (A) e SAM negativo (B)" },
    },
    basin: "Bacia sedimentar",
    filterBy: "Filtrar por:",
    basinMode: { center: "Centro do ciclone", wind_max: "Vento máximo", any: "Centro ou vento" },
    basinModeTip: {
      center: "O centro do ciclone passa pela bacia",
      wind_max: "A posição do vento máximo passa pela bacia",
      any: "O centro ou o vento máximo passa pela bacia",
    },
    clearBasin: "Limpar filtro de bacia",
    basinInfo: {
      center: "Trajetórias cujo centro do ciclone passa pela bacia",
      wind_max: "Trajetórias em que o vento mais forte a 10 m, a até uns 670 km do centro, esteve na bacia em alguma hora",
      any: "Trajetórias cujo centro ou vento mais forte a 10 m passa pela bacia",
    },
  },

  intensity: {
    range: "Faixa",
    cutoff: "Mínimo",
    reset: "Restaurar",
    chart: "Distribuição da intensidade e seleção",
    minimum: "Mínimo",
    from: "De",
    to: "Até",
    chipTip: (q, v) => `Manter os ciclones acima do limiar ${q} (${v})`,
    caption: (label, unit, n, match) => (
      <>
        Pico de {label.toLowerCase()} ({unit}) por ciclone, {n} trajetórias. {match} aos filtros atuais.
      </>
    ),
    match: (n) => `${n} atendem`,
  },

  list: {
    title: "Trajetórias disponíveis",
    count: (n, s) => `${s} ${n1(n, "trajetória", "trajetórias")}`,
    none: "Nenhuma trajetória disponível",
    showing: (a, b, n) => `Mostrando ${a}–${b} de ${n}`,
    genesis: "Gênese",
    lysis: "Lise",
    notFound: "Nenhuma trajetória encontrada",
    tryOther: "Tente outra data, lugar ou distância",
    adjust: "Ajuste os filtros para ver trajetórias",
    prev: "← Anterior",
    next: "Próxima →",
    page: (a, b) => `Página ${a} / ${b}`,
  },

  search: {
    idOrYear: "Buscar por ID ou ano…",
    byDatePlace: "Buscar por data e lugar",
    date: "Data",
    from: "De",
    to: "Até (opcional)",
    place: "Lugar",
    anyPlace: "Qualquer lugar",
    custom: "Latitude e longitude…",
    lat: "Latitude",
    lon: "Longitude",
    within: "A até",
    clear: "Limpar busca",
    meaning: (hasDate, hasPlace, km) =>
      hasDate && hasPlace
        ? `Ciclones ativos nessas datas cujo centro passou a até ${km} km do lugar em algum momento da vida (não necessariamente nessa data).`
        : hasPlace
          ? `Ciclones cujo centro passou a até ${km} km do lugar.`
          : hasDate
            ? "Ciclones ativos nessas datas (UTC)."
            : "Informe uma data, um lugar ou os dois.",
    outside: (n, s) => `Mais ${s} ${n1(n, "ciclone atende", "ciclones atendem")} à busca fora dos filtros atuais.`,
    removeFilters: "Tirar os filtros",
    places: {
      salvador: "Salvador (BA)",
      vitoria: "Vitória (ES)",
      rio: "Rio de Janeiro (RJ)",
      santos: "Santos (SP)",
      florianopolis: "Florianópolis (SC)",
      riogrande: "Rio Grande (RS)",
      montevideo: "Montevidéu (Uruguai)",
      buenosaires: "Buenos Aires (Argentina)",
      mardelplata: "Mar del Plata (Argentina)",
      comodoro: "Comodoro Rivadavia (Argentina)",
    },
  },

  player: {
    title: "Ciclo de vida",
    play: "Rodar o ciclo de vida",
    pause: "Pausar",
    speed: "Velocidade",
    speedValue: (h) => `${h} h por segundo`,
    slow: "lento",
    normal: "normal",
    fast: "rápido",
    pace: "Avançar pelos horários de",
    paceTip: "Horários em que o play para. Satélite e ERA5 mostram essa camada no mapa.",
    paces: { track: "Trajetória", satellite: "Satélite", era5: "ERA5" },
    paceNone: "sem dados",
    waiting: "carregando a camada…",
    slider: "Tempo ao longo do ciclo de vida",
    start: "Aperte o play para acompanhar o ciclone da gênese à lise",
    startCase: "Aperte o play para acompanhar as posições publicadas",
  },

  panel: {
    selected: "Trajetória selecionada",
    clear: "✕ Limpar",
    clearTip: "Limpar a seleção",
    genesis: "Gênese",
    genesisLoc: "Local da gênese",
    region: "Região",
    catalogue: "Catálogo",
    originContinent: "gênese na América do Sul",
    originOcean: "cruza o Atlântico Sul",
    lysis: "Lise",
    lysisLoc: "Local da lise",
    duration: "Duração",
    genesisMonth: "Mês da gênese",
    structure: "Estrutura (CPS)",
    warmSeclusion:
      "Um período híbrido persistente deste ciclone foi rejeitado por ser seclusão quente de Shapiro–Keyser, em vez de contado como subtropical.",
    explosive: "Ciclone explosivo",
    explosiveValue: { no: "Não", unknown: "Sem avaliação (muito curto)" },
    explosiveRate: (v) =>
      `A pressão no centro caiu muito depressa: ${v} vezes o limite que define um ciclone explosivo.`,
    explosiveFrom: "Queda mais rápida, de",
    explosiveTo: "até",
    explosiveGo: "Ver o ciclone no meio dessas 24 h",
    peak: "Intensidade máxima",
    rank: (v) => `Posição (${v})`,
    peakNote: (n) =>
      `Vento: o mais forte a até uns 670 km do centro, em qualquer hora. Comparação com todos os ${n} ciclones.`,
    rebuilding: "Dados sendo refeitos",
    noLec:
      "A energética (Ciclo de Energia de Lorenz) está oculta enquanto é recalculada com a fórmula corrigida.",
    noPhases: "O CycloPhaser não identificou fases do ciclo de vida para este ciclone.",
    noCps:
      "O diagrama de fase (CPS) existe só para os ciclones do catálogo anterior; este ciclone é novo no monitor.",
    phases: "Fases do ciclo de vida",
    vorticitySeries: "Vorticidade central ao longo do tempo",
    loading: "Carregando os horários…",
    cps: "🌀 Diagrama de Fase de Ciclones",
    hide: "▲ Ocultar",
    show: "▼ Mostrar",
    cpsCaption: (n, orig) => (
      <>
        {n} horários com parâmetros do diagrama de fase
        {orig && (
          <>
            {" · "}
            <span className="font-medium">{orig}</span> calculados no passo original de 3 h
          </>
        )}
        . Método de Hart (2003); limiares de de Souza et al. (2026). A página Sobre traz o protocolo de
        classificação e suas ressalvas.
      </>
    ),
    lecCharts: "📊 Gráficos do Ciclo de Energia de Lorenz",
    lecSeries: "Série temporal",
    lecBox: "Diagrama de caixas",
    lecCaption:
      "Dados do LEC de De Souza et al. (2025). Resolução original de 3 h interpolada para 1 h. A metodologia está na página Sobre.",
  },

  steps: {
    count: (n) => `${n} horários`,
    withLec: "com LEC",
    prev: "Horário anterior",
    next: "Próximo horário",
    slider: "Controle de horário",
    phaseMissing: "Fase não calculada",
    backTip: "Sair deste horário e voltar à trajetória inteira",
    back: "← Trajetória",
    lecAvailable: "Tem dados de LEC",
    hint: "Arraste o controle ou aperte › para escolher um horário",
    lecOriginal: "LEC original (3 em 3 h)",
    lecInterpolated: "LEC interpolado",
  },

  wind: {
    title: "Vento mais forte em volta do ciclone, a 10 m",
    name: "Vento mais forte, 10 m",
    place: "Onde estava",
    distance: "Distância do centro",
    hint: "Clique no gráfico para escolher um horário · maior vento do ERA5 a até 6° (uns 670 km) do centro (m s⁻¹)",
  },

  detail: {
    title: "Detalhes do horário",
    datetime: "Data / hora",
    position: "Posição",
    phase: "Fase",
    vorticity: "Vorticidade relativa central",
    phaseSpace: "🌀 Diagrama de fase",
    computed: "(calculado)",
    interpolated: "(interpolado)",
    structure: "Estrutura",
    b: "B — assimetria da espessura",
    vtl: "VTL — vento térmico inferior",
    vtu: "VTU — vento térmico superior",
    radius: "Raio",
    motion: "Direção do deslocamento",
    unavailable: "— não disponível neste horário",
    lec: "Ciclo de Energia de Lorenz",
    reservoirs: "Reservatórios de energia (J m⁻²)",
    conversions: "Conversões (W m⁻²)",
    generation: "Geração (W m⁻²)",
    boundary: "Fluxos nas fronteiras (W m⁻²)",
    residuals: "Resíduos (W m⁻²)",
    lecHint:
      "Escolha um horário com ponto azul (cheio = original, anel = interpolado) para ver os termos do LEC.",
  },

  lec: {
    none: "Sem dados da energética (LEC) para este ciclone.",
    names: {
      Az: "APE zonal", Ae: "APE de vórtice", Kz: "KE zonal", Ke: "KE de vórtice",
      Gz: "Geração de APE zonal", Ge: "Geração de APE de vórtice",
      BAz: "Fronteira de Az", BAe: "Fronteira de Ae", BKz: "Fronteira de Kz", BKe: "Fronteira de Ke",
      RGz: "Resíduo de APE zonal", RGe: "Resíduo de APE de vórtice", RKz: "Resíduo de KE zonal", RKe: "Resíduo de KE de vórtice",
    },
    hour: (h) => `Hora ${h}`,
    na: "s/d",
    reservoirs: "Reservatórios de energia (×10⁵ J m⁻²)",
    conversions: "Conversões e geração de energia (W m⁻²)",
    boundary: "Fluxos nas fronteiras (W m⁻²)",
    residuals: "Resíduos (W m⁻²)",
    allPhases: "Todas as fases",
    diagram: "Diagrama",
    table: "Tabela",
    noTrack: "Sem dados de LEC para esta trajetória.",
    noPhase: (p) => `Sem dados de LEC para a fase "${p}".`,
    lifecycleAverage: "Média do ciclo de vida",
    phaseAverage: (p) => `Média da fase: ${p.toLowerCase()}`,
    timesteps: (orig, interp) => ({
      original: `${orig} originais`,
      interpolated: `${interp} interp.`,
      after: "horários",
    }),
    arrows: "As setas mostram o sentido positivo do fluxo",
    legendBaroclinic: "Baroclínico (Ca, Ce)",
    legendBarotropic: "Barotrópico (Ck)",
    legendGeneration: "Geração (Cz, Gz, Ge)",
    legendBoundary: "Fronteira (BA*, BK*)",
    units: "Reservatórios: ×10⁵ J m⁻² · Fluxos: W m⁻²",
    term: "Termo",
    meaning: "Significado",
    groups: {
      tendencies: "Tendências de energia (×10⁵ J m⁻²)",
      conversions: "Conversões (W m⁻²)",
      boundary: "Fluxos nas fronteiras (W m⁻²)",
      generation: "Geração (W m⁻²)",
      residuals: "Resíduos (W m⁻²)",
    },
    desc: {
      Az: "Tendência da APE zonal", Ae: "Tendência da APE de vórtice", Kz: "Tendência da KE zonal", Ke: "Tendência da KE de vórtice",
      Cz: "∂Az/∂t → ∂Kz/∂t", Ca: "∂Az/∂t → ∂Ae/∂t (baroclínico)",
      Ce: "∂Ae/∂t → ∂Ke/∂t (baroclínico)", Ck: "∂Ke/∂t → ∂Kz/∂t (barotrópico)",
      BAz: "Entra em ∂Az/∂t pela esquerda", BAe: "Entra em ∂Ae/∂t pela esquerda",
      BKz: "Entra em ∂Kz/∂t pela direita", BKe: "Entra em ∂Ke/∂t pela direita",
      Gz: "Entra em ∂Az/∂t por cima", Ge: "Entra em ∂Ae/∂t por baixo",
      RGz: "Resíduo da geração de APE zonal", RGe: "Resíduo da geração de APE de vórtice",
      RKz: "Resíduo da dissipação de KE zonal", RKe: "Resíduo da dissipação de KE de vórtice",
    },
    columns: {
      all: "Todas", incipient: "Incip.", intensification: "Intens.", mature: "Matur.", decay: "Decai.", residual: "Resid.",
    },
    original: "originais",
    originalTip: "Horários com valores originais do LEC (3 em 3 h)",
    tableNote:
      "Valor positivo = fluxo no sentido da seta (ver Diagrama). Negativo = sentido inverso. Azul = horários originais de 3 h usados nas médias.",
  },

  vorticity: {
    none: "Sem dados de horários.",
    series: "Vorticidade relativa central",
    hint: "Clique no gráfico para escolher um horário · vorticidade relativa em 850 hPa, filtrada em T42 (×10⁻⁵ s⁻¹)",
  },

  hart: {
    none: "Sem dados do Diagrama de Fase para este ciclone.",
    versus: "×",
    vtlAxis: "V_T^L  (vento térmico inferior)",
    computed: "● calculado (3 em 3 h)",
    interpolated: "○ interpolado",
    genesis: "▲ gênese",
    lysis: "■ lise",
    note: (
      <>
        As faixas coloridas são os limiares da classificação. V<sub>T</sub> positivo = núcleo quente. A
        classe do ciclone depende da persistência (≥ 36 h): uma passagem breve por uma faixa não muda a
        classificação do sistema.
      </>
    ),
  },

  map: {
    satOnMap: "★ Imagem de satélite no mapa",
    satClick: "★ Imagem de satélite · clique para ver",
    click: "Clique para escolher",
    peak: (label) => `Pico de ${label.toLowerCase()}`,
    intensity: "intensidade",
    noData: "sem dados",
    track: (id) => `Trajetória #${id}`,
    belowP10: "Abaixo do percentil 10, ou sem valor",
    bands:
      "Faixas: percentis 10, 25, 50, 75, 90 e 95 de todos os ciclones. Cinza: abaixo de p10 ou sem valor.",
    collapse: "Recolher",
    expand: "Abrir",
  },

  fields: {
    title: "Satélite e ERA5",
    satellite: "Satélite",
    era5: "ERA5",
    show: (what) => `Mostrar no mapa: ${what}`,
    choose: (what) => `${what}: o que mostrar`,
  },
  sat: {
    products: { ir: "Infravermelho", wv: "Vapor d'água", tc: "Cor verdadeira" },
    sources: { goes16: "GOES-16 ABI (NOAA)", gridsat_b1: "GridSat-B1 (NOAA CDR)" },
    sourcesShort: { goes16: "GOES-16, 2018–2020", gridsat_b1: "GridSat-B1, 1980–2017" },
    prev: "Imagem anterior",
    next: "Próxima imagem",
    times: (n) => `${n} horários com imagem`,
    stars: (star) => (
      <>A {star} na trajetória marca os horários com imagem. Clique em uma, ou use as setas.</>
    ),
    pickPosition: "Escolha uma posição do caso para ver a imagem, ou use as setas.",
    nearest: (h, after) =>
      `Imagem mais próxima: ${h} h ${after ? "depois" : "antes"} do horário escolhido (mostrada onde o ciclone estava).`,
    notFound: "Imagem não encontrada.",
    colours: "Cores",
    colourMap: "Escala de cores do satélite",
    colourMaps: {
      ir: { catalogue: "Colorida (padrão do infravermelho)", grey: "Cinza (frio = branco)", turbo: "Turbo (frio = vermelho)" },
      wv: { catalogue: "Colorida (padrão do vapor d'água)", grey: "Cinza (úmido = branco)", turbo: "Turbo (úmido = vermelho)" },
    },
    cursorNoData: "Cursor: sem dados",
    cursor: (v) => `Cursor: ${v}`,
    point: "Aponte para a imagem para ler a temperatura de brilho.",
    noData: "Sem dados",
    opacity: "Opacidade",
    opacityLabel: "Opacidade da imagem de satélite",
    crop: "30° × 30° centrado no ciclone",
    zoom: "Ir para a imagem",
    noteTitle: "Imagens de satélite",
    noteNone: "Sem imagem de satélite para este ciclone (as imagens começam em 1980).",
    note: (n, src, star) => (
      <>
        {n} horários com imagem ({src}), às 00 e 12 UTC. São as {star} na trajetória: clique em uma para
        ver a imagem no mapa; a janela Satélite e ERA5, no mapa, troca o produto.
      </>
    ),
  },

  ocean: {
    show: "Mostrar",
    layers: {
      wind: { label: "Vento a 10 m, em 0,25°", note: "Vento médio, sem rajadas. Mais detalhado que o da camada Superfície (0,7°), por isso os valores não são iguais. O ERA5 costuma subestimar os picos." },
      windx: { label: "Extremos de vento a 10 m", note: "Vento médio, sem rajadas. O ERA5 costuma subestimar os picos." },
      waves: { label: "Altura significativa das ondas", note: "Setas: para onde as ondas vão. Ondas altas podem vir de outro sistema, longe daqui." },
      wavesx: { label: "Extremos de ondas", note: "Setas: para onde as ondas vão. Ondas altas podem vir de outro sistema, longe daqui." },
      period: { label: "Período de pico das ondas", note: "Setas: para onde as ondas vão. As ondas vistas aqui podem vir de outro sistema, longe daqui." },
      energy: { label: "Fluxo de energia das ondas", note: "Calculado com a altura e o período do ERA5, pela fórmula de águas profundas. Perto da costa, não use os valores." },
      sst: { label: "Temperatura da superfície do mar", note: "Mostra como estava o mar, não que ele causou ou sofreu o efeito do ciclone." },
    },
    shows: { now: "Neste horário", max: "Maior valor na passagem", hours: "Horas na passagem", anomaly: "Diferença do normal" },
    definition: "Definição",
    defs: { year: "Raro para o lugar, no ano", month: "Raro para o lugar, no mês", limits: "Limites fixos" },
    level: "Contar",
    percentile: (p) => `acima do p${p} (${100 - p}% do tempo)`,
    beyond: { year: (v) => `acima do p${v} do ano`, month: (v) => `acima do p${v} do mês`, limits: (v) => `de ${v} ou mais` },
    daily: "(um valor por dia)",
    outsideRegion: "Esta trajetória está fora da região destes campos.",
    from: (dir) => `de ${dir}`,
    period: (s) => `período de pico ${s} s`,
    height: (m) => `altura ${m} m`,
    energyPeriod: (s) => `período de energia ${s} s`,
    perCrest: "por metro de crista da onda",
    shallow: "água rasa para estas ondas: valor não confiável",
    shallowHere: "água rasa: não confiável",
    edge: "Os dados deste campo vão só de 100° O a 40° L. Fora disso, o ciclone aparece sem cores em volta.",
    anomaly: (v) => `${v} °C em relação ao normal`,
    anomalyNote: "normal = média desta época em 1991–2020",
    common: "comum aqui",
    stronger: (p) => `acima do p${p} deste lugar`,
    rarest: (p) => `acima do p${100 - p}: os ${p}% mais altos deste lugar`,
    wholeLife: "Toda a vida do ciclone",
    upTo: (v) => `até ${v}`,
    hoursAt: (h, beyond) => `${h} h ${beyond}`,
    passages: {
      wind: {
        none: (beyond) => `Nenhum lugar teve vento ${beyond} por causa deste ciclone.`,
        hoursUnit: (beyond) => `horas com vento ${beyond}, em passos de 6 h`,
        note: "Só o vento a até 1000 km do centro. Onde dois ciclones se cruzam, vale o mais próximo.",
      },
      waves: {
        none: (beyond) => `Nenhuma onda ${beyond} foi ligada a este ciclone.`,
        hoursUnit: (beyond) => `horas com ondas ${beyond}, em passos de 6 h`,
        note: "Aproximação: só ondas além da definição escolhida que, pela direção e pelo período, saíram de até 1000 km do centro do ciclone, em até 72 h. Ondas que teriam atravessado terra não contam. Pode incluir ondas de outro sistema.",
      },
    },
    belowLimits: "abaixo dos limites",
    limits: {
      wind: ["aviso da Marinha, áreas costeiras", "aviso da Marinha, áreas oceânicas", "limite para passar óleo da plataforma ao navio", "referência do projeto, sem norma"],
      waves: ["aviso de ressaca, se chegarem à costa", "aviso da Marinha, áreas costeiras", "limite para passar óleo da plataforma ao navio", "aviso da Marinha, áreas oceânicas"],
    },
    limitsNote: "Cada limite vale para um aviso ou uma operação. Estar abaixo deles não quer dizer que é seguro: o ERA5 costuma subestimar os picos.",
    rarityNote: {
      year: "Todos os horários de 1979 a 2020 em cada lugar.",
      month: "Só os horários do mesmo mês, de 1979 a 2020, em cada lugar.",
    },
  },
  era5: {
    prev: "Horário anterior do ERA5",
    next: "Próximo horário do ERA5",
    grid: "0,7° · 6 em 6 h",
    gridNotable: "0,25°",
    none: "Esta versão ainda não tem campos do ERA5.",
    layers: {
      surface: { label: "Superfície: pressão e vento", wind: "Velocidade do vento a 10 m", contour: "pressão ao nível médio do mar" },
      z500: { label: "500 hPa: altura + vento", wind: "Velocidade do vento em 500 hPa", contour: "altura geopotencial em 500 hPa" },
      jet250: { label: "250 hPa: correntes de jato", wind: "Velocidade do vento em 250 hPa", contour: "" },
    },
    firstTime: "(primeiro horário da trajetória)",
    nearest: (h, after) => `Horário mais próximo do ERA5: ${h} h ${after ? "depois" : "antes"} do escolhido.`,
    outside: "Fora do período dos campos do ERA5.",
    failed: "Campo não encontrado.",
    lines: (what, every, thick) => `Linhas: ${what}, a cada ${every}${thick ? ` (grossa: ${thick})` : ""}`,
    arrows: (v) => `Setas: direção do vento; um espaçamento de comprimento ≈ ${v} m s⁻¹.`,
    toggles: { shade: "Cores", contours: "Linhas", arrows: "Setas" },
    opacity: "Opacidade",
    opacityLabel: "Opacidade das cores do ERA5",
    cursor: (v) => `Cursor: ${v}`,
    point: "Aponte para o mapa para ler os valores.",
    windFrom: (v, dir) => `${v} m/s de ${dir}`,
  },
};
