import geometry from "./geography.json";
import regions from "./regions.json";
import climate from "./climate.json";
import { translate } from "./locale";
// Longitude and latitude at the attraction, sticker, builder interest, region,
// climate station, leader side and row, recommended inclusive month window.
const climateSource =
  "https://www.ncei.noaa.gov/data/oceans/archive/arc0216/0253808/6.6/data/0-data/Region-2-WMO-Normals-9120/SriLanka/CSV/";
type Site = [
  string,
  number,
  number,
  string,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
];
export const sites: Site[] = [
  ["Galle", 80.217, 6.027, "light", 3, 0, 43495, 0, 414, 12, 4],
  ["Mirissa", 80.46, 5.948, "whale", 0, 0, 43495, 0, 509, 11, 4],
  ["Sigiriya", 80.76, 7.957, "rock", 3, 2, 43421, 1, 224, 1, 9],
  ["Nuwara Eliya", 80.77, 6.97, "tea", 6, 3, 43473, 1, 319, 1, 4],
  ["Arugam Bay", 81.837, 6.84, "surf", 6, 1, 43999, 1, 414, 5, 9],
  ["Nilaveli", 81.19, 8.68, "boat", 0, 1, 43418, 1, 34, 5, 9],
  ["Minneriya", 80.89, 8.04, "elephant", 1, 2, 43421, 1, 129, 7, 9],
  ["Dambulla", 80.65, 7.857, "lotus", 3, 2, 43421, 0, 129, 1, 9],
  ["Jaffna", 80.01, 9.662, "palm", 3, 4, 43404, 0, 34, 2, 9],
  ["Kandy", 80.64, 7.29, "train", 3, 3, 43444, 0, 224, 1, 3],
  ["Yala", 81.45, 6.38, "peacock", 1, 0, 43497, 1, 509, 2, 7],
  ["Colombo", 79.85, 6.93, "lotus", 3, 0, 43466, 0, 319, 12, 3],
];
const { west, north, scale, ratio } = geometry.projection;
// Moves the island left, clear of the longer labels on the right.
const shift = -17;
const coord = ([, lon, lat]: Site) => [
  (lon - west) * scale * ratio + shift,
  (north - lat) * scale,
];
const station = (id: number) => climate.find((c) => c.id === id)!;
export function inSeason(site: Site, month: number) {
  const [, , , , , , , , , a, b] = site;
  return a > b
    ? month + 1 >= a || month + 1 <= b
    : month + 1 >= a && month + 1 <= b;
}
export function suggested(month: number, region?: number) {
  const ranking = [1, 10, 3, 2, 4, 5, 6, 6, 4, 7, 11, 0];
  const choices = [ranking[month], ...sites.map((_, i) => i)].filter(
    (i) => region === undefined || sites[i][5] === region,
  );
  return choices.find((i) => inSeason(sites[i], month)) ?? choices[0];
}
export function atlas(
  lang: string,
  months: string[],
  month: number,
  selected: number,
  view: number,
  art: (s: string) => string,
) {
  const words = (key: string) => translate(lang, key).split(";");
  const areas = words("regions"),
    terms = words("season"),
    other = words("window");
  const site = sites[selected],
    [name, , , stamp, , region, id, , , start, end] = site;
  const season = [0, 0, 1, 1, 2, 2, 2, 2, 2, 3, 3, 0][month];
  const lookup = (id: number) => station(id).months[month].map(Math.round);
  const [min, max, rain] = lookup(id);
  const wet = rain >= 200 ? 2 : rain >= 100 ? 1 : 0;
  const best = inSeason(site, month);
  const weather = `<div class="metrics"><span>${terms[7]}<b>${station(id).name}</b></span><span>°C<b>${min}–${max}°</b></span><span>${terms[6]}<b>${rain} mm</b></span></div>`;
  const compare = areas
    .map((title, i) => {
      const index = i === region ? selected : suggested(month, i);
      const [place, , , , , , sid] = sites[index];
      const [low, high, mm] = lookup(sid);
      return `<button data-act="region ${i}" aria-pressed="${region === i}"><span>${title}<b>${place}</b>${station(sid).name !== place ? terms[7] + " · " + station(sid).name : ""}</span><strong>${low}–${high}°C</strong><strong>${mm} mm</strong></button>`;
    })
    .join("");
  const primary = words("activities")[selected],
    extra = words("extras")[selected];
  // The folder also holds the other Sri Lankan stations of the same official set.
  const sources = `<a target="_blank" rel="noopener" href="${climateSource}${station(id).file}">WMO / NOAA · ${station(id).name} ↗</a>`;
  const recommended = `<div class="excursions"><b>${terms[5]}</b><ul><li>${best ? primary : extra}</li><li>${best ? extra : other[0] + " · " + months[start - 1] + " – " + months[end - 1] + " · " + primary}</li></ul></div>`;
  const context = `<div class="wind"><b>${words("monsoon")[season]}</b> · ${words("marine")[season]}</div>`;
  const panel = `<div class="inspector" aria-live="polite">
 <small>${months[month]} · ${areas[region]}</small><h3>${name}</h3>
 ${view === 2 ? `<div class="compare">${compare}</div>` : view === 0 ? weather : ""}
 <div class="reason"><b>${best ? "✦ " + terms[3] : other[0] + " · " + months[start - 1] + " – " + months[end - 1]}</b>
 ${best ? words("timing")[selected] + " " : ""}${view === 1 ? other[1] : terms[wet]}</div>
 ${view === 2 ? `<p>${best ? primary : extra}</p>` : recommended}
 <button class="btn coral" data-act="add">${terms[8]} →</button></div>`;
  // Each line leaves its sticker level, then bends towards the place.
  const order = [...sites.keys()].filter((i) => i !== selected).concat(selected);
  const lines = order
    .map((i) => {
      const s = sites[i],
        [x, y] = coord(s),
        from = s[7] ? 516 : 84,
        bend = (x - from) * 0.55;
      const marker =
        i === selected
          ? `<path class="marker" data-point="${i}" d="M${x} ${y}c-4-9-13-14-13-24a13 13 0 0 1 26 0c0 10-9 15-13 24Z"/><circle class="eye" cx="${x}" cy="${y - 24}" r="4.5"/>`
          : `<circle tabindex="-1" data-point="${i}" cx="${x}" cy="${y}" r="5.5"/>`;
      return `<g class="leader ${i === selected ? "chosen" : ""}"><path class="line" d="M${from} ${s[8]}C${from + bend} ${s[8]} ${x - bend * 0.35} ${y} ${x} ${y}"/>${marker}</g>`;
    })
    .join("");
  const zone = (i: number) =>
    `<path class="zone z${i} ${i === region ? "current" : ""}" data-area="${i}" fill-rule="evenodd" d="${regions.areas[i]}"/>`;
  const pins = sites
    .map(
      (s, i) =>
        `<button class="callout ${inSeason(s, month) ? "prime" : ""}" style="top:${s[8] / 5.8}%;left:${s[7] ? 86 : 14}%" data-act="pin ${i}" aria-pressed="${selected === i}" title="${words("activities")[i]}">${art(s[3])}<span>${s[0]}</span></button>`,
    )
    .join("");
  return `${view !== 1 ? context : ""}<div class="atlas">${panel}
 <div class="chart"><div class="sheet">
 <svg viewBox="0 0 600 580" aria-hidden="true">
 <defs><pattern id="wavelets" width="96" height="70" patternUnits="userSpaceOnUse"><path d="M10 14q6 5 12 0t12 0M58 49q6 5 12 0t12 0" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" opacity=".15"/></pattern></defs>
 <rect width="600" height="580" fill="url(#wavelets)"/>
 <g transform="translate(${shift})"><path class="shallows" d="${regions.coast}"/><path class="shore" d="${regions.coast}"/>
 <g class="land">${regions.areas.map((_, i) => (i === region ? "" : zone(i))).join("")}${zone(region)}</g>
 <image class="relief" width="600" height="580" href="${geometry.terrain}" pointer-events="none"/></g>
 ${lines}
 <g class="compass" transform="translate(425 40)"><circle r="17"/><path d="M0-13L4 0H-4Z" class="north"/><path d="M0 13L4 0H-4Z"/><text y="-22" text-anchor="middle">N</text></g>
 </svg><div id="pins">${pins}</div></div>
 <div class="key">✦ ${terms[3]} · <i class="height"></i> ${other[2]} &gt; 450 m</div>
 <div class="zoneKeys" aria-label="${other[3]}">${areas.map((a, i) => `<button data-act="region ${i}" aria-pressed="${region === i}"><i class="z${i}"></i>${a}</button>`).join("")}</div></div></div>
 <div class="credits">${view !== 1 ? `${translate(lang, "normals")} ${sources} · ` : ""}<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a> · <a href="https://www.geoboundaries.org/" target="_blank" rel="noopener">geoBoundaries</a> · <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noopener">Mapzen</a></div>`;
}
