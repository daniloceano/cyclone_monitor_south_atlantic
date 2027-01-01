/**
 * Methods added to the About page by front CM-13: what the site is good for, the choices one by
 * one, and the methods of the map layers, the density maps and the statistics. The texts about
 * wind, waves and sea temperature come from docs/live/CM-14/METHODS.md.
 */
import type { ReactNode } from "react";

const CATALOGUE = "https://github.com/daniloceano/south-atlantic-cyclone-catalogue";
const P = ({ children }: { children: ReactNode }) => <p className="mb-3 last:mb-0">{children}</p>;

export const methods = {
  use: {
    title: "What this site is good for",
    content: (
      <>
        <P>
          Teaching, outreach and a first look at a cyclone or a region. For research, use the{" "}
          <a href={CATALOGUE} className="text-blue-600 hover:underline">full catalogue</a>, with its code and
          documentation, and check the values against measurements when the peak matters.
        </P>
        <P>
          <strong>The strongest winds can be underestimated here, for two different reasons.</strong>
        </P>
        <ol className="list-decimal list-outside ml-5 space-y-2">
          <li>
            <strong>The grid of some map fields.</strong> The Surface layer has one value every 0.7° (about
            78 km), made to see the whole cyclone, and this smooths the maxima. It is solved by finer data: the
            Wind layer and the strongest wind of each cyclone use 0.25° (about 28 km).
          </li>
          <li>
            <strong>ERA5 itself.</strong> It is a weather model with cells of about 31 km, corrected by
            observations. It gives the mean wind, without gusts, and weakens peaks, above all in small and
            intense cyclones. No finer grid solves this, and neither does the full catalogue, which comes from
            the same ERA5.
          </li>
        </ol>
      </>
    ) as ReactNode,
  },

  choices: {
    title: "The choices, one by one",
    intro: "Every number on the site depends on choices like these. With others, it would be different.",
    columns: ["Subject", "What we use", "Why, and what to keep in mind"],
    rows: [
      ["Which cyclones", "Genesis over South America, or at least one position over the South Atlantic", "The other cyclones of the region are not here, so maps outside the South Atlantic show fewer than there were"],
      ["Intensity", "Relative vorticity at 850 hPa, filtered to T42, and the strongest 10 m wind within 6°", "Vorticity measures the spin of the air near the centre; the wind can be far from it"],
      ["Time step of the tracks", "1 hour; 3 hours in the density maps; 6 hours in the lines of the map", "The 3-hourly file is small enough for a phone and changes the count within 500 km by 1 to 3%"],
      ["Year, month and season", "Those of the genesis. Summer: December to February", "December counts in the summer of its own calendar year. The panel of a place uses the month of the passage"],
      ["Life-cycle phases", "CycloPhaser, calibrated for these tracks, never edited by hand", "Phases can be missing or repeated"],
      ["Type of cyclone (CPS)", "Kept for 36 hours or more, with the thresholds in the card below", "The number of subtropical cyclones changes 6 to 8 times with other thresholds"],
      ["Explosive cyclones", "Relative criterion of Lim & Simmonds (2002), 24 h from 00, 06, 12 and 18 UTC", "Not comparable with counts by the classic criterion"],
      ["Density maps", "Cyclones per year with the centre within a distance of each point; each one counts once", "The number is easy to read and the area is the same at every latitude"],
      ["Distances to choose from", "100, 250, 500 and 1000 km (500 km at the start)", "Below 250 km the count is up to about 8% low, because of the 3-hourly step"],
      ["Few cyclones", "Warning below 30", "One cyclone more or less changes the result a lot"],
      ["Wind and waves in the statistics", "Highest value within 1000 km of the centre, every 6 hours; each point belongs to the nearest cyclone", "Articles use from 500 to 1500 km. The wind filter of the map uses that of the catalogue, within 6°"],
      ["Wind of the cyclone at a place", "Within 1000 km of the centre; where two cyclones overlap, the nearest", "In a sample of 1979 to 2020, the excess of rare wind is almost gone near this distance"],
      ["Waves of the cyclone", "Followed back for up to 72 hours, until 1000 km from the centre or until land", "An approximation: direction and period are of the whole sea"],
      ["El Niño and La Niña", "RONI index of NOAA at ±0.5 °C or beyond for five seasons in a row; weak below 1.0, moderate below 1.5, strong from 1.5. Strength of the month of genesis", "RONI removes the warming of the whole tropics. The strength is of the month, not of the peak of the event"],
      ["SAM", "Monthly index of NOAA; positive from +1, negative from −1", "As in Reboita et al. (2009). Months between are neither"],
      ["What is rare", "Values exceeded in 10%, 5% and 1% of the times from 1979 to 2020, at the same place", "Rare does not mean dangerous"],
      ["Normal sea temperature", "Mean of the same time of year in 1991–2020", "The warming of the ocean is not removed"],
    ] as [string, string, string][],
  },

  cards: [
    {
      title: "Density maps and passages at a place",
      content: (
        <>
          <P>
            For each point, every 1° from 75°S to 5°S and from 90°W to 40°E, the map counts how many cyclones had
            their centre within the chosen distance and divides by the number of years in the filter. A cyclone
            counts <strong>once at each point</strong>, even if it stays for days or comes back. Between two
            positions, the path is a straight line. Genesis, peak and lysis use a single position: the first, the one of highest vorticity and the last.
          </P>
          <P>
            All circles have the same area, so the values can be compared between latitudes. They cannot be
            compared between distances, nor directly with articles that count per square or per unit of area.
          </P>
          <P>
            The panel of a place uses exactly the same count. The intensity shown is the highest of the cyclone
            <strong> while it was within the distance</strong>, and the month is that of the first hour there. The
            place of a sedimentary basin is the centre of its largest part.
          </P>
          <P>
            <strong>What the maps do not say.</strong> They show how often cyclones pass, not risk or damage. The
            catalogue only has cyclones that cross the South Atlantic or are born over South America, so near the
            edges and outside the dashed line there were more than the map shows.
          </P>
        </>
      ),
    },
    {
      title: "Statistics of the cyclones",
      content: (
        <>
          <ul className="list-disc list-outside ml-5 space-y-1.5 mb-3">
            <li><strong>Duration:</strong> from the first to the last hour of the track.</li>
            <li><strong>Distance:</strong> length of the hourly track. With 6-hourly positions it would be about 3% shorter.</li>
            <li><strong>Speed:</strong> distance divided by duration.</li>
            <li><strong>Direction:</strong> mean displacement of the whole life, in eight directions; it is where the cyclone goes to.</li>
            <li><strong>Peak vorticity:</strong> the highest of all hours.</li>
            <li>
              <strong>Strongest wind and highest waves:</strong> the highest ERA5 value every 6 hours, within 1000 km of the
              centre. Each point counts only for the nearest cyclone. When this circle crosses the east or west edge of the
              data (40°E and 100°W), the hour has no value. Here the waves are not traced back as on the map: waves that came
              from afar may enter, and those that already left the circle do not count.
            </li>
            <li><strong>Sea temperature:</strong> that of the ERA5 point under the centre, on average, only with the centre over the sea.</li>
            <li><strong>Position of a cyclone:</strong> the share of the cyclones in the filters with a lower value.</li>
          </ul>
          <P>
            <strong>Phase and place.</strong> With a phase or a place chosen, time, distance, speed and intensity are only those
            of these hours, with positions every 3 hours joined by straight lines. Direction and order of the phases are still
            those of the whole life.
          </P>
          <P>
            <strong>Two groups.</strong> The bars show the percentage of the cyclones of each group. The same cyclone may be in
            both. The charts have no statistical test: a small difference may be chance.
          </P>
          <P>
            <strong>El Niño and SAM.</strong> Each cyclone takes the phase of the month in which it was born. A strong El Niño is
            mostly in summer, so each month of the calendar is averaged over its own months in the phase, and then the months are
            added: the seasons weigh the same in both groups. Articles on the region (Reboita et al. 2009 and 2015) find that these
            modes change little how many cyclones there are and more where they go. The Indian Ocean Dipole, the Pacific–South
            American pattern and the Madden–Julian Oscillation are not here: the evidence for the cyclones of this region is weaker
            or there is no simple monthly index.
          </P>
          <P>
            <strong>Difference between two maps.</strong> Strong colours mark differences above twice the scatter of a count in which
            each cyclone comes on its own, with at least ten cyclones. We moved the phases to other years, eight times: by chance,
            the strong colours covered from 1 to 6% of the South Atlantic almost always. Differences of this size mean little.
          </P>
          <P>
            <strong>Type (CPS).</strong> Only the cyclones of the previous catalogue have a type. With this filter, the number
            of cyclones per year is lower than the real one.
          </P>
          <P>
            <strong>No trend is shown.</strong> From 1979 to 2020 the satellites and other observations that feed
            ERA5 changed a lot. This alone can change how many cyclones are found, so a rise or fall in the chart
            of the years is not evidence of a change of climate.
          </P>
        </>
      ),
    },
    {
      download: true,
      title: "Downloads",
      content: (
        <P>
          The files are text tables (CSV), with the sources, how to cite them, the licence of each one and the link
          of the view in the first lines, which start with #. The table of one cyclone has every hour of the track.
          The list has one line per cyclone. Times are UTC and vorticity is given as a magnitude, in 10⁻⁵ s⁻¹.
        </P>
      ),
    },
    {
      title: "Wind, waves and sea temperature on the map",
      content: (
        <>
          <P>
            <strong>Data.</strong> ERA5, from 1979 to 2020: mean 10 m wind and sea surface temperature at 0.25°
            (about 28 km from north to south) and waves at 0.5°. Wind and waves every 6 hours; sea temperature once
            a day.
          </P>
          <P>
            <strong>Fixed limits.</strong> Wind of 14.4, 17.5, 20 and 25 m/s; waves of 2.5, 3, 3.5 and 4 m. They
            come from Brazilian Navy warnings and from a study on passing oil from platform to ship; 25 m/s is a
            reference of this project, not from a norm. Being below them does not mean it is safe.
          </P>
          <P>
            <strong>Waves of the cyclone.</strong> Waves travel for days, so distance is not enough. Each high wave
            is followed back, by its direction and period, for up to 72 hours. If on that way it was within 1000 km
            of the centre, it counts as the cyclone&apos;s. The way ends where it meets land; islands smaller than
            0.5° are not seen. The direction and the period are those of the whole sea at the point, and waves of
            another system can be included.
          </P>
          <P>
            <strong>Duration</strong> is counted in steps of 6 hours: short peaks between two times are missed.
          </P>
          <P>
            <strong>Period and energy.</strong> The Period layer is the peak period, that of the waves with most
            energy. The energy flux is P = ρ g² Hs² Te / 64π, with the significant height (Hs) and the energy period
            (Te) of ERA5 and ρ = 1025 kg/m³. It holds in deep water; stripes mark where the depth is less than half
            the wavelength. It was not compared with measurements.
          </P>
          <P>
            <strong>Sea temperature.</strong> The detail of these data changed over the years (1995, 2007/2008, 2013
            and 2018/2019), so small patches from different decades should not be compared. The map shows that sea and
            cyclone coincided, not that one caused the other. Beside the Antarctic Peninsula some values are below what
            sea water can have (down to −3.45 °C in the mean). They come like this from the source.
          </P>
        </>
      ),
    },
    {
      title: "ERA5 fields and satellite images",
      content: (
        <>
          <P>
            <strong>Fields around the cyclone</strong> (pressure, 500 hPa height, wind at the surface, at 500 and at
            250 hPa): ERA5 every 6 hours at 0.7°. With this grid the pressure at the centre is a little higher than at
            0.25° (0.25 hPa in the median). At hours between two fields, the nearest one is shown, with its time.
          </P>
          <P>
            <strong>Satellite:</strong> one image at 00 and one at 12 UTC. From 2018 to 2020, GOES-16 (infrared, water
            vapour and, at 12 UTC, true colour); from 1980 to 2017, GridSat-B1 (infrared and water vapour). The
            cyclones of 1979 have no image. The two archives differ in detail, so do not compare their images to look
            for changes over the years.
          </P>
        </>
      ),
    },
  ] as { title: string; content: ReactNode; /** Only while the site offers downloads. */ download?: boolean }[],
};
export type MethodsMessages = typeof methods;
