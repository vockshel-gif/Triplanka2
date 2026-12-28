import { media } from "./media";
import geometry from "./geography.json";
import { sites } from "./map";
import { heritage, nearestSite, towns } from "./towns";
import { translate } from "./locale";
type Art = (key: string) => string;
const options = [
  [1, 5, 4],
  [6, 10],
  [0, 6, 9],
  [2, 24, 22, 7, 25, 26, 27, 9, 28, 0],
  [1, 3, 5],
  [9, 3],
  [4, 2, 3],
];
const photos = [3, 2, 0, 10, 9, 4, 5, 8, -1, 6, 7];
const coastline = geometry.districts.map((d) => d.path).join("");
export const stops = new Set<number>();
export const stopNames = () => [...stops].map((i) => towns[i]);
export const current = (vibe: number, place: number) =>
  options[vibe].includes(place) ? place : options[vibe][0];
// Map stickers that sit away from their place, as [x, y]. Culture has two tidy columns.
const labels: Record<number, Record<number, [number, number?]>> = {
  2: { 6: [45], 9: [-45] },
  3: {
    24: [188, 62],
    26: [188, 178],
    7: [188, 294],
    27: [188, 410],
    0: [188, 526],
    25: [472, 62],
    22: [472, 178],
    2: [472, 294],
    9: [472, 410],
    28: [472, 526],
  },
  5: { 9: [-61], 3: [61] },
};
export function explore(
  lang: string,
  vibe: number,
  place: number,
  months: string[],
  art: Art,
) {
  const list = (k: string) => translate(lang, k).split(";"),
    words = list("exploring");
  const n = current(vibe, place),
    site = sites[nearestSite(n)],
    choices = options[vibe];
  const { west, north, scale, ratio } = geometry.projection;
  const located = choices.map((i) => {
    const [lon, lat] = heritage[towns[i]] ?? [sites[i][1], sites[i][2]],
      x = (lon - west) * scale * ratio,
      y = (north - lat) * scale,
      [a, b] = labels[vibe]?.[i] ?? [0];
    return { i, x, y, tx: b === undefined ? x + a : a, ty: b ?? y };
  });
  const leaders = located
    .filter((d) => d.x !== d.tx)
    .map(
      ({ i, x, y, tx, ty }) =>
        `<path class="${i === n ? "chosen" : ""}" d="M${x} ${y}L${tx} ${ty}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="6" fill="#2b2623"/>`,
    )
    .join("");
  const marker = ({ i, tx, ty }: (typeof located)[number]) => {
    const stamp = heritage[towns[i]]?.[2] ?? (i === 10 ? "leopard" : sites[i][3]);
    return `<button data-act="spot ${i}" aria-label="${towns[i]}" title="${towns[i]}" aria-pressed="${i === n}" style="left:${(tx - 150) / 3.6}%;top:${ty / 5.8}%">${art(stamp)}</button>`;
  };
  const extraPlace = n >= sites.length;
  const picture = extraPlace
    ? towns[n].split(" ")[0].toLowerCase() + ".webp"
    : photos[n] + ".jpg";
  return `<div class="explorer"><div class="window"><img loading="lazy" width="1100" height="780" src="${media(picture)}" alt="${extraPlace ? towns[n] : list("placeAlt")[n]}"><span>${list("regions")[site[5]]}</span></div>
 <div class="spot"><div class="destTabs">${choices.map((i) => `<button data-act="spot ${i}" aria-pressed="${n === i}">${towns[i]}</button>`).join("")}</div>
 <div class="spotBody"><div><small>${list("vibes")[vibe]}</small><h3>${towns[n]}</h3><p>${extraPlace ? list("townNotes")[n - sites.length] : list("activities")[n] + " " + list("extras")[n]}</p>
 <b>${words[3]} · ${months[site[9] - 1]} – ${months[site[10] - 1]}</b></div>
 <div class="mini${choices.length > 3 ? " busy" : ""}" role="group" aria-label="${words[4]}"><svg viewBox="150 0 360 580" aria-hidden="true"><path d="${coastline}" fill-rule="evenodd"/><image width="600" height="580" href="${geometry.terrain}"/>${leaders}</svg>${located.map(marker).join("")}</div></div>
 <div class="spotTools"><button class="btn" data-act="stop ${n}" aria-pressed="${stops.has(n)}">${stops.has(n) ? "✓ " + words[2] : "+ " + words[1]}</button>
 <button class="link" data-act="season ${nearestSite(n)}">${words[6]} ↗</button></div></div></div>
 <div class="itinerary"><div><strong>${words[0]}</strong><div class="stopList">${stops.size ? [...stops].map((i) => `<button data-act="stop ${i}" aria-label="${words[2]} ${towns[i]}">${towns[i]} ×</button>`).join("") : towns[n]}</div></div>
 <button class="btn coral" data-act="carry ${n}">${translate(lang, "build")} →</button></div>`;
}
const positions = [0, 0];
const saved = new Set<string>();
const travelers = [101, 102, 103, 104, 105, 106, 21, 28, 80, 87, 88, 78, 94, 95, 75, 27];
// The numbers in the photo file names, with the client's newest photos first.
const fairs = [7, 8, 9, 0, 1, 2, 3, 4, 5, 6];
// Photos fill their frame. Upright ones say which part to keep, so nobody loses their head.
const focus: Record<string, number> = {
  fair0: 100,
  fair2: 100,
  fair3: 78,
  fair5: 76,
  fair6: 68,
  trip102: 28,
  trip104: 42,
};
export function album(
  lang: string,
  kind: 0 | 1,
  art: Art,
  show: (body: string) => void,
) {
  const root = document.querySelector<HTMLElement>(
    kind ? "#tradeBook" : "#travelBook",
  )!;
  const list = (k: string) => translate(lang, k).split(";"),
    labels = list("albumTitle"),
    actions = list("photos");
  const ids = kind ? fairs : travelers,
    caps = list(kind ? "fairCaptions" : "travelCaptions");
  const name = (i: number) => (kind ? "fair" : "trip") + ids[i];
  const src = (i: number) =>
    media(name(i) + (kind && ids[i] < 7 && ids[i] !== 1 ? ".jpg" : ".webp"));
  const keep = (i: number) => `style="object-position:50% ${focus[name(i)] ?? 50}%"`;
  const caption = (i: number) =>
    kind && ids[i] < 7 && ids[i] !== 1
      ? "ITB Asia · Singapore 2026 — " + caps[i]
      : caps[i];
  const total = ids.length;
  root.innerHTML = `<div class="bookstage" tabindex="0" role="group" aria-label="${kind ? translate(lang, "fairs") : labels[1]}"></div>
 <div class="bookTools"><button data-turn="-1" aria-label="${actions[0]}">←</button><output></output><button data-turn="1" aria-label="${actions[1]}">→</button></div><div class="thumbs"></div>
 <p class="note">Serene Vacations Lanka${kind ? "" : " · " + labels[4]}</p>`;
  const stage = root.querySelector<HTMLElement>(".bookstage")!,
    thumbs = root.querySelector<HTMLElement>(".thumbs")!;
  thumbs.innerHTML = ids
    .map(
      (_, i) =>
        `<button data-index="${i}" data-photo="${ids[i]}" aria-label="${caption(i)}"><img loading="lazy" ${keep(i)} alt="" src="${src(i)}"></button>`,
    )
    .join("");
  function page(i: number) {
    const key = src(i);
    return `<figure class="memory"><button data-open="${i}" aria-label="${labels[6]} · ${caption(i)}"><img class="snap" ${keep(i)} loading="lazy" src="${key}" alt="${caption(i)}"></button><figcaption>${caption(i)}</figcaption><button class="heart" aria-label="${labels[2]}" aria-pressed="${saved.has(key)}" data-heart="${i}">♥</button></figure>`;
  }
  function draw() {
    const i = positions[kind];
    stage.innerHTML =
      page(i) +
      (kind ? "" : page((i + 1) % total)) +
      `<span class="decoration">${art(kind ? "bird" : i % 2 ? "flower" : "train")}</span>`;
    root.querySelector("output")!.textContent = `${i + 1} / ${total}`;
    Array.from(thumbs.children).forEach((b, n) =>
      b.setAttribute("aria-pressed", String(n === i)),
    );
    root.dispatchEvent(new CustomEvent("page", { detail: ids[i] }));
    const el = thumbs.children[i] as HTMLElement;
    thumbs.scrollLeft =
      el.offsetLeft - (thumbs.clientWidth - el.clientWidth) / 2;
  }
  function turn(d: number) {
    positions[kind] = (positions[kind] + total + d) % total;
    draw();
  }
  let start: number | undefined,
    skip = false;
  stage.onpointerdown = (e) => {
    if (e.button !== 0) return;
    start = e.clientX;
    skip = false;
  };
  stage.onpointermove = (e) => {
    if (start !== undefined && Math.abs(e.clientX - start) > 10) {
      stage.setPointerCapture(e.pointerId);
      skip = true;
    }
  };
  stage.onpointercancel = () => {
    start = undefined;
  };
  stage.onpointerup = (e) => {
    if (start !== undefined && Math.abs(e.clientX - start) > 35) {
      skip = true;
      turn(e.clientX < start ? 1 : -1);
    }
    start = undefined;
  };
  root.onkeydown = (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      turn(e.key === "ArrowRight" ? 1 : -1);
      stage.focus({ preventScroll: true });
    }
  };
  root.onclick = (e) => {
    if (skip && stage.contains(e.target as Node) && e.detail) {
      skip = false;
      return;
    }
    const b = (e.target as Element).closest("button");
    if (!b) return;
    const { open, index, turn: step, heart } = b.dataset;
    if (step) turn(+step);
    if (index !== undefined) {
      positions[kind] = +index;
      draw();
    }
    if (open !== undefined)
      show(
        `<img class="zoom" src="${src(+open)}" alt="${caption(+open)}"><h3>${caption(+open)}</h3>`,
      );
    if (heart !== undefined) {
      const k = src(+heart);
      if (saved.has(k)) saved.delete(k);
      else saved.add(k);
      b.setAttribute("aria-pressed", String(saved.has(k)));
    }
  };
  draw();
}
