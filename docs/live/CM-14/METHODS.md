# CM-14 — Method note for the future "Methods" page (IDEAS I-34)

Draft text in Portuguese and English about wind, waves and sea temperature, to be edited when
the page is made (CM-13). Technical detail and references: the catalogue's
`docs/ocean-fields.md`; sources of the fixed limits: [TASKS.md](TASKS.md), F8.

## Português

**Fonte.** ERA5, uma reanálise: um modelo de tempo corrigido por observações do passado. Usamos o
vento médio a 10 m e a temperatura da superfície do mar em 0,25° (cerca de 28 km de norte a
sul), e as ondas em 0,5°, de 1979 a 2020. Vento e ondas de 6 em 6 horas; temperatura do mar uma
vez por dia.

**Por que o vento daqui difere do da camada "Superfície".** Aquela camada usa uma grade de 0,7°,
feita para ver o ciclone inteiro. Na grade mais fina, os máximos aparecem mais altos e mais bem
localizados.

**O que o vento não mostra.** São valores médios, sem rajadas. O ERA5 costuma ficar abaixo dos
picos reais, sobretudo em ciclones pequenos, e uma grade mais fina não resolve isso. Serve bem para
ensino e para comparar ciclones entre si; não substitui medições.

**"O que é raro".** Cada lugar é comparado com a própria história: os valores passados só em 10%,
5% e 1% dos horários de 1979 a 2020, no ano todo ou no mesmo mês. Raro não quer dizer perigoso:
em lugares calmos, um vento moderado já é raro.

**Limites fixos.** Vento de 14,4, 17,5, 20 e 25 m/s; ondas de 2,5, 3, 3,5 e 4 m. Vêm de avisos da
Marinha e de um estudo sobre passar óleo da plataforma para o navio; o de 25 m/s é uma referência do
projeto, sem norma. Cada um vale para um aviso ou uma operação, e ficar abaixo deles não quer
dizer que é seguro.

**Que vento é do ciclone.** O que sopra a até 1000 km do centro. Onde dois ciclones do catálogo
se cruzam, vale o mais próximo. A distância foi escolhida porque, numa
amostra de 1979 a 2020, o excesso de ventos
raros em volta dos ciclones quase desaparece perto dela.

**Que ondas são do ciclone (aproximação).** As ondas viajam por dias, então a distância não
basta. Cada onda rara é seguida de volta, pela direção e pelo período, por até 72 horas. Se
nesse caminho ela esteve a até 1000 km do centro do ciclone, conta como dele. O caminho termina
onde encontra terra (ilhas menores que 0,5° não são vistas). O cálculo usa a direção média e o período de pico de todo o mar daquele ponto e pode incluir ondas
de outro sistema. Um método melhor está previsto.

**Duração.** Contada em passos de 6 horas: picos curtos entre dois horários não aparecem.

**Temperatura do mar.** "Normal" é a média da mesma época do ano em 1991–2020.
O aquecimento do período não é descontado, então anos antigos tendem a parecer mais frios. O
detalhe destes dados mudou ao longo dos anos (1995, 2007/2008, 2013 e 2018/2019): manchas
pequenas de décadas diferentes não devem ser comparadas. O mapa mostra que mar e ciclone
coincidiram, não que um causou o outro. Junto à Península Antártica (55 pontos entre 62° e
69,75° S), alguns valores ficam abaixo do que a água do mar pode ter (até −3,45 °C na média). Já
vêm assim da fonte e não foram corrigidos.

## English

**Source.** ERA5, a reanalysis: a weather model corrected by past observations. We use the mean
10 m wind and the sea surface temperature at 0.25° (about 28 km from north to south), and the
waves at 0.5°, from 1979 to 2020. Wind and waves every 6 hours; sea temperature once a day.

**Why this wind differs from the "Surface" layer.** That layer uses a 0.7° grid, made to see the
whole cyclone. On the finer grid the maxima are higher and better placed.

**What the wind does not show.** The values are means, without gusts. ERA5 is usually below the
real peaks, above all in small cyclones, and a finer grid does not solve this. It is good for
teaching and for comparing cyclones with each other; it does not replace measurements.

**"What is rare".** Each place is compared with its own history: the values exceeded in only
10%, 5% and 1% of the times from 1979 to 2020, in the whole year or in the same month. Rare does
not mean dangerous: in calm places a moderate wind is already rare.

**Fixed limits.** Wind of 14.4, 17.5, 20 and 25 m/s; waves of 2.5, 3, 3.5 and 4 m. They come from
Brazilian Navy warnings and from a study on passing oil from platform to ship; 25 m/s is a reference of
this project, not from a norm. Each one is for a warning or an operation, and being below them does
not mean it is safe.

**Which wind is the cyclone's.** The wind within 1000 km of the centre. Where two cyclones of the
catalogue overlap, the nearest one counts. The distance was chosen because, in a
sample of 1979 to 2020, the excess
of rare wind around cyclones is almost gone near it.

**Which waves are the cyclone's (an approximation).** Waves travel for days, so distance is not
enough. Each rare wave is followed back, by its direction and period, for up to 72 hours. If on
that way it was within 1000 km of the centre of the cyclone, it counts as the cyclone's. The
way ends where it meets land (islands smaller than 0.5° are not seen). The calculation uses the mean direction and the peak period of the whole
sea at that point, and can include waves of another system. A better method is planned.

**Duration.** Counted in steps of 6 hours: short peaks between two times are missed.

**Sea temperature.** "Normal" is the mean of the same time of year in 1991–2020.
The warming of the period is not removed, so early years tend to look colder. The detail of these
data changed over the years (1995, 2007/2008, 2013 and 2018/2019): small patches from different
decades should not be compared. The map shows that sea and cyclone coincided, not that one caused
the other. Beside the Antarctic Peninsula (55 points between 62° and 69.75° S) some values are
below what sea water can have (down to −3.45 °C in the mean). They come like this from the source and
were not corrected.
