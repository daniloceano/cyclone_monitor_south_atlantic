/**
 * Textos da página Sobre em português ("Dados e Metodologia"), na mesma forma de
 * en/about.tsx. A tradução não muda ciência: qualquer correção de conteúdo entra nas
 * duas línguas ao mesmo tempo.
 */
import type { AboutMessages } from "../en/about";

export const about: AboutMessages = {
  back: "← Mapa",
  here: "Sobre",
  title: "Dados e Metodologia",
  intro:
    "Esta página documenta as fontes de dados, as etapas de processamento e a metodologia científica do Monitor de Ciclones do Atlântico Sul.",

  sourcesTitle: "Fontes de dados",
  sourcesIntro: (link) => (
    <>
      Agrupadas pelo que fornecem ao monitor. Cada grupo diz de onde vêm os dados e o que foi feito
      com eles aqui; as citações completas estão reunidas nas {link("Referências")}. Clique em um
      grupo para abrir.
    </>
  ),
  unpublished: "Inclui dados não publicados",
  sourceCount: (n) => `${n} ${n === 1 ? "fonte" : "fontes"}`,
  loadingSources: "Carregando as fontes…",
  noDoi: "Ainda sem DOI.",
  noDoiNote: "Em preparação para depósito; o identificador aparecerá aqui quando for publicado.",
  groups: {
    tracking: {
      title: "Rastreamento dos ciclones",
      lead: (
        <>
          Todos os ciclones mostrados aqui vêm do banco de trajetórias do ERA5 de{" "}
          <strong>Gramcianinov et al.</strong>, na versão atualizada, ainda não publicada.
          Os sistemas foram identificados pelo rastreamento da vorticidade
          relativa em 850&nbsp;hPa, filtrada espectralmente em T42, que a interface chama de{" "}
          <em>vorticidade relativa central</em>. As posições são horárias e não são reamostradas; só
          as longitudes são escritas na convenção −180..180. Um ciclone entra no catálogo quando sua
          gênese é sobre a América do Sul ou quando ele cruza o Atlântico Sul (veja{" "}
          <a href="#catalogue" className="text-blue-600 hover:underline">
            Catálogo
          </a>
          ).
        </>
      ),
    },
    lec: {
      title: "Ciclo de Energia de Lorenz",
      lead: (
        <>
          <strong>Não mostrado no momento.</strong> A energética mostrada antes foi calculada com uma
          fórmula que tinha um erro; ela fica oculta até ser recalculada com a fórmula corrigida. As
          referências abaixo descrevem o método e o catálogo anterior.
        </>
      ),
    },
    cps: {
      title: "Diagrama de Fase de Ciclones",
      lead: (
        <>
          Diagnósticos da estrutura térmica pelo método de Hart (2003): a assimetria da espessura{" "}
          <em>B</em> e os ventos térmicos inferior e superior,{" "}
          <em>
            V<sub>T</sub>
            <sup>L</sup>
          </em>{" "}
          e{" "}
          <em>
            V<sub>T</sub>
            <sup>U</sup>
          </em>
          . Eles são dados em dois níveis mantidos separados de propósito: um{" "}
          <strong>estado em cada horário</strong> e uma{" "}
          <strong>categoria para o ciclone como um todo</strong>. Os parâmetros são de 3 em 3 h e são
          ligados à trajetória horária pelo horário exato.
        </>
      ),
    },
    wind: {
      title: "Diagnósticos de vento",
      lead: (
        <>
          Extremos de vento por quadrante a <strong>10&nbsp;m</strong> e a <strong>100&nbsp;m</strong>
          . São dois conjuntos de dados do mesmo autor, feitos com o mesmo método: para cada ciclone,
          um domínio de 20°×20° é centrado no núcleo e, dentro de uma máscara circular de 9,5° de raio,
          depois de uma suavização gaussiana (σ&nbsp;=&nbsp;0,25), são extraídos o máximo absoluto e o
          percentil 99 em cada um dos quatro quadrantes, a cada hora do ciclo de vida. As duas
          estatísticas aparecem no painel da trajetória; só o máximo é usado para comparar ciclones
          inteiros.
        </>
      ),
    },
    phases: {
      title: "Fases do ciclo de vida, satélite e reanálise de base",
      lead: (
        <>
          As fases do ciclo de vida são atribuídas de forma objetiva, a partir da evolução da
          vorticidade de cada trajetória. Todos os conjuntos acima derivam, no fundo, da mesma
          reanálise. Os campos do ERA5 mostrados em torno de um ciclone aberto (pressão, altura de
          500&nbsp;hPa e vento à superfície, em 500 e em 250&nbsp;hPa) vêm da cópia pública ARCO-ERA5 em
          0,7°, de 6 em 6&nbsp;h (0,25° nos casos notáveis). As imagens de satélite vêm dos arquivos GOES-16 (2018–2020) e
          GridSat-B1 (1980–2017) da NOAA.
        </>
      ),
    },
    notable: {
      title: "Casos notáveis",
      lead: (
        <>
          A galeria mostra ciclones com nome, com as posições, os ventos, as pressões e as classes
          publicados pela Marinha do Brasil, por McTaggart-Cowan et al. (2006) para o Catarina e pelo
          IBTrACS para o Anita. Esses valores não são alterados nem interpolados. É um conjunto à parte:
          nenhum caso está ligado a um ciclone do catálogo. O diagrama de fase (CPS) de cada caso é calculado
          por nós, com o ERA5, e aparece separado da classe publicada.
        </>
      ),
    },
  },
  entries: {
    catalogue: "Catálogo",
    tracking_method: "Dados e método de rastreamento",
    natural_earth: "Máscaras de terra e continente",
    genesis_regions: "Regiões de gênese",
    tracks_lec: "Catálogo anterior",
    lec_method: "Método e climatologia",
    cyclone_phase_space: "Dados da classificação",
    wind10: "10 m",
    wind100: "100 m",
    lifecycle_phases: "Fases do ciclo de vida",
    explosive_deepening: "Ciclones explosivos",
    goes16_abi: "Satélite 2018–2020",
    gridsat_b1: "Satélite 1980–2017",
    era5: "Reanálise",
    era5_fields: "Campos do ERA5 no mapa",
    era5_ocean: "Vento em 0,25°, ondas e temperatura do mar (ERA5)",
    sedimentary_basins: "Bacias sedimentares",
    notable_navy: "17 casos, do Arani ao Biguá",
    notable_catarina: "Catarina",
    notable_ibtracs: "Anita",
    cps_notable: "Diagrama de fase (CPS) dos casos",
  },

  catalogue: {
    title: "Catálogo e cobertura",
    intro: (link) => (
      <>
        As trajetórias são do banco do ERA5 de Gramcianinov et al. Dele, o{" "}
        {link("código de seleção do monitor")} separa todo ciclone que tem <strong>gênese sobre o continente sul-americano</strong>{" "}
        ou pelo menos uma posição <strong>sobre o Atlântico Sul</strong>: o oceano do Equador a 60°S,
        entre a costa da América do Sul e 20°L, fechado no meridiano do Cabo Horn (67,27°O). Os
        contornos de terra e continente são polígonos Natural Earth 1:50m.
      </>
    ),
    build: (v) => (
      <>
        Esta versão tem <strong>{v.total}</strong> ciclones com gênese de {v.first} a {v.last}: {v.ocean}{" "}
        cruzam o Atlântico Sul e {v.continent} têm gênese sobre a América do Sul ({v.both} atendem aos
        dois critérios). Destes, {v.linked} são os mesmos ciclones do catálogo anterior (trajetória
        idêntica, conferida ponto a ponto) e mantêm os dados de vento e de diagrama de fase daquele
        catálogo. As linhas no mapa são desenhadas de {v.step} em {v.step} horas; o painel da trajetória
        usa todas as posições horárias.
      </>
    ),
    columns: ["Camada", "Ciclones", "Passo original", "Nesta versão"],
    hourly: "1 h",
    threeHourly: "3 h",
    rows: {
      track: ["Posição e vorticidade relativa central", "como no catálogo"],
      phases: ["Fases do ciclo de vida", "CycloPhaser (params-track), todos os ciclones"],
      satellite: [
        "Imagens de satélite",
        "GOES-16 2018–2020 e GridSat-B1 1980–2017 (IV, vapor d'água)",
      ],
      lec: ["Energética (LEC)", "sendo recalculada"],
      cps: ["Diagrama de Fase de Ciclones", "só o catálogo anterior (trajetórias idênticas)"],
      wind10: ["Vento a 10 m (quadrantes)", "só o catálogo anterior (trajetórias idênticas)"],
      wind100: ["Vento a 100 m (quadrantes)", "só o catálogo anterior (trajetórias idênticas)"],
    },
    satelliteStep: "12 h (00 e 12 UTC)",
    notShown: "não mostrada",
  },

  methodTitle: "Metodologia científica",
  methodIntro: "Clique em um tema para abrir.",
  methods: [
    {
      title: "Rastreamento dos ciclones",
      content: (
        <>
          <p className="mb-3">
            Os ciclones extratropicais são identificados e rastreados com o algoritmo TRACK (Hodges,
            1999), aplicado aos campos de vorticidade relativa em 850 hPa. O algoritmo detecta máximos
            locais (no Hemisfério Sul, os sistemas ciclônicos correspondem a anomalias positivas de
            vorticidade depois da inversão de sinal) e os liga ao longo do tempo, formando trajetórias
            coerentes.
          </p>
          <p>
            A interface chama essa grandeza de <strong>vorticidade relativa central</strong>:
            vorticidade relativa em 850&nbsp;hPa, filtrada espectralmente em T42, o truncamento em que o
            rastreamento é feito e a origem do nome interno da coluna,{" "}
            <code className="bg-gray-100 px-1 py-0.5 rounded text-xs">vor42</code>. Ela é guardada em
            módulo, então os valores são positivos (×10⁻⁵&nbsp;s⁻¹) para ciclones do Hemisfério Sul; a
            convenção de sinal não é alterada em nenhum ponto da interface.
          </p>
        </>
      ),
    },
    {
      title: "Regiões de gênese",
      content: (
        <>
          <p className="mb-3">
            As regiões de gênese seguem as áreas preferenciais de ciclogênese de Gramcianinov et al.
            (2019). Um ciclone recebe o nome da caixa que contém o primeiro ponto da sua trajetória
            (limites incluídos); as caixas são as mesmas usadas no catálogo anterior. O site mostra três
            delas:
          </p>
          <ul className="list-disc list-inside space-y-1">
            <li>
              <strong>Sudeste do Brasil (SE-BR):</strong> 52°O–37°O, 38°S–23°S
            </li>
            <li>
              <strong>Foz do Rio da Prata (LA-PLATA):</strong> 69°O–52°O, 38°S–23°S
            </li>
            <li>
              <strong>Sudeste da Argentina (ARG):</strong> 70°O–50°O, 55°S–39°S
            </li>
          </ul>
          <p className="mt-3">
            O filtro de região também oferece os dois critérios de seleção do catálogo:{" "}
            <strong>Atlântico Sul (oceano)</strong>, quando a trajetória cruza o Atlântico Sul, e{" "}
            <strong>América do Sul (continente)</strong>, quando a gênese é sobre o continente. Um
            ciclone pode atender a várias opções; o filtro mostra os que atendem a qualquer uma das
            escolhidas.
          </p>
        </>
      ),
    },
    {
      title: "Fases do ciclo de vida",
      content: (
        <>
          <p className="mb-3">
            As fases do ciclo de vida são determinadas com o algoritmo CycloPhaser (de Souza et al., JOSS
            2025; de Souza et al., Int. J. Climatol. 2024), que identifica de forma objetiva as
            transições entre fases a partir da evolução da intensidade no tempo:
          </p>
          <ul className="list-disc list-inside space-y-1">
            <li>
              <strong>Incipiente:</strong> desenvolvimento inicial, antes de o sistema atingir intensidade
              significativa
            </li>
            <li>
              <strong>Intensificação:</strong> aprofundamento rápido, com vorticidade crescente
            </li>
            <li>
              <strong>Maturidade:</strong> janela de intensidade máxima (vorticidade próxima do máximo)
            </li>
            <li>
              <strong>Decaimento:</strong> enfraquecimento depois da maturidade
            </li>
          </ul>
          <p className="mt-3 text-gray-500 text-sm">
            O CycloPhaser é aplicado a todos os ciclones do catálogo, sobre a vorticidade horária em 850
            hPa (T42) de cada trajetória, com a calibração do pacote para trajetórias do TRACK
            (Gramcianinov) (&ldquo;params-track&rdquo;). Sistemas que se intensificam sem fase madura, ou
            que voltam a enfraquecer depois do decaimento, podem mostrar uma fase{" "}
            <strong>residual</strong>. Os rótulos não são editados à mão.
          </p>
        </>
      ),
    },
    {
      title: "Ciclones explosivos",
      content: (
        <>
          <p className="mb-3">
            Um ciclone explosivo é aquele cuja pressão central cai muito depressa. O limite clássico é
            de 24 hPa em 24 horas a 60° de latitude (Sanders &amp; Gyakum, 1980), menor em direção ao
            Equador. O site usa a versão <strong>relativa</strong> de Lim &amp; Simmonds (2002): antes,
            desconta-se a pressão climatológica de cada lugar e época do ano. Assim, um ciclone não conta
            como explosivo só por ir para latitudes mais altas, onde a pressão normal já é mais baixa.
          </p>
          <p className="mb-3">
            Cada período de 24 horas que começa às 00, 06, 12 ou 18 UTC é testado, e o de queda mais
            rápida dá a taxa mostrada no painel da trajetória: 1 é o limite. A pressão
            vem do ERA5, pelo banco de trajetórias, e não é suavizada. Só contam os períodos em que ela foi medida
            do mesmo jeito no início e no fim. Ciclones sem um período completo ficam sem avaliação.
          </p>
          <p className="text-gray-500 text-sm">
            &ldquo;Explosivo&rdquo; é um modo de crescer, não um tipo: nada diz sobre a estrutura térmica
            (CPS). A classe de um ciclone perto do limite depende de escolhas como a fonte da pressão e os
            horários testados, por isso leia a taxa, e não só o sim ou não. As contagens não são
            diretamente comparáveis com as de estudos que usam o critério clássico ou outras
            trajetórias.
          </p>
        </>
      ),
    },
    {
      title: "Ciclo de Energia de Lorenz (LEC)",
      content: (
        <>
          <p className="mb-3 bg-amber-50 border border-amber-200 rounded p-2 text-amber-900">
            Não mostrado no momento: a energética está sendo recalculada com uma fórmula corrigida. Esta
            descrição fica como referência.
          </p>
          <p className="mb-3">
            Os diagnósticos do Ciclo de Energia de Lorenz quantificam a energética de cada ciclone com uma
            abordagem semilagrangiana: a atmosfera é separada em um domínio centrado no ciclone, que se
            move com o sistema, e os termos do balanço de energia são calculados para as componentes zonal
            (Az, Kz) e de vórtice (Ae, Ke).
          </p>
          <p className="mb-3">
            A climatologia do LEC para ciclones do Atlântico Sul está documentada em De Souza et al. (2025,
            Climate Dynamics), com uma análise dos padrões energéticos por região de gênese e por fase do
            ciclo de vida.
          </p>
          <div className="mt-3 bg-gray-50 border border-gray-200 rounded p-3 text-sm">
            <p className="font-medium mb-2">Termos do LEC (convenções de sinal do LorenzCycleToolkit):</p>
            <ul className="space-y-1">
              <li>
                <strong>Reservatórios:</strong> Az (APE zonal), Ae (APE de vórtice), Kz (KE zonal), Ke (KE de
                vórtice), em J m⁻². APE é energia potencial disponível; KE é energia cinética.
              </li>
              <li>
                <strong>Conversões:</strong> Ca (Az→Ae), Ce (Ae→Ke), Cz (Az→Kz); positivo = sentido direto
              </li>
              <li>
                <strong>Ck:</strong> positivo = Ke→Kz (<em>dissipação</em> barotrópica);{" "}
                <strong>negativo = Kz→Ke</strong> (<em>desenvolvimento</em> barotrópico, caminho de crescimento
                do ciclone). A convenção é a do LorenzCycleToolkit (de Souza et al., JOSS 2024): quanto mais
                negativo o Ck, mais forte a conversão barotrópica que alimenta o ciclone.
              </li>
              <li>
                <strong>Fronteiras:</strong> BAz, BAe, BKz, BKe: importação líquida pela fronteira do domínio
                móvel (W m⁻²). Positivo = importação líquida.
              </li>
              <li>
                <strong>Geração:</strong> Gz (geração de APE zonal pelo aquecimento meridional), Ge (geração de
                APE de vórtice), em W m⁻²
              </li>
            </ul>
          </div>
          <p className="mt-3 text-gray-500 text-sm">
            O método segue Lorenz (1955), aplicado a ciclones extratropicais na formulação semilagrangiana. O
            caminho clássico de intensificação é Gz→Az →(Ca)→ Ae →(Ce)→ Ke, ou seja, a conversão baroclínica de
            energia potencial disponível em energia cinética de vórtice. Isso aparece como Ca e Ce positivos
            durante a intensificação.
          </p>
        </>
      ),
    },
    {
      title: "Diagrama de Fase de Ciclones (estrutura térmica)",
      content: (
        <>
          <p className="mb-3">
            Cada ciclone também é posicionado no <strong>Diagrama de Fase de Ciclones</strong> de Hart (2003), que
            descreve um sistema por três números, e não por um nome:
          </p>
          <ul className="list-disc list-inside space-y-1 mb-3">
            <li>
              <strong>B</strong>: assimetria da espessura 900–600 hPa em relação ao deslocamento do sistema (m).
              Muito positivo = frontal.
            </li>
            <li>
              <strong>
                V<sub>T</sub>
                <sup>L</sup>
              </strong>
              : vento térmico da baixa troposfera (900–600 hPa). Positivo = núcleo quente.
            </li>
            <li>
              <strong>
                V<sub>T</sub>
                <sup>U</sup>
              </strong>
              : vento térmico da alta troposfera (600–300 hPa). Positivo = núcleo quente.
            </li>
          </ul>
          <div className="bg-gray-50 border border-gray-200 rounded p-3 text-sm mb-3">
            <p className="font-medium mb-2">
              Limiares de de Souza et al. (2026), com extratropical/tropical de Wood et al. (2023) e
              subtropical de Gozzo et al. (2014):
            </p>
            <ul className="space-y-1 font-mono text-xs">
              <li>extratropical &nbsp; B &gt; 10, VTL &lt; 0, VTU &lt; 0</li>
              <li>subtropical &nbsp;&nbsp;&nbsp; −25 &lt; B &lt; 25, VTL &gt; −50, VTU &lt; −10</li>
              <li>tropical &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; B &lt; 10, VTL &gt; 0, VTU &gt; 0</li>
            </ul>
            <p className="mt-2 text-gray-600">
              Um horário que atende a mais de uma especificação é resolvido pela precedência tropical &gt;
              subtropical &gt; extratropical.
            </p>
          </div>
          <p className="mb-3">
            Uma classe só vira um <em>estado</em> do ciclone quando se mantém por{" "}
            <strong>≥ 36 horas consecutivas</strong> (Guishard et al. 2009; Gozzo et al. 2014). Os períodos
            persistentes passam então por critérios de proteção, porque o diagrama de fase sozinho não separa um
            núcleo quente diabático genuíno de uma <strong>seclusão quente</strong> de Shapiro–Keyser. Um período
            híbrido só é aceito se a <em>ciclogênese</em> ocorreu entre 20°S e 40°S (critério 1 de Gozzo, uma
            condição sobre a gênese, não sobre onde o período acontece), se pelo menos metade do período foi sobre
            o oceano e se ele começou no máximo 12 h depois do pico de intensidade do próprio ciclone. Esta última
            condição é a física: um núcleo quente construído diabaticamente volta a energizar o sistema, então o
            pico de intensidade vem depois da estrutura; já uma seclusão quente é o estágio final de um ciclo de
            vida baroclínico, e o pico já passou. De 804 períodos híbridos persistentes, 271 foram aceitos e os
            demais rejeitados, a maioria por gênese fora da faixa e o restante por seclusão quente. Contando
            ciclones em vez de períodos, <strong>147</strong> tiveram pelo menos um período rejeitado como seclusão
            quente; a interface oferece um filtro próprio para eles.
          </p>
          <div className="bg-amber-50 border border-amber-200 rounded p-3 text-sm mb-3">
            <p className="font-medium mb-1">Identificar não é o mesmo que descrever</p>
            <p className="text-gray-700">
              As classes terminadas em <code className="bg-white px-1 rounded text-xs">_like</code> (
              <code className="bg-white px-1 rounded text-xs">SC_like</code>,{" "}
              <code className="bg-white px-1 rounded text-xs">TC_like</code>,{" "}
              <code className="bg-white px-1 rounded text-xs">EC_like</code>) <strong>não</strong> afirmam que o
              ciclone é daquele tipo. Elas registram uma estrutura que apareceu, mas não se manteve por 36 h, e
              nenhum dos critérios acima foi aplicado a elas: 68% dos ciclones{" "}
              <code className="bg-white px-1 rounded text-xs">SC_like</code> se formaram fora da faixa de 20–40°S, e
              os dois sistemas <code className="bg-white px-1 rounded text-xs">TC_like</code> se formaram a 44°S e a
              52°S. Por isso eles são filtrados em <strong>Não sustentado (&lt;36 h)</strong>, nunca em Subtropical
              ou Tropical.
            </p>
            <p className="text-gray-700 mt-2">
              A mesma distinção vale para cada horário. O diagrama de Hart colore cada ponto pelo rótulo{" "}
              <em>bruto</em> dos limiares, que é o correto para desenhar; o tipo do ciclone vem da classificação
              protegida, que é a correta para contar.
            </p>
          </div>
          <p className="text-gray-500 text-sm">
            Duas ressalvas importantes: a contagem de subtropicais varia por um fator de 6 a 8 entre os conjuntos
            de limiares testados, então qualquer número de subtropicais deve ser citado junto com o conjunto de
            limiares usado; e os dois ciclones classificados como{" "}
            <code className="bg-gray-100 px-1 rounded text-xs">TC</code> são{" "}
            <strong>candidatos não verificados</strong>, não identificações.
          </p>
        </>
      ),
    },
    {
      title: "Diagnósticos de vento (10 m e 100 m)",
      content: (
        <>
          <p className="mb-3">
            Para cada ciclone e cada hora do seu ciclo de vida, um domínio de 20°×20° é centrado no núcleo. Dentro
            de uma máscara circular de 9,5° de raio, depois de uma suavização gaussiana com σ&nbsp;=&nbsp;0,25, duas
            estatísticas são extraídas <strong>separadamente em cada um dos quatro quadrantes</strong>: a velocidade
            máxima absoluta do vento e o percentil 99. O mesmo procedimento é aplicado nas duas alturas, então elas
            são diretamente comparáveis.
          </p>
          <p className="mb-3">
            <strong>O máximo e o percentil 99 respondem a perguntas diferentes.</strong> O máximo é o ponto de grade
            mais forte e, por isso, é sensível a artefatos isolados da grade da reanálise; o percentil 99 é mais
            robusto e descreve melhor a força geral do campo de vento. Os dois são mostrados por quadrante no painel
            da trajetória, e o botão MAX / P99 troca entre eles.
          </p>
          <div className="bg-blue-50 border border-blue-200 rounded p-3 mb-3">
            <p className="text-blue-900 font-medium mb-1">
              Para comparar ciclones inteiros, usa-se só o máximo
            </p>
            <p className="text-blue-800 leading-relaxed">
              Quando o vento é a variável mostrada, a intensidade de um ciclone é o maior dos quatro máximos por
              quadrante, considerando todos os seus horários. É o mesmo princípio da intensidade por vorticidade, o
              valor de pico ao longo da trajetória, então as três variáveis comparam os ciclones da mesma forma. O
              percentil 99 nunca é usado para isso: ele descreve um campo de vento em um instante, não a força que o
              sistema atingiu.
            </p>
          </div>
          <p className="mb-3">
            <strong>As distâncias são graus euclidianos.</strong> A distância entre o extremo de um quadrante e o
            centro do ciclone é a hipotenusa simples das diferenças de longitude e latitude, não uma distância de
            círculo máximo. Ela é mostrada como foi publicada.
          </p>
          <p>
            <strong>Os nomes dos quadrantes são corrigidos na tela.</strong> Os arquivos de origem nomeiam os
            quadrantes com norte e sul invertidos em relação à convenção geográfica. Os dados guardados mantêm os
            nomes originais, como cópia fiel do arquivo; a correção é aplicada só onde um nome é mostrado, então o
            nome na tela sempre corresponde à posição do marcador no mapa.
          </p>
        </>
      ),
    },
    {
      title: "Interpolação dos diagnósticos de 3 em 3 h",
      content: (
        <>
          <p className="mb-3">
            Tanto a energética do LEC quanto os parâmetros do diagrama de fase são calculados de{" "}
            <strong>3 em 3 horas</strong>, enquanto as trajetórias são horárias. Os dois são interpolados linearmente
            para 1 h dentro de cada trajetória, nunca entre trajetórias diferentes e nunca além do primeiro ou do
            último valor calculado. Cada um leva uma marca de origem,{" "}
            <code className="bg-gray-100 px-1 rounded text-xs">lec_original</code> e{" "}
            <code className="bg-gray-100 px-1 rounded text-xs">cps_original</code>, então um valor calculado sempre se
            distingue de um interpolado, na interface e nos arquivos.
          </p>
          <p className="mb-3">
            Os parâmetros do diagrama de fase pedem mais cuidado porque alimentam uma classificação por limiares. Os
            rótulos de estrutura nos horários <strong>originais</strong> são mantidos exatamente como vieram do
            classificador de origem; só os horários interpolados são rotulados aqui, aplicando os limiares acima aos
            parâmetros interpolados. Refazer os rótulos nos horários originais reproduz o classificador de origem em{" "}
            <strong>100% das 188.573 linhas</strong>, que é a verificação de que os dois são consistentes.
          </p>
          <p className="text-gray-500 text-sm">
            Tudo que depende de persistência, inclusive o critério de ≥ 36 h da classificação de cada ciclone, é
            calculado só com os valores originais de 3 em 3 h. Pontos interpolados aumentam artificialmente a duração
            dos períodos e nunca devem entrar nesse teste.
          </p>
        </>
      ),
    },
  ],

  limitsTitle: "Limitações conhecidas",
  limits: [
    <>
      <strong>Catálogo em reconstrução.</strong> A energética fica oculta até ser recalculada. As fases do ciclo de vida
      cobrem todos os ciclones; vento e diagrama de fase existem só para os ciclones do catálogo anterior cuja trajetória é
      idêntica no novo.
    </>,
    <>
      A detecção das trajetórias depende dos limiares de sensibilidade do algoritmo de rastreamento; sistemas muito fracos
      ou de vida curta podem ficar de fora.
    </>,
    <>
      Os dados de reanálise (ERA5/CFSR) herdam limitações dos sistemas de assimilação, principalmente em regiões oceânicas
      com poucos dados.
    </>,
    <>
      <strong>Interpolação do CPS:</strong> os parâmetros do diagrama de fase são interpolados para 1 h como a energética, mas
      alimentam uma classificação por limiares. Os rótulos em horários interpolados são derivados, não calculados. Use a
      marca <code className="bg-gray-100 px-1 rounded text-xs">cps_original</code> para ficar só com os valores calculados e
      nunca faça estatísticas de persistência com a série interpolada.
    </>,
    <>
      <strong>Os dados do CPS não estão publicados.</strong> Eles ainda não têm DOI e são copiados à mão para o repositório,
      então essa parte do processamento não pode ser reproduzida a partir de um download público. O identificador entra no
      lugar do aviso quando o registro no Zenodo for criado.
    </>,
    <>
      <strong>As contagens de subtropicais dependem dos limiares</strong>, por um fator de 6 a 8 entre os conjuntos testados.
      Os dois ciclones <code className="bg-gray-100 px-1 rounded text-xs">TC</code> são candidatos não verificados. O raio de
      500 km do diagrama de fase pode não representar bem sistemas pequenos e rasos da região SE-BR.
    </>,
  ],

  referencesTitle: "Referências",
  refDatasets: "Conjuntos de dados",
  refMethods: "Métodos e base teórica",
  refColours: "Escalas de cores",
  refNotes: [
    <>
      O conjunto de limiares subtropical/tropical atribuído aqui a Wood et al. (2023) e a de Souza et al. (2026) segue o
      protocolo documentado no projeto <code className="bg-gray-100 px-1 rounded">paper_energy_patterns</code>. Os dados
      bibliográficos completos dessas duas entradas aguardam o depósito dos dados do CPS.
    </>,
    <>
      As escalas de cores do mapa são em faixas. A vorticidade relativa central usa a <em>lapaz</em> de Crameri, invertida
      (claro = fraco, azul-escuro = forte; licença MIT); só o sentido das cores é invertido, os valores guardados mantêm
      unidade e sinal. O vento usa a paleta das figuras do relatório de ciclones do IAG-USP para velocidade do vento e número
      de ocorrências.
    </>,
  ],
  footer: "Monitor de Ciclones do Atlântico Sul — IAG-USP / Cooperação Petrobras–CENPES",
  code: "Código-fonte e processamento dos dados:",
};
