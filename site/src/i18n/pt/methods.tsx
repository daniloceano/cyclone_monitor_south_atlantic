/** Métodos que a frente CM-13 pôs na página Sobre; mesma forma de en/methods.tsx. */
import type { ReactNode } from "react";
import type { MethodsMessages } from "../en/methods";

const CATALOGUE = "https://github.com/daniloceano/south-atlantic-cyclone-catalogue";
const P = ({ children }: { children: ReactNode }) => <p className="mb-3 last:mb-0">{children}</p>;

export const methods: MethodsMessages = {
  use: {
    title: "Para que este site serve",
    content: (
      <>
        <P>
          Para ensino, divulgação e um primeiro olhar sobre um ciclone ou uma região. Para pesquisa, use o{" "}
          <a href={CATALOGUE} className="text-blue-600 hover:underline">catálogo completo</a>, com o código e a
          documentação, e confira os valores com medições quando o pico for importante.
        </P>
        <P>
          <strong>Os ventos mais fortes podem estar subestimados aqui, por dois motivos diferentes.</strong>
        </P>
        <ol className="list-decimal list-outside ml-5 space-y-2">
          <li>
            <strong>A grade de alguns campos do mapa.</strong> A camada Superfície tem um valor a cada 0,7° (uns
            78 km), feita para ver o ciclone inteiro, e isso suaviza os máximos. Dados mais finos resolvem: a camada
            de vento e o vento mais forte de cada ciclone usam 0,25° (uns 28 km).
          </li>
          <li>
            <strong>O próprio ERA5.</strong> Ele é um modelo de tempo com células de uns 31 km, corrigido por
            observações. Dá o vento médio, sem rajadas, e enfraquece os picos, sobretudo em ciclones pequenos e
            intensos. Uma grade mais fina não resolve isso, e o catálogo completo também não, porque vem do mesmo
            ERA5.
          </li>
        </ol>
      </>
    ),
  },

  choices: {
    title: "As escolhas, uma a uma",
    intro: "Todo número do site depende de escolhas como estas. Com outras, ele seria diferente.",
    columns: ["Assunto", "O que usamos", "Por quê, e o que lembrar"],
    rows: [
      ["Quais ciclones", "Gênese sobre a América do Sul ou pelo menos uma posição sobre o Atlântico Sul", "Os outros ciclones da região não estão aqui, então fora do Atlântico Sul os mapas mostram menos do que houve"],
      ["Intensidade", "Vorticidade relativa em 850 hPa, filtrada em T42, e o vento mais forte a 10 m a até 6°", "A vorticidade mede o giro do ar perto do centro; o vento pode estar longe dele"],
      ["Passo de tempo das trajetórias", "1 hora; 3 horas nos mapas de densidade; 6 horas nas linhas do mapa", "O arquivo de 3 em 3 horas cabe num celular e muda a contagem a até 500 km em 1 a 3%"],
      ["Ano, mês e estação", "Os da gênese. Verão: dezembro a fevereiro", "Dezembro conta no verão do seu próprio ano. O painel de um lugar usa o mês da passagem"],
      ["Fases do ciclo de vida", "CycloPhaser, calibrado para estas trajetórias, sem edição à mão", "Fases podem faltar ou se repetir"],
      ["Tipo do ciclone (CPS)", "Mantido por 36 horas ou mais, com os limiares do cartão abaixo", "O número de subtropicais muda de 6 a 8 vezes com outros limiares"],
      ["Ciclones explosivos", "Critério relativo de Lim & Simmonds (2002), 24 h a partir de 00, 06, 12 e 18 UTC", "Não é comparável com contagens pelo critério clássico"],
      ["Mapas de densidade", "Ciclones por ano com o centro a até uma distância de cada ponto; cada um conta uma vez", "O número se lê direto, e a área é a mesma em toda latitude"],
      ["Distâncias para escolher", "100, 250, 500 e 1000 km (500 km ao abrir)", "Abaixo de 250 km a contagem fica até uns 8% baixa, por causa do passo de 3 horas"],
      ["Poucos ciclones", "Aviso abaixo de 30", "Um ciclone a mais ou a menos muda muito o resultado"],
      ["Vento e ondas nas estatísticas", "O maior valor a até 1000 km do centro, de 6 em 6 horas; cada ponto é do ciclone mais próximo", "Artigos usam de 500 a 1500 km. O filtro de vento do mapa usa o do catálogo, a até 6°"],
      ["Vento do ciclone num lugar", "A até 1000 km do centro; onde dois ciclones se cruzam, o mais próximo", "Numa amostra de 1979 a 2020, o excesso de ventos raros quase some perto dessa distância"],
      ["Ondas do ciclone", "Seguidas de volta por até 72 horas, até 1000 km do centro ou até a terra", "Aproximação: a direção e o período são de todo o mar"],
      ["El Niño e La Niña", "Índice RONI, da NOAA, em ±0,5 °C ou além por cinco trimestres seguidos; fraco abaixo de 1,0, moderado abaixo de 1,5, forte a partir de 1,5. Vale a força do mês da gênese", "O RONI desconta o aquecimento de todo o trópico. A força é a do mês, não a do pico do evento"],
      ["SAM", "Índice mensal da NOAA; positivo a partir de +1, negativo a partir de −1", "Como em Reboita et al. (2009). Os meses no meio não são nem um nem outro"],
      ["O que é raro", "Valores passados em 10%, 5% e 1% dos horários de 1979 a 2020, no mesmo lugar", "Raro não quer dizer perigoso"],
      ["Temperatura normal do mar", "Média da mesma época do ano em 1991–2020", "O aquecimento do oceano não é descontado"],
    ],
  },

  cards: [
    {
      title: "Mapas de densidade e passagens num lugar",
      content: (
        <>
          <P>
            Para cada ponto, de 1° em 1°, de 75°S a 5°S e de 90°O a 40°L, o mapa conta quantos ciclones tiveram o centro
            dentro da distância escolhida e divide pelo número de anos do filtro. Um ciclone conta{" "}
            <strong>uma vez em cada ponto</strong>, mesmo que fique ali por dias ou volte. Entre duas posições, o caminho é
            uma linha reta. Gênese, pico e lise usam uma só posição: a primeira, a de maior vorticidade e a última.
          </P>
          <P>
            Todos os círculos têm a mesma área, então os valores podem ser comparados entre latitudes. Eles não podem ser
            comparados entre distâncias, nem diretamente com artigos que contam por quadrado ou por unidade de área.
          </P>
          <P>
            O painel de um lugar usa exatamente a mesma contagem. A intensidade mostrada é a maior do ciclone{" "}
            <strong>enquanto ele estava dentro da distância</strong>, e o mês é o da primeira hora ali. O lugar de uma bacia
            sedimentar é o centro da sua maior parte.
          </P>
          <P>
            <strong>O que os mapas não dizem.</strong> Eles mostram com que frequência os ciclones passam, não risco nem
            dano. O catálogo só tem ciclones que cruzam o Atlântico Sul ou nascem sobre a América do Sul, então perto das
            bordas e fora da linha tracejada houve mais do que o mapa mostra.
          </P>
        </>
      ),
    },
    {
      title: "Estatísticas dos ciclones",
      content: (
        <>
          <ul className="list-disc list-outside ml-5 space-y-1.5 mb-3">
            <li><strong>Duração:</strong> da primeira à última hora da trajetória.</li>
            <li><strong>Distância:</strong> comprimento da trajetória horária. Com posições de 6 em 6 horas, seria uns 3% menor.</li>
            <li><strong>Velocidade:</strong> distância dividida pela duração.</li>
            <li><strong>Direção:</strong> deslocamento médio da vida toda, em oito direções; é para onde o ciclone vai.</li>
            <li><strong>Pico de vorticidade:</strong> o maior entre todas as horas.</li>
            <li>
              <strong>Vento mais forte e ondas mais altas:</strong> o maior valor do ERA5 de 6 em 6 horas, a até 1000 km do
              centro. Cada ponto conta só para o ciclone mais próximo. Quando esse círculo passa da borda leste ou oeste dos
              dados (40°L e 100°O), a hora fica sem valor. Aqui as ondas não são seguidas de volta como no mapa: ondas que
              vieram de longe podem entrar, e as que já saíram do círculo não contam.
            </li>
            <li><strong>Temperatura do mar:</strong> a do ponto do ERA5 sob o centro, em média, só com o centro sobre o mar.</li>
            <li><strong>Posição de um ciclone:</strong> a parcela dos ciclones dos filtros com valor menor.</li>
          </ul>
          <P>
            <strong>Fase e lugar.</strong> Com uma fase ou um lugar escolhido, tempo, distância, velocidade e intensidade são só
            dessas horas, com posições de 3 em 3 horas ligadas por linhas retas. Direção e ordem das fases continuam sendo da
            vida toda.
          </P>
          <P>
            <strong>Dois grupos.</strong> As barras mostram a porcentagem dos ciclones de cada grupo. Um mesmo ciclone pode
            estar nos dois. Os gráficos não têm teste estatístico: uma diferença pequena pode ser acaso.
          </P>
          <P>
            <strong>El Niño e SAM.</strong> Cada ciclone recebe a fase do mês em que nasceu. Um El Niño forte acontece mais no verão;
            por isso, cada mês do calendário tem a sua própria média dentro da fase, e só depois os meses são somados: as estações
            pesam igual nos dois grupos. Artigos sobre a região (Reboita et al. 2009 e 2015) mostram que esses modos mudam pouco
            quantos ciclones há e mais por onde eles passam. O dipolo do Índico, o padrão Pacífico–América do Sul e a oscilação de
            Madden–Julian não estão aqui: a evidência para os ciclones daqui é mais fraca ou não há um índice mensal simples.
          </P>
          <P>
            <strong>Diferença entre dois mapas.</strong> Cores fortes marcam diferenças acima do dobro da variação de uma contagem em
            que cada ciclone vem por conta própria, com pelo menos dez ciclones. Trocamos as fases de ano oito vezes: por acaso, as
            cores fortes cobriram quase sempre de 1 a 6% do Atlântico Sul. Diferenças desse tamanho dizem pouco.
          </P>
          <P>
            <strong>Tipo (CPS).</strong> Só os ciclones do catálogo anterior têm tipo. Com esse filtro, o número de ciclones por
            ano é menor que o real.
          </P>
          <P>
            <strong>Nenhuma tendência é mostrada.</strong> De 1979 a 2020, os satélites e as outras observações que alimentam
            o ERA5 mudaram muito. Só isso já pode mudar quantos ciclones são encontrados, então uma subida ou queda no gráfico
            dos anos não prova uma mudança do clima.
          </P>
        </>
      ),
    },
    {
      download: true,
      title: "Arquivos para baixar",
      content: (
        <P>
          Os arquivos são tabelas de texto (CSV). As primeiras linhas, que começam com #, trazem as fontes, como citar, a
          licença de cada uma e o link da tela. A tabela de um ciclone tem todas as horas da trajetória. A lista tem uma
          linha por ciclone. Os horários são UTC, e a vorticidade é dada em módulo, em 10⁻⁵ s⁻¹.
        </P>
      ),
    },
    {
      title: "Vento, ondas e temperatura do mar no mapa",
      content: (
        <>
          <P>
            <strong>Dados.</strong> ERA5, de 1979 a 2020: vento médio a 10 m e temperatura da superfície do mar em 0,25° (uns
            28 km de norte a sul) e ondas em 0,5°. Vento e ondas de 6 em 6 horas; temperatura do mar uma vez por dia.
          </P>
          <P>
            <strong>Limites fixos.</strong> Vento de 14,4, 17,5, 20 e 25 m/s; ondas de 2,5, 3, 3,5 e 4 m. Vêm de avisos da
            Marinha do Brasil e de um estudo sobre passar óleo da plataforma para o navio; o de 25 m/s é uma referência deste
            projeto, sem norma. Ficar abaixo deles não quer dizer que é seguro.
          </P>
          <P>
            <strong>Ondas do ciclone.</strong> As ondas viajam por dias, então a distância não basta. Cada onda alta é seguida
            de volta, pela direção e pelo período, por até 72 horas. Se nesse caminho ela esteve a até 1000 km do centro, conta
            como do ciclone. O caminho termina onde encontra terra; ilhas menores que 0,5° não são vistas. A direção e o período
            são os de todo o mar naquele ponto, e ondas de outro sistema podem entrar.
          </P>
          <P>
            <strong>A duração</strong> é contada em passos de 6 horas: picos curtos entre dois horários não aparecem.
          </P>
          <P>
            <strong>Período e energia.</strong> A camada Período mostra o período de pico, o das ondas com mais energia. O fluxo
            de energia é P = ρ g² Hs² Te / 64π, com a altura significativa (Hs) e o período de energia (Te) do ERA5 e
            ρ = 1025 kg/m³. Vale em água funda; as listras marcam onde a profundidade é menor que metade do comprimento da onda.
            Ele não foi comparado com medições.
          </P>
          <P>
            <strong>Temperatura do mar.</strong> O detalhe destes dados mudou ao longo dos anos (1995, 2007/2008, 2013 e
            2018/2019), então manchas pequenas de décadas diferentes não devem ser comparadas. O mapa mostra que mar e ciclone
            coincidiram, não que um causou o outro. Junto à Península Antártica, alguns valores ficam abaixo do que a água do mar
            pode ter (até −3,45 °C na média). Já vêm assim da fonte.
          </P>
        </>
      ),
    },
    {
      title: "Campos do ERA5 e imagens de satélite",
      content: (
        <>
          <P>
            <strong>Campos em volta do ciclone</strong> (pressão, altura de 500 hPa e vento à superfície, em 500 e em 250 hPa):
            ERA5 de 6 em 6 horas, em 0,7°. Com esta grade, a pressão no centro fica um pouco mais alta do que em 0,25° (0,25 hPa na
            mediana). Nas horas entre dois campos, aparece o mais próximo, com o horário dele.
          </P>
          <P>
            <strong>Satélite:</strong> uma imagem às 00 e outra às 12 UTC. De 2018 a 2020, GOES-16 (infravermelho, vapor
            d&apos;água e, às 12 UTC, cor verdadeira); de 1980 a 2017, GridSat-B1 (infravermelho e vapor d&apos;água). Os ciclones de
            1979 não têm imagem. Os dois arquivos têm detalhes diferentes, então não compare as imagens deles para procurar
            mudanças ao longo dos anos.
          </P>
        </>
      ),
    },
  ],
};
