/**
 * "What am I seeing?": simple explanations beside each chart and map layer (front CM-12),
 * for readers with no training in meteorology. Two or three short paragraphs each: what it
 * is, how to read it, what it does not say. Content reviewed by Danilo before publication.
 */
export const explain = {
  title: "What am I seeing?",
  topics: {
    mapVorticity: [
      "Each line is the path of one cyclone. The colour shows how strongly the air was spinning around its centre at the strongest moment: the darker the blue, the more intense the cyclone.",
      "This measure is called relative vorticity, at about 1.5 km above the sea. It is not the wind speed.",
      "Click a line to open the cyclone.",
    ],
    mapWind: [
      "Each line is the path of one cyclone. The colour shows the strongest wind found around it during its life.",
      "The strongest wind is usually far from the centre, sometimes hundreds of kilometres away, so the line does not mark where the wind blew.",
      "Click a line to open the cyclone.",
    ],
    peak: [
      "The strongest moment of this cyclone, in two measures: how fast the air spins near the centre (vorticity) and the strongest wind at 10 m above the surface.",
      "“Top 5%” means that it was stronger than 95 in every 100 cyclones of the catalogue in that measure.",
    ],
    phases: [
      "A cyclone is born, gains strength, reaches its peak and weakens. The colours split its life into these stages.",
      "The split is made by a computer method that follows how the spin of the air changes in time. Some cyclones skip a stage or go through one twice.",
    ],
    vorticity: [
      "The curve shows how strongly the air was spinning around the centre, hour by hour. When it rises, the cyclone is gaining strength; when it falls, it is weakening.",
      "The background colours are the stages of life. Click the curve to see the cyclone at that hour on the map.",
    ],
    ir: [
      "The satellite measures the heat that leaves the top of the clouds, so it works by day and by night. The colder the top, the higher the cloud.",
      "Very cold tops are tall storm clouds. In black and white (the default) the whiter the cloud, the colder its top; point at the image or use the scale of this box to read the temperature. Low clouds and fog are almost as warm as the sea and hardly show.",
      "In the Southern Hemisphere the cloud bands turn clockwise around the centre.",
    ],
    wv: [
      "The satellite sees the water vapour in the middle and upper part of the atmosphere, about 5 to 10 km up, even where there are no clouds. Colder values mean moist air or high clouds; warmer values mean dry air.",
      "A dry strip curling into the cyclone is common in intense extratropical cyclones: it is dry air coming down from above.",
      "It does not show the humidity near the surface.",
    ],
    tc: [
      "It is close to what our eyes would see from space: white clouds, blue sea, green and brown land.",
      "It needs sunlight, so it exists only at 12 UTC, 9 in the morning in Brasília.",
    ],
    surface: [
      "The lines join places with the same air pressure at sea level. The cyclone is where the pressure is lowest, inside the closed lines. The closer the lines are to each other, the stronger the wind tends to be.",
      "The colours show the wind speed at 10 m and the arrows show where it blows to. In the Southern Hemisphere the wind turns clockwise around the cyclone.",
      "These fields come from a reanalysis (ERA5): a weather model corrected with observations. It smooths the strongest gusts.",
    ],
    z500: [
      "This is the atmosphere about 5.5 km up. The lines show the height at which the pressure is 500 hPa: lower heights mean colder air below.",
      "Where the lines bend towards the Equator there is a trough. An extratropical cyclone usually grows when a trough is to the west of it.",
      "When the cyclone at the surface and the low up here are one above the other, it has usually stopped growing.",
    ],
    jet250: [
      "This is the wind about 10 km up, near the height at which airliners fly. The strongest strips are the jet streams.",
      "The jet marks the boundary between cold and warm air. Some positions near the jet help the air to rise, and this can strengthen the cyclone below.",
    ],
    windField: [
      "The colours show the wind speed at 10 m above the surface at each place, and the arrows show where it blows to.",
      "The values come from a reanalysis (ERA5): they are means, without gusts, and are usually below the real peak, above all in small cyclones.",
    ],
    windx: [
      "What counts as extreme wind depends on the definition, and here you choose it. “Rare at the place” compares each point with itself: a wind of 13 m/s is rare off São Paulo and common in the ocean further south. p95 is the value exceeded only 5% of the time there. The comparison can be with the whole year or only with the same month.",
      "“Fixed limits” use the same value everywhere, like those of the Brazilian Navy warnings.",
      "“Hours of the passage” adds up the time each place spent beyond the value chosen in “Count”, so it changes with the definition. The values are means from a reanalysis (ERA5), without gusts, and are usually below the real peak.",
    ],
    waves: [
      "Significant height is the mean of the highest third of the waves. Single waves can be close to twice as high.",
      "The peak period is the time between two crests of the waves with most energy. Long periods mean waves that travelled from far away.",
      "The wind of a cyclone makes waves that travel for days. So the sea can be high far from the centre, or after the cyclone has gone.",
    ],
    wavesx: [
      "What counts as extreme waves depends on the definition, and here you choose it. “Rare at the place” compares each point with itself: p95 is the height exceeded only 5% of the time there, in the whole year or in the same month. “Fixed limits” use the same height everywhere, like those of the Brazilian Navy warnings.",
      "Waves travel for days. To know which ones are of this cyclone, each high wave is followed back, by its direction and period, for up to 72 hours, and stops where it meets land. It is an approximation.",
      "“Highest value” and “Hours of the passage” only count the waves beyond the value chosen in “Count”, so they change with the definition.",
    ],
    period: [
      "The period is the time between two crests going by. Here you see the peak period: that of the waves with most energy at the place.",
      "The longer the period, the faster a wave travels in the open sea. Long periods usually mean waves made far away; short ones, waves made by the local wind.",
      "The colour can change suddenly from one place to the next. This happens where waves of different origins mix and another one comes to have most energy.",
    ],
    energy: [
      "This is the energy that the waves carry, per second, through each metre of crest. It grows with the square of the height: with the same period, waves twice as high carry four times more energy.",
      "It is calculated from the significant height (Hs) and the energy period (Te) of ERA5: P = ρ g² Hs² Te / 64π, with ρ = 1025 kg/m³. The energy period is a mean of the whole sea and is usually shorter than the peak period.",
      "The formula holds only in deep water. The stripes mark where the depth is less than half the wavelength. Besides, the data have one point every 0.5° (about 55 km) and do not see the details of the coast.",
    ],
    sst: [
      "This is the temperature of the water at the surface, one value per day. Off Argentina and southern Brazil a cold and a warm current meet, and the temperature changes a lot in a few kilometres.",
      "“Departure from normal” compares the day with the mean of the same time of year: red is warmer than normal, blue is colder. The mean is from 1991 to 2020 and the warming of the ocean was not removed, so early years tend to look colder.",
      "The map shows that two things happened together, not that one caused the other. The detail of these data changed over the years, so small patches from different decades should not be compared. Beside the Antarctic Peninsula some values are too cold for sea water: they come like this from the source.",
    ],
    wind: [
      "For each hour, this is the strongest wind at 10 m above the surface within about 670 km (6°) of the centre. It is the value of one place, not of the whole area.",
      "It may belong to a neighbouring system, if one is that close.",
      "The values come from a reanalysis (ERA5), without gusts, and tend to be lower than the real peaks. When the centre is just east of Greenwich (0°), far from Brazil, the value can be even lower: the track database leaves out the wind on the other side of the meridian.",
    ],
    cps: [
      "The two charts show what kind of cyclone it is, by its temperature. The horizontal axis tells if the core is warm (right) or cold (left) in the lower atmosphere.",
      "Extratropical cyclones have a cold core and live on the contrast between cold and warm air. Tropical ones have a warm core and live on the heat of the ocean. Subtropical ones are in between.",
      "Each point is one moment. Entering a coloured area for a few hours does not change the type: it only counts when it lasts 36 hours or more.",
    ],
    lec: [
      "A cyclone turns stored energy into wind. The charts follow this energy: “potential” energy comes from the contrast between cold and warm air; “kinetic” energy is the energy of the wind.",
      "When the conversions called Ca and Ce are high, the cyclone is feeding on the contrast between cold and warm air, the usual way for extratropical cyclones.",
    ],
    explosive: [
      "Sometimes the pressure at the centre of a cyclone plunges within a single day. These are the explosive cyclones, also called “bomb cyclones”. When the pressure falls fast, the wind usually strengthens fast too.",
      "The threshold depends on the latitude: a fall of 24 hPa in 24 hours at 60°, about 14 hPa at 30°. The normal difference in pressure between the places the cyclone crossed is taken out first, because the pressure is already lower near Antarctica.",
      "“Explosive” tells how fast the cyclone grew, not what type it is. The pressure comes from a reanalysis (ERA5).",
    ],
    cases: [
      "“Tropical”, “subtropical” and “extratropical” tell where the cyclone gets its energy from: the heat of the ocean, a mixture, or the contrast between cold and warm air.",
      "“Depression” and “storm” tell the strength: it is called a storm when the wind reaches about 63 km/h (34 kt), and a hurricane at about 119 km/h (64 kt), if it is tropical.",
    ],
  },
};
