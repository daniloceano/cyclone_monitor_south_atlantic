import type { explain as en } from "../en/explain";

/** "O que estou vendo?" em português; mesma forma de en/explain.tsx. */
export const explain: typeof en = {
  title: "O que estou vendo?",
  topics: {
    mapVorticity: [
      "Cada linha é o caminho de um ciclone. A cor mostra a força com que o ar girava em volta do centro no momento mais forte: quanto mais escuro o azul, mais intenso o ciclone.",
      "Essa medida se chama vorticidade relativa, a cerca de 1,5 km acima do mar. Ela não é a velocidade do vento.",
      "Clique em uma linha para abrir o ciclone.",
    ],
    mapWind: [
      "Cada linha é o caminho de um ciclone. A cor mostra o vento mais forte encontrado em volta dele durante a vida.",
      "O vento mais forte costuma estar longe do centro, às vezes a centenas de quilômetros, então a linha não marca onde ventou.",
      "Clique em uma linha para abrir o ciclone.",
    ],
    peak: [
      "O momento mais forte deste ciclone, em duas medidas: a força do giro do ar perto do centro (vorticidade) e o vento mais forte a 10 m da superfície.",
      "“Entre os 5% mais intensos” quer dizer que ele foi mais forte que 95 em cada 100 ciclones do catálogo naquela medida.",
    ],
    phases: [
      "Um ciclone nasce, ganha força, chega ao auge e enfraquece. As cores dividem a vida dele nessas etapas.",
      "A divisão é feita por um método de computador que acompanha como o giro do ar muda no tempo. Alguns ciclones pulam uma etapa ou passam duas vezes por ela.",
    ],
    vorticity: [
      "A curva mostra a força com que o ar girava em volta do centro, hora a hora. Quando sobe, o ciclone está ganhando força; quando desce, está enfraquecendo.",
      "As cores do fundo são as etapas da vida. Clique na curva para ver o ciclone naquela hora no mapa.",
    ],
    ir: [
      "O satélite mede o calor que sai do topo das nuvens, por isso funciona de dia e de noite. Quanto mais frio o topo, mais alta a nuvem.",
      "Topos muito frios são nuvens altas de tempestade. Em preto e branco (o padrão), quanto mais branca a nuvem, mais frio o topo; aponte para a imagem ou use a escala deste quadro para ler a temperatura. Nuvens baixas e nevoeiro são quase tão quentes quanto o mar e mal aparecem.",
      "No Hemisfério Sul as faixas de nuvens giram no sentido dos ponteiros do relógio em volta do centro.",
    ],
    wv: [
      "O satélite enxerga o vapor d'água na parte média e alta da atmosfera, a uns 5 a 10 km de altura, mesmo onde não há nuvens. Valores mais frios indicam ar úmido ou nuvens altas; mais quentes, ar seco.",
      "Uma faixa seca que se enrola para dentro do ciclone é comum em ciclones extratropicais intensos: é ar seco descendo de cima.",
      "A imagem não mostra a umidade perto da superfície.",
    ],
    tc: [
      "É parecido com o que nossos olhos veriam do espaço: nuvens brancas, mar azul, terra verde e marrom.",
      "Precisa da luz do sol, por isso só existe às 12 UTC, 9 h da manhã em Brasília.",
    ],
    surface: [
      "As linhas unem lugares com a mesma pressão do ar ao nível do mar. O ciclone está onde a pressão é mais baixa, dentro das linhas fechadas. Quanto mais juntas as linhas, mais forte o vento costuma ser.",
      "As cores mostram a velocidade do vento a 10 m e as setas mostram para onde ele sopra. No Hemisfério Sul o vento gira no sentido dos ponteiros do relógio em volta do ciclone.",
      "Estes campos vêm de uma reanálise (ERA5): um modelo do tempo corrigido com observações. Ela suaviza as rajadas mais fortes.",
    ],
    z500: [
      "É a atmosfera a cerca de 5,5 km de altura. As linhas mostram a altura em que a pressão é 500 hPa: alturas menores indicam ar mais frio abaixo.",
      "Onde as linhas se curvam em direção ao Equador há um cavado. Um ciclone extratropical costuma crescer quando há um cavado a oeste dele.",
      "Quando o ciclone na superfície e a baixa aqui de cima ficam um sobre o outro, ele em geral já parou de crescer.",
    ],
    jet250: [
      "É o vento a cerca de 10 km de altura, perto do nível em que voam os aviões comerciais. As faixas mais fortes são as correntes de jato.",
      "O jato marca a fronteira entre o ar frio e o ar quente. Algumas posições perto do jato ajudam o ar a subir, e isso pode fortalecer o ciclone abaixo.",
    ],
    windField: [
      "As cores mostram a velocidade do vento a 10 m de altura em cada lugar, e as setas, para onde ele sopra.",
      "Os valores vêm de uma reanálise (ERA5): são médias, sem rajadas, e costumam ficar abaixo do pico real, sobretudo em ciclones pequenos.",
    ],
    windx: [
      "O que é um vento extremo depende da definição, e aqui você escolhe. “Raro para o lugar” compara cada ponto com ele mesmo: um vento de 13 m/s é raro na costa de São Paulo e comum no oceano mais ao sul. p95 é o valor que só é passado em 5% do tempo ali. A comparação pode ser com o ano todo ou só com o mesmo mês.",
      "“Limites fixos” usa o mesmo valor em todos os lugares, como os dos avisos da Marinha.",
      "“Horas na passagem” soma o tempo que cada lugar passou além do valor escolhido em “Contar”, por isso muda com a definição. Os valores são médias de uma reanálise (ERA5), sem rajadas, e costumam ficar abaixo do pico real.",
    ],
    waves: [
      "A altura significativa é a média do terço mais alto das ondas. Ondas isoladas podem chegar perto do dobro.",
      "O período de pico é o tempo entre duas cristas das ondas com mais energia. Períodos longos indicam ondas que viajaram de longe.",
      "O vento de um ciclone cria ondas que seguem viagem por dias. Por isso pode haver mar alto longe do centro, ou depois que o ciclone já passou.",
    ],
    wavesx: [
      "O que é uma onda extrema depende da definição, e aqui você escolhe. “Raro para o lugar” compara cada ponto com ele mesmo: p95 é a altura que só é passada em 5% do tempo ali, no ano todo ou no mesmo mês. “Limites fixos” usa a mesma altura em todos os lugares, como as dos avisos da Marinha.",
      "Ondas viajam por dias. Para saber quais são deste ciclone, cada onda alta é seguida de volta, pela direção e pelo período, por até 72 horas, e para onde encontra terra. É uma aproximação.",
      "“Maior valor” e “Horas na passagem” só contam as ondas além do valor escolhido em “Contar”, por isso mudam com a definição.",
    ],
    period: [
      "O período é o tempo entre a passagem de duas cristas. Aqui aparece o período de pico: o das ondas com mais energia naquele lugar.",
      "Quanto maior o período, mais rápido a onda viaja em mar aberto. Períodos longos costumam indicar ondas criadas longe; os curtos, ondas criadas pelo vento dali.",
      "A cor pode mudar de repente de um lugar para o outro. Isso acontece onde ondas de origens diferentes se misturam e outra passa a ter mais energia.",
    ],
    energy: [
      "É a energia que as ondas carregam, por segundo, através de cada metro de crista. Cresce com o quadrado da altura: com o mesmo período, ondas duas vezes mais altas levam quatro vezes mais energia.",
      "O cálculo usa a altura significativa (Hs) e o período de energia (Te) do ERA5: P = ρ g² Hs² Te / 64π, com ρ = 1025 kg/m³. O período de energia é uma média do mar todo e costuma ser menor que o período de pico.",
      "A fórmula só vale em águas profundas. As listras marcam onde a profundidade é menor que metade do comprimento da onda. Além disso, os dados têm um ponto a cada 0,5° (cerca de 55 km) e não veem os detalhes da costa.",
    ],
    sst: [
      "É a temperatura da água na superfície, um valor por dia. Na costa da Argentina e do sul do Brasil, uma corrente fria e uma quente se encontram, e a temperatura muda muito em poucos quilômetros.",
      "“Diferença do normal” compara o dia com a média da mesma época do ano: vermelho é mais quente que o normal, azul é mais frio. A média é de 1991 a 2020 e o aquecimento do oceano não foi descontado, então anos antigos tendem a parecer mais frios.",
      "O mapa mostra que as duas coisas aconteceram juntas, não que uma causou a outra. O detalhe destes dados mudou ao longo dos anos: manchas pequenas de décadas diferentes não devem ser comparadas. Junto à Península Antártica, alguns valores são frios demais para água do mar: já vêm assim da fonte.",
    ],
    wind: [
      "Em cada hora, é o vento mais forte a 10 m da superfície a até uns 670 km (6°) do centro. É o valor de um lugar, não da área toda.",
      "Ele pode ser de um sistema vizinho, se houver um tão perto.",
      "Os valores vêm de uma reanálise (ERA5), sem rajadas, e costumam ficar abaixo dos picos reais. Quando o centro está logo a leste de Greenwich (0°), longe do Brasil, o valor pode sair ainda mais baixo: o banco de trajetórias deixa de fora o vento do outro lado do meridiano.",
    ],
    cps: [
      "Os dois gráficos mostram que tipo de ciclone é este, pela temperatura. O eixo horizontal diz se o centro é quente (direita) ou frio (esquerda) na parte baixa da atmosfera.",
      "Ciclones extratropicais têm centro frio e vivem do contraste entre ar frio e ar quente. Os tropicais têm centro quente e vivem do calor do oceano. Os subtropicais ficam no meio.",
      "Cada ponto é um momento. Entrar em uma área colorida por algumas horas não muda o tipo: só conta quando dura 36 horas ou mais.",
    ],
    lec: [
      "Um ciclone transforma energia guardada em vento. Os gráficos acompanham essa energia: a “potencial” vem do contraste entre ar frio e ar quente; a “cinética” é a energia do vento.",
      "Quando as conversões chamadas Ca e Ce são altas, o ciclone está se alimentando do contraste entre ar frio e ar quente, o modo comum dos ciclones extratropicais.",
    ],
    explosive: [
      "Às vezes a pressão no centro de um ciclone despenca em um só dia. Esses são os ciclones explosivos, também chamados de “ciclones-bomba”. Quando a pressão cai depressa, o vento costuma aumentar depressa também.",
      "O limite depende da latitude: queda de 24 hPa em 24 horas a 60°, cerca de 14 hPa a 30°. Antes de medir, descontamos a diferença normal de pressão entre os lugares por onde o ciclone passou, porque perto da Antártica a pressão já é mais baixa.",
      "“Explosivo” diz com que rapidez o ciclone cresceu, não de que tipo ele é. A pressão vem de uma reanálise (ERA5).",
    ],
    cases: [
      "“Tropical”, “subtropical” e “extratropical” dizem de onde vem a energia do ciclone: do calor do oceano, de uma mistura ou do contraste entre ar frio e ar quente.",
      "“Depressão” e “tempestade” dizem a força: chama-se tempestade quando o vento chega a cerca de 63 km/h (34 nós), e furacão a cerca de 119 km/h (64 nós), se for tropical.",
    ],
  },
};
