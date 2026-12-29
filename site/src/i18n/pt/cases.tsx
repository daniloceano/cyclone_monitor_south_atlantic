import type { cases as en } from "../en/cases";

/** Galeria de casos notáveis em português; mesma forma de en/cases.tsx. */
export const cases: typeof en = {
  tabCatalogue: "Todos os ciclones",
  tabGallery: "Casos notáveis",
  title: "Casos notáveis",
  intro:
    "Ciclones do Atlântico Sul que receberam nome, com as posições publicadas pela Marinha do Brasil e por estudos.",
  separate:
    "É um conjunto à parte: estes casos não estão ligados aos ciclones numerados do catálogo.",
  loading: "Carregando os casos…",
  failed: "Não foi possível carregar os casos.",
  back: "← Todos os casos",
  period: "Período publicado",
  positions: (n: string) => `${n} posições publicadas`,
  maxWind: "Maior vento",
  minPressure: "Menor pressão",
  noPressure: "não informada",
  knots: (kt: string, kmh: string) => `${kt} nós (${kmh} km/h)`,
  debate: "O que se discute",
  studies: "Estudos",
  source: "Fonte das posições",
  sourceNames: {
    notable_navy: "Relatórios pós-evento dos ciclones da METAREA V",
  },
  locator: (l: string) =>
    l
      .replace("Table", "Tabela")
      .replace("PDF page", "página do PDF")
      .replace("analysis by", "análise de")
      .replace("USA/ATCF columns", "colunas USA/ATCF"),
  openSource: "Abrir o documento",
  licence: "Condições de uso",
  windowNavy:
    "A tabela cobre só o período em que a Marinha classificou o sistema, não a vida inteira dele. A maioria das posições é arredondada para 1 grau, a cada 12 horas.",
  windowOther: "Posições a cada 6 horas, como publicadas.",
  layers:
    "A janela Satélite e ERA5, no mapa, mostra imagens de satélite e campos do ERA5 nos horários publicados, centrados nas posições publicadas. Aqui o ERA5 tem grade de 0,25°. Na maioria dos casos a pressão fica a poucos hPa da publicada, mas ele não enxerga bem sistemas pequenos e intensos: no Catarina mostra cerca de 1007 hPa, contra 972 hPa publicados. O vento também costuma ser mais fraco que o publicado.",
  find: "Ver os ciclones do catálogo nestas datas e nesta área",
  findNote:
    "Lista os ciclones ativos nestas datas que passaram a até 500 km. Estar perto não prova que é o mesmo sistema.",
  afterCatalogue: (end: string) =>
    `Este caso é posterior ao catálogo, que termina em ${end}, por isso não aparece nele.`,
  table: "Valores publicados e CPS",
  columns: { time: "Hora (UTC)", cls: "Classe publicada", cps: "Classe CPS", wind: "nós", pressure: "hPa" },
  cps: {
    /** Short form of "not classified", for the table. */
    none: "sem classe",
    title: "Estrutura térmica calculada (CPS)",
    lead: "O Diagrama de Fase de Ciclones (CPS) mede, com o ERA5, se o centro do ciclone é quente ou frio. É um cálculo nosso, separado da classe publicada. As duas podem discordar, e nenhuma corrige a outra.",
    column: "A classe pelo CPS é calculada por nós, com o ERA5; um traço quer dizer que não foi possível calcular.",
    failed: "Não foi possível carregar o CPS.",
    method:
      "Método de Hart (2003), com os limiares de de Souza et al. (2026): círculo de 500 km em volta da posição, cálculo a cada 3 horas e média de 3 horários. Entre duas posições publicadas, a posição é interpolada em linha reta. O ERA5 não enxerga bem sistemas pequenos, e um círculo menor pode dar outra classe.",
    labels: {
      filled: "● posição publicada",
      open: "○ posição interpolada",
      first: "▲ início",
      last: "■ fim",
      tipFilled: "posição publicada",
      tipOpen: "posição interpolada",
      note: (
        <>
          As faixas coloridas são os limiares. V<sub>T</sub> positivo = centro quente. Cada ponto tem a
          classe daquele momento; não damos um tipo único ao ciclone.
        </>
      ),
    },
  },
  legend: "Classificação publicada",
  legendNote:
    "Círculos maiores: tempestade ou furacão. Linha tracejada: só une as posições publicadas.",
  original: (o: string) => `Na fonte: ${o}`,
  structures: {
    cold: "Extratropical",
    hybrid: "Subtropical ou híbrido",
    warm: "Tropical",
    none: "Sem classificação",
  },
  classes: {
    EX: "Extratropical",
    HY: "Híbrido",
    SD: "Depressão subtropical",
    SS: "Tempestade subtropical",
    TD: "Depressão tropical",
    TS: "Tempestade tropical",
    H1: "Furacão, categoria 1",
    H2: "Furacão, categoria 2",
    UN: "Sem classificação",
  },
  texts: {
    catarina: {
      text: "Começou como um ciclone extratropical comum perto da costa do Sul do Brasil, foi para o mar aberto, perdeu velocidade e voltou em direção ao continente. No caminho ficou híbrido, depois tropical, e chegou à força de furacão. Atingiu a costa de Santa Catarina e do Rio Grande do Sul em 28 de março de 2004.",
      debate:
        "O maior vento da tabela é uma estimativa feita com imagens de satélite perto da hora da chegada à costa, não uma medida em terra. O estado “Hy” (híbrido) da tabela aparece como foi publicado.",
    },
    anita: {
      text: "Formou-se em frente ao Sudeste do Brasil, chegou perto da costa de Santa Catarina e do Rio Grande do Sul, ficou ali cerca de um dia e depois se afastou para sudeste. É estudado como um ciclone que chegou perto de se tornar tropical, mas não se tornou.",
      debate:
        "O arquivo da trajetória não dá classe tropical nem subtropical. Dias Pinto et al. (2013) descrevem um ciclone subtropical que depois ficou extratropical, sem completar a transição tropical.",
    },
    arani: {
      text: "Tempestade subtropical que se formou em frente ao norte do Rio de Janeiro e se afastou do Brasil para sudeste, sobre o mar aberto.",
      debate:
        "O arquivo IBTrACS tem outra trajetória para este caso, a até cerca de 140 km das posições da Marinha. Aqui aparece a tabela da Marinha.",
    },
    bapo: {
      text: "Surgiu em frente à costa de São Paulo e foi para o sul, afastando-se da terra. Foi tempestade subtropical por cerca de um dia e meio.",
      debate: "",
    },
    cari: {
      text: "Formou-se sobre o mar e foi para oeste, em direção à costa de Santa Catarina e do Rio Grande do Sul, como tempestade subtropical. Depois deu a volta e se afastou para sudeste, mais fraco.",
      debate: "",
    },
    deni: {
      text: "Caso curto, com três posições publicadas: formou-se perto da costa do Rio de Janeiro e foi para o sul, já como tempestade subtropical.",
      debate: "",
    },
    ecai: {
      text: "Já era tempestade subtropical na primeira posição publicada, com o segundo maior vento desta galeria, atrás do Catarina. Enfraqueceu em um dia, enquanto ia para leste.",
      debate: "",
    },
    guara: {
      text: "Tempestade subtropical que se formou em frente ao Espírito Santo, andou devagar no começo e depois foi para sudeste, afastando-se da costa.",
      debate: "",
    },
    iba: {
      text: "Formou-se em frente ao sul da Bahia, bem mais perto do Equador que a maioria dos casos daqui, e foi classificado como tropical desde a primeira posição. Andou devagar para o sul, paralelo à costa.",
      debate:
        "Reboita et al. (2021) o descrevem como a primeira ciclogênese puramente tropical registrada no oeste do Atlântico Sul e encontram estrutura subtropical a partir de 25 de março, às 18 UTC. A tabela da Marinha mantém a classe tropical até o fim.",
    },
    jaguar: {
      text: "Formou-se em frente ao norte do Rio de Janeiro e foi rápido para sudeste, como tempestade subtropical por cerca de um dia.",
      debate: "",
    },
    kurumi: {
      text: "Formou-se sobre o mar, em frente ao Sudeste do Brasil, e ficou em uma área pequena, como tempestade subtropical por cerca de um dia.",
      debate: "",
    },
    mani: {
      text: "Formou-se em frente ao Espírito Santo e ao norte do Rio de Janeiro e andou pouco durante dois dias, perto da costa, como tempestade subtropical.",
      debate: "",
    },
    oquira: {
      text: "Formou-se longe da costa, foi para sudoeste e depois virou para sudeste. É o caso com as posições mais ao sul desta galeria.",
      debate: "",
    },
    potira: {
      text: "Durou mais de cinco dias, quase todos na mesma área em frente ao Sudeste do Brasil, como uma tempestade subtropical fraca e lenta. Um ciclone lento pode manter vento e ondas sobre a mesma área por dias.",
      debate: "",
    },
    raoni: {
      text: "Sistema forte em frente ao Uruguai e ao Sul do Brasil, que foi para nordeste, em direção a águas mais quentes, um caminho incomum para um ciclone desta região.",
      debate:
        "Uma análise de satélite da NOAA o tratou como tropical por um tempo. A Marinha do Brasil o manteve como subtropical, e é isso que aparece aqui.",
    },
    uba: {
      text: "Virou tempestade subtropical sobre o mar, ficou quase parado por um dia e depois se afastou para sul e sudeste.",
      debate: "",
    },
    yakecan: {
      text: "Veio do mar aberto para oeste, virou para o norte em frente à costa do Uruguai e do Rio Grande do Sul e depois se afastou para leste. Foi tempestade subtropical em todas as posições publicadas.",
      debate:
        "Durante o evento foi prevista uma mudança para tropical, que não se confirmou. O texto do relatório já o chama de extratropical em 19 de maio, mas a tabela ainda diz subtropical; aqui aparece a tabela.",
    },
    akara: {
      text: "Formou-se como depressão subtropical em frente ao Sudeste do Brasil, ficou tropical enquanto ia para o sul e chegou a tempestade tropical. No fim, voltou a ser subtropical.",
      debate:
        "O momento da mudança depende do método. Na tabela da Marinha ele é tropical a partir de 18 de fevereiro, às 12 UTC; de Souza et al. (2026) veem características tropicais já em 17 de fevereiro.",
    },
    bigua: {
      text: "Já era tempestade subtropical na primeira posição publicada, perto da costa sul do Rio Grande do Sul. Foi para nordeste, paralelo à costa, e depois se afastou para leste, mais fraco.",
      debate: "",
    },
  },
};
