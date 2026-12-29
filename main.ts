import { book, guideKey } from "./journal";
import {
  chosen,
  pageKey,
  href,
  hotels,
  hotelSite,
  product,
  detail,
  matchTour,
  rates,
  routes,
} from "./products";
import { brief } from "./dossier";
import "./journal.css";
import { media } from "./media";
// One typeface for the whole site. These files also cover Russian.
import "@fontsource/nunito/600.css";
import "@fontsource/nunito/800.css";
import "@fontsource/nunito/900.css";
import "@fortawesome/fontawesome-free/css/fontawesome.css";
import "@fortawesome/fontawesome-free/css/solid.css";
import "@fortawesome/fontawesome-free/css/brands.css";
import "./style.css";
import { explore, album, stops, stopNames, current } from "./journeys";
import { towns } from "./towns";
const brand = `<a href="${href("")}" class="brand"><img src="${media("trip-logo.png")}" alt="Trip Sri Lanka"></a>`;
let spot = -1;

const $ = (s: string) => document.querySelector<HTMLElement>(s)!;
const icon = (s: string) =>
  `<i aria-hidden="true" class="fa-${s == "whatsapp" ? "brands" : "solid"} fa-${s}"></i>`;
const art = (s: string) => `<img src="${media(s + ".png")}" alt="">`;
const button = (label: string, action: string, cls = "") =>
  `<button class="${cls}" data-act="${action}">${label}</button>`;
const wa = "https://wa.me/94773507005",
  mail = "serenev@sltnet.lk",
  phone = "+94 77 350 7005";
const motifs = [
  "surf",
  "leopard",
  "family",
  "rock",
  "flower",
  "lotus",
  "train",
];
const colors = [
  "#3FA7B5",
  "#E9B949",
  "#6BA368",
  "#DF6B57",
  "#D98A9C",
  "#6BA368",
  "#3FA7B5",
];
const fairs = [
  "CITM China",
  "Malaysia",
  "BTL Portugal",
  "SITF Korea",
  "Japan",
  "NYT Travel Show (USA)",
  "Montreal (Canada)",
  "Riyadh (Saudi Arabia)",
  "She Trades (Germany)",
  "ITB Berlin (Germany)",
  "Belgium",
  "ITB Asia (Singapore)",
];
const options = (arr: string[], index: number) =>
  arr
    .map(
      (a, i) =>
        `<option value="${i}" ${index === i ? "selected" : ""}>${a}</option>`,
    )
    .join("");
const choices = (arr: string[], index: number, key: string) =>
  arr
    .map((a, i) =>
      button(a, key + " " + i, i === index ? "selected" : "").replace(
        "<button",
        `<button aria-pressed="${index === i}"`,
      ),
    )
    .join("");
const dialog = document.querySelector("dialog")!;
const stamps = [
  "train",
  "elephant",
  "rock",
  "whale",
  "light",
  "tea",
  "lotus",
  "peacock",
  "bird",
  "sun",
  "palm",
  "boat",
];
import { translate, languages, labels } from "./locale";
import { enquiry, parties } from "./enquiry";
import { atlas, sites, suggested, inSeason } from "./map";
import { mountReviews } from "./reviews";
function read(k: string) {
  try {
    return localStorage.getItem("trip-" + k) || "";
  } catch {
    return "";
  }
}
function save(k: string, v: string) {
  try {
    localStorage.setItem("trip-" + k, v);
  } catch {}
}
let lang = read("language");
if (!languages.includes(lang)) lang = "en";
const systemTheme = matchMedia("(prefers-color-scheme:dark)");
let dark = read("theme") ? read("theme") === "dark" : systemTheme.matches;
systemTheme.addEventListener("change", () => {
  if (!read("theme")) {
    dark = systemTheme.matches;
    theme();
  }
});
const t = (key: string) => translate(lang, key);
const list = (key: string) => t(key).split(";");
const label = (s: string) => list("stickers")[stamps.indexOf(s)];
const sticker = (s: string) =>
  button(art(s), "art " + s, "sticker " + s).replace(
    "<button",
    `<button aria-label="${label(s)}"`,
  );
const sizes = Object.keys(rates).map(Number),
  prices = sizes.map((n) => rates[n].toLocaleString("en-US"));
// The photo stack on the homepage: file, its name in the "places" text, and four stickers.
const slides: [string, number, string[]][] = [
  ["0.jpg", 0, ["bird", "palm", "elephant", "lotus"]],
  ["1.jpg", 1, ["lotus", "peacock", "train", "tea"]],
  ["2.jpg", 2, ["rock", "light", "whale", "boat"]],
  ["10.jpg", 4, ["lotus", "palm", "train", "tea"]],
  ["bentota.webp", 5, ["bird", "palm", "whale", "boat"]],
  ["yala-leopard.webp", 6, ["bird", "palm", "elephant", "peacock"]],
  ["peak-sunrise.webp", 7, ["bird", "lotus", "train", "tea"]],
  ["galle-fort.webp", 8, ["boat", "light", "whale", "palm"]],
  ["thuparamaya.webp", 9, ["lotus", "palm", "elephant", "peacock"]],
];
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
let slide = 0,
  vibe = 0,
  month = -1,
  period = new Date().getMonth(),
  pin = suggested(period),
  view = 0;
let picks = ["train", "elephant"];

let months: string[] = [],
  vibes: string[] = [],
  types: string[] = [],
  places: string[] = [];
const ids = ["tours", "destinations", "guide", "about"];
const nav = () => book(lang).navigation;
const root = !pageKey;
for (const x of read("stops").split(",").filter(Boolean))
  if (towns[+x]) stops.add(+x);

const whats = `<a class="btn green" aria-label="WhatsApp" href="${wa}">${icon("whatsapp")}<span>WhatsApp</span></a>`;
const plan = () =>
  button(t("plan") + " " + icon("arrow-right"), "plan", "btn coral");
// On the homepage, "Plan the Trip" leads to the short enquiry instead of the detailed planner.
const startPlan = () =>
  root
    ? button(t("plan") + " " + icon("arrow-right"), "enquire", "btn coral")
    : plan();
let form: ReturnType<typeof enquiry> | undefined;
// Homepage stickers and the wish each one adds to the enquiry.
const stickerWish: Record<string, string> = {
  train: "train",
  elephant: "elephants",
  rock: "sigiriya",
  whale: "whales",
  light: "galle",
  tea: "tea",
  lotus: "wellness",
  peacock: "kataragama",
  bird: "rainforest",
  sun: "beaches",
  palm: "beaches",
  boat: "beaches",
};
function toEnquiry(value?: number) {
  if (dialog.open) dialog.close();
  form?.begin(value);
  $(value === undefined ? "#enquire" : ".pass").scrollIntoView({
    behavior: matchMedia("(prefers-reduced-motion:reduce)").matches
      ? "auto"
      : "smooth",
  });
}
function theme() {
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  $('meta[name="theme-color"]').setAttribute(
    "content",
    dark ? "#1c2424" : "#1d6675",
  );
  const el = $("#theme");
  el.innerHTML = icon(dark ? "sun" : "moon");
  el.setAttribute("aria-pressed", String(dark));
}
function render() {
  document.documentElement.lang = lang;
  document.title = "Trip Sri Lanka | " + t("tag");
  months = Array.from({ length: 12 }, (_, i) =>
    new Date(2027, i, 1)
      .toLocaleString(lang, { month: "short" })
      .replace(".", ""),
  );
  vibes = list("vibes");
  types = list("types");
  places = list("places");
  const steps = list("steps"),
    links = list("links");
  $('meta[name="description"]').setAttribute("content", t("intro"));
  const social = (href: string, text: string) =>
    `<a href="${href}" target="_blank" class="social" aria-label="${text}" rel="noopener noreferrer"><i aria-hidden="true" class="fa-brands fa-${text.toLowerCase()}"></i></a>`;
  const journal = book(lang);
  if (pageKey) document.title = journal.title + " | Trip Sri Lanka";
  Object.assign(window, { pages: Object.keys(journal.titles) });

  $("main").innerHTML = `
<header><div class="wrap">${brand}<nav>${nav()}</nav>
<div class="tools"><button class="btn coral" data-act="${root ? "enquire" : "plan"}" aria-label="${t("plan")}"><span>${t("plan")}</span>${icon("arrow-right")}${icon("map-location-dot")}</button>${whats}
<label class="language">${lang.toUpperCase()}<select id="language" aria-label="${t("language")}">${languages.map((l, i) => `<option value="${l}" ${l === lang ? "selected" : ""}>${labels[i]} (${l.toUpperCase()})</option>`).join("")}</select></label>
<button id="theme" aria-label="${t("dark")}" data-act="theme"></button>
<button aria-label="${t("menu")}" aria-haspopup="dialog" class="mobile" data-act="menu">${icon("bars")}</button></div></div></header>
<section class="wrap hero"><div class="film" aria-hidden="true"><video src="${media("island.mp4")}" poster="${media("island.jpg")}" muted loop playsinline tabindex="-1" ${calm ? 'preload="none"' : "autoplay"}></video></div><div class="intro"><div class="eyebrow">${t("tag")}</div>
<h1>Sri Lanka,<br><em>${t("headline")}<svg viewBox="0 0 400 32"><path fill="#E9B949" d="M1 24Q147 -15 399 13 Q342 12 311 15 Q369 14 395 22 Q182 7 6 31Z"/></svg></em>${sticker("sun")}</h1>
<p>${t("intro")}</p>
<div class="starter"><b>${steps[0]}</b><div>${types.map((name, i) => button(art(parties[i]) + name, "start " + i)).join("")}</div></div><a href="${href("tours")}">${t("explore")}</a>
<div class="licence"><img src="${media("years.png")}" alt="${t("years")}" width="327" height="346"><span>SLTDA Reg. No – SLTDA/SQA/TA/01629</span></div></div>
<div class="album"><img class="flagship" src="${media("trip-logo.png")}" alt="Trip Sri Lanka">
<svg class="trail" viewBox="0 0 600 500"><path d="M5 155C180 95 30 0 35 90S360 0 542 108S480 320 591 378" stroke="#2B2623" stroke-width="2" stroke-dasharray="7 7" fill="none"/></svg>
<div class="back"></div><button class="photo" data-act="next" aria-label="${list("photos")[1]}"></button>
${["bird", "palm", "elephant", "corner"].map((s, i) => sticker(slides[0][2][i]).replace(/class="[^"]*"/, `class="sticker ${s}"`)).join("")}
<div class="controls">${button(icon("arrow-left"), "prev").replace("<button", `<button aria-label="${list("photos")[0]}"`)}<div id="dots"></div>${button(icon("arrow-right"), "next").replace("<button", `<button aria-label="${list("photos")[1]}"`)}</div></div>
</section>
<div class="wave"></div>
<section id="welcome" class="wrap center"><small>${list("welcome")[0]}</small><h2>${list("welcome")[1]} <em>${list("welcome")[2]}</em></h2><p>${list("welcome")[3]}</p><p>${list("welcome")[4]}</p></section>
<section id="enquire" class="wrap"></section>
<section id="destinations" class="wrap center"><h2>${list("vibeTitle")[0]} <em>${list("vibeTitle")[1]}</em></h2><div id="vibes"></div><div id="idea"></div></section>
<section id="tours" class="wrap split"><div><small>${t("private")}</small><h2>Best of Sri Lanka</h2>
<p class="route">${["Sigiriya", "Pasikuda", "Kandy", "Nuwara Eliya", "Ella", "Weligama", "Galle"].join(" · ")}</p>
<p>${list("includes").join("<br>")}</p><p>${t("termsFlag")}</p><div class="actions"><a class="btn" href="${href(product(0))}">${list("links")[14]}</a><a class="link" href="${href("tours")}">${t("explore")}</a></div></div>
<article class="ticket"><div class="banner"><img loading="lazy" class="scene" src="${photoUrl(1)}" alt="${places[1]}">${sticker("peacock")}</div><div class="pad"><div id="quote">${prices.map((p, i) => `<div><b>US$${p}</b> ${t("per")} · ${sizes[i]} PAX</div>`).join("")}</div>
<p>${t("valid")}</p><div class="actions">${startPlan()}</div></div></article></section>
<section class="wrap center" id="guide"><small>${list("nav")[2]}</small><h2>${list("guide")[0]} <em>${list("guide")[1]}</em></h2><p>${t("guideHint")}</p>
<div class="choices" id="months"></div>
<div id="modes" class="choices"></div><div id="insights"></div></section>
<section id="about" class="wrap"><img loading="lazy" class="journeyArt" src="${media("journey.svg")}" alt="" width="600" height="420"><div><h2>${t("about")}</h2><p>${t("bio")}</p>${startPlan()}</div></section>

<section class="wrap center books" id="travelers"><small>${list("albumTitle")[0]}</small><h2>${list("albumTitle")[1]}</h2><div id="travelBook"></div></section>
<section class="wrap center" id="reviews"><h2>${t("reviews")}</h2><div id="stories"></div></section>
<section class="wrap" id="fairs"><div><small>${list("albumTitle")[5]}</small><h2>${t("fairs")}</h2><p>${fairs.join(" · ")}</p></div><div id="tradeBook"></div></section>
<footer><div class="wrap footerGrid">
<div id="contact">${brand}<b>Trip Sri Lanka</b><address>Marine City Business Complex,<br>No. 46, 1/8, First Floor, Station Road,<br>Dehiwala, Sri Lanka</address><a href="tel:+94773507005">${phone}</a><a href="mailto:${mail}">${mail}</a>${whats}</div>
${journal.footer}

<div><h3>${links[7]}</h3><div class="socials">${social("https://www.facebook.com/Tripsrilanka.co", "Facebook")}${social("https://www.linkedin.com/company/svacationslanka/", "LinkedIn")}${social("https://www.google.com/search?q=Trip+Sri+Lanka+Dehiwala", "Google")}${social("https://www.instagram.com/trip.srilanka", "Instagram")}</div></div></div>
<div class="copyright wrap"><a href="${href("photography")}">${t("credits")}</a> © ${new Date().getFullYear()} Trip Sri Lanka</div></footer>
<button class="help" aria-label="${t("concierge")}" data-act="help">${icon("comments")}</button>`;
  if (pageKey) {
    const keep: Record<string, string> = {
      about: "about",
      reviews: "reviews",
      gallery: "travelers",
      "travel-fairs": "fairs",
      [guideKey]: "guide",
      destinations: "destinations",
    };
    document.querySelectorAll("main>section,main>.wave").forEach((e) => {
      if (!keep[pageKey] || e.id !== keep[pageKey]) e.remove();
    });
    $("header").insertAdjacentHTML("afterend", journal.html());
  }
  theme();
  if (pageKey) {
    const desc =
      journal.title + " | " + ($(".journal p")?.textContent || t("intro"));
    $('meta[name="description"]').setAttribute("content", desc.slice(0, 170));
    document
      .querySelector('meta[property="og:title"]')
      ?.setAttribute("content", document.title);
    document
      .querySelector('meta[property="og:description"]')
      ?.setAttribute("content", desc.slice(0, 170));
  }
  if (root) {
    photos();
    // Browsers only autoplay a film that is muted in code as well.
    const film = $(".film video") as HTMLVideoElement;
    film.muted = true;
    if (!calm) film.play().catch(() => {});
    form = enquiry($("#enquire"), lang, months, stopNames);
  }
  build();
  if ($("#guide")) guide();
  if ($("#stories")) mountReviews(lang, openPanel);
  if ($("#travelBook")) album(lang, 0, art, openPanel);
  if ($("#tradeBook")) {
    album(lang, 1, art, openPanel);
    $("#fairs p").insertAdjacentHTML(
      "afterend",
      `<label>${t("fairs")}<select id="fairIndex">${options(fairs, 2)}</select></label><p id="fairNote" aria-live="polite"></p>`,
    );
    // Fair photos (by file number) for each place in the list above.
    const withPhotos: Record<number, number[]> = { 2: [7], 9: [8], 3: [9], 11: [0, 1, 2, 3, 4, 5, 6] };
    const notes: Record<number, string> = { 2: "BTL 2026", 9: "ITB Berlin 2026", 3: "SITF Korea 2026", 11: "Singapore 2026" };
    const select = $("#fairIndex") as HTMLSelectElement;
    const book = $("#tradeBook");
    const note = () => {
      const i = +select.value;
      $("#fairNote").textContent = notes[i]
        ? "Serene Vacations Lanka · " + notes[i]
        : select.selectedOptions[0].text + " · " + list("logistics")[7];
      book.hidden = !withPhotos[i];
    };
    // Turning a page updates the list, and choosing a fair turns to its first photo.
    book.addEventListener("page", (e) => {
      const photo = (e as CustomEvent<number>).detail;
      select.value = Object.keys(withPhotos).find((k) => withPhotos[+k].includes(photo))!;
      note();
    });
    select.onchange = () => {
      const first = withPhotos[+select.value]?.[0];
      if (first === undefined) return note();
      book.querySelector<HTMLButtonElement>(`[data-photo="${first}"]`)?.click();
    };
    // The open page is remembered when the language changes, so start from it.
    book.querySelector<HTMLButtonElement>('.thumbs [aria-pressed="true"]')?.click();
  }
  observe();
  if (!$("#vibes")) return;

  let start = 0;
  $("#vibes").ontouchstart = (e) => (start = e.touches[0].clientX);
  $("#vibes").ontouchend = (e) => {
    const d = start - e.changedTouches[0].clientX;
    if (Math.abs(d) > 45) {
      vibe = (vibe + Math.sign(d) + 7) % 7;
      build();
    }
  };
}
function photoUrl(n: number) {
  return media(n + ".jpg");
}
function photos() {
  const [file, place, set] = slides[slide];
  document
    .querySelectorAll<HTMLButtonElement>(".album>.sticker")
    .forEach((el, i) => {
      const name = set[i];
      el.innerHTML = art(name);
      el.dataset.act = "art " + name;
      el.setAttribute("aria-label", label(name));
      el.dataset.motif = name;
    });
  $(".photo").innerHTML =
    `<img src="${media(file)}" alt="${places[place]}"><span>${icon("location-dot")} ${places[place]}</span>`;
  $(".back").style.backgroundImage = `url('${media(slides[(slide + 1) % slides.length][0])}')`;
  $("#dots").innerHTML = slides
    .map(([, p], i) =>
      button("", "slide " + i, i === slide ? "on" : "").replace(
        "<button",
        `<button aria-label="${places[p]}"`,
      ),
    )
    .join("");
}
// The homepage photos move on by themselves. They wait while someone is using
// them, while they are off screen, and for people who ask for less motion.
let restUntil = 0;
if (root && !calm)
  setInterval(() => {
    const album = document.querySelector(".album");
    if (
      !album ||
      document.hidden ||
      Date.now() < restUntil ||
      document.querySelector("dialog[open]") ||
      album.querySelector(":focus-visible") ||
      (matchMedia("(hover:hover)").matches && album.matches(":hover")) ||
      album.getBoundingClientRect().bottom < 120 ||
      album.getBoundingClientRect().top > innerHeight
    )
      return;
    slide = (slide + 1) % slides.length;
    photos();
  }, 4000);
function build() {
  save("stops", [...stops].join(","));
  if (!$("#vibes")) return;
  $("#vibes").innerHTML = vibes
    .map((v, i) =>
      button(
        art(motifs[i]) + v,
        "vibe " + i,
        i === vibe ? "active" : "",
      ).replace(
        "<button",
        `<button style="--color:${colors[i]}" aria-pressed="${i === vibe}"`,
      ),
    )
    .join("");
  spot = current(vibe, spot);
  $("#idea").innerHTML = explore(lang, vibe, spot, months, art);
  const j = book(lang);
  $("#idea").insertAdjacentHTML(
    "beforeend",
    '<div class="tags">' +
      j.a(detail(towns[spot])) +
      j.a(product(matchTour[vibe])) +
      // On the homepage "Build this trip" above already opens the one form.
      (root
        ? ""
        : j.button(matchTour[vibe], 'data-place="' + towns[spot] + '"')) +
      "</div>",
  );
  const frame = $("#idea .window");
  let swipe = 0;
  frame.ontouchstart = (e) => (swipe = e.touches[0].clientX);
  frame.ontouchend = (e) => {
    const d = swipe - e.changedTouches[0].clientX;
    if (Math.abs(d) > 45) {
      const tabs = Array.from(
        document.querySelectorAll<HTMLButtonElement>(".destTabs button"),
      );
      tabs[
        (tabs.findIndex((x) => x.matches("[aria-pressed=true]")) +
          Math.sign(d) +
          tabs.length) %
          tabs.length
      ].click();
    }
  };
  form?.refresh();
}

function guide() {
  if (!$("#guide")) return;
  $("#months").innerHTML = choices(months, period, "period");
  $("#modes").innerHTML = choices(list("modes"), view, "mode");
  if (!$("#insights")) return;
  $("#insights").innerHTML = atlas(lang, months, period, pin, view, art);
  const j = book(lang);
  $("#insights").insertAdjacentHTML(
    "beforeend",
    '<div class="tags">' +
      j.a(detail(sites[pin][0])) +
      j.a(product(matchTour[sites[pin][4]])) +
      j.a("hotels") +
      "</div><p>" +
      t("climateNote") +
      " · WMO / NOAA · 1991–2020</p>",
  );
}
function openPanel(content: string, drawer = false) {
  dialog.className = drawer ? "drawer" : "";
  dialog.innerHTML =
    `<button class="close" aria-label="${t("close")}" data-act="close">${icon("xmark")}</button>` +
    content;
  dialog.setAttribute(
    "aria-label",
    dialog.querySelector("h3")?.textContent || "Trip Sri Lanka",
  );
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
function dossier(
  i = chosen >= 0
    ? chosen
    : pageKey === "private-chauffeur"
      ? 7
      : pageKey === "airport-transfers"
        ? 8
        : 0,
  b?: HTMLButtonElement,
) {
  brief(
    lang,
    openPanel,
    i,
    vibe,
    sizes[1],
    months[month],
    b?.dataset.hotel ? hotels[+b.dataset.hotel] : "",
    [...picks],
    stamps,
    "",
    b?.dataset.place,
    b?.dataset.days,
    b?.dataset.route,
    b?.dataset.car,
  );
}

function clock() {
  const el = document.querySelector("time");
  if (el) {
    const now = new Date(),
      zone = { timeZone: "Asia/Colombo" };
    const hour = Number(
      now.toLocaleString("en-GB", {
        ...zone,
        hour: "2-digit",
        hourCycle: "h23",
      }),
    );
    el.textContent =
      now.toLocaleTimeString(lang, {
        ...zone,
        hour: "numeric",
        minute: "2-digit",
      }) +
      " · " +
      list("time")[hour >= 6 && hour < 18 ? 0 : 1] +
      " · Sri Lanka";
  }
}
setInterval(clock, 15000);
document.addEventListener("click", async (e) => {
  const el = e.target as HTMLElement;
  if (el === dialog || el.closest('dialog a[href^="#"]')) dialog.close();
  const area = el.getAttribute("data-area"),
    point = el.getAttribute("data-point");
  if (area !== null || point !== null) {
    pin = point !== null ? Number(point) : suggested(period, Number(area));
    guide();
    return;
  }
  const b = el.closest("button");
  if (b?.dataset.brief && root) {
    // The homepage has one form only, so every plan button leads to it.
    const i = towns.indexOf(b.dataset.place ?? "");
    if (i >= 0) stops.add(i);
    build();
    toEnquiry();
    return;
  }
  if (b?.dataset.brief) {
    dossier(+b.dataset.brief, b);
    return;
  }
  if (!b?.dataset.act) return;

  const [act, key] = b.dataset.act!.split(" "),
    n = +key;
  switch (act) {
    case "next":
    case "prev":
    case "slide":
      restUntil = Date.now() + 9000;
      slide = act === "slide" ? n : (slide + (act === "next" ? 1 : slides.length - 1)) %
            slides.length;
      photos();
      break;
    case "spot":
      spot = n;
      build();
      break;
    case "stop":
      if (stops.has(n)) {
        stops.delete(n);
      } else stops.add(n);
      build();
      break;
    case "carry":
      stops.add(n);
      build();
      if (root) toEnquiry();
      else dossier(matchTour[vibe]);
      break;
    case "season":
      pin = n;
      view = 0;
      if (!root) {
        location.href = href(guideKey) + "#" + n;
        return;
      }
      guide();
      location.hash = "guide";
      $("#guide").scrollIntoView();

      break;
    case "vibe":
      spot = -1;
      vibe = n;
      build();
      break;
    case "period":
      period = n;
      guide();
      break;
    case "mode":
      view = n;
      guide();
      break;
    case "pin":
    case "region": {
      const keyButton = !!b.closest(".zoneKeys");
      pin = act === "pin" ? n : suggested(period, n);
      guide();
      const group =
        act === "pin" ? "#pins" : keyButton ? ".zoneKeys" : ".compare";
      $(group + ' [aria-pressed="true"]').focus({ preventScroll: true });
      break;
    }
    case "add": {
      stops.add(pin);
      const [, , , stamp, interest] = sites[pin];
      const mark = stamp === "surf" ? "boat" : stamp;
      picks = [mark, ...picks.filter((s) => s !== mark).slice(0, 2)];
      vibe = interest;

      month = period;
      build();
      if (root) {
        form?.when(period);
        toEnquiry();
      } else dossier(matchTour[vibe]);
      break;
    }
    case "start":
      toEnquiry(n);
      break;
    case "enquire":
      toEnquiry();
      break;
    case "theme":
      dark = !dark;
      save("theme", dark ? "dark" : "light");
      theme();
      break;
    case "menu": {
      // One sticker per row, in the same order as the navigation.
      const stickers = ["boat", "rock", "train", "tea"];
      openPanel(
        `<div class="menuPanel">${brand}<nav>` +
          nav()
            .replace(/class="navHome"([^>]*)>/, (_, rest) => `class="menuRow"${rest}>` + art("house"))
            .replaceAll("<summary>", () => "<summary>" + art(stickers.shift()!)) +
          `<a class="menuRow" href="${hotelSite}" target="_blank" rel="noopener noreferrer">${art("hotel")}${t("hotels")}</a>` +
          `</nav><div class="menuActions">${startPlan()}${whats}</div><a class="menuPhone" href="tel:+94773507005">${icon("phone")} ${phone}</a><div class="menuScene">${art("palm")}${art("elephant")}</div></div>`,
        true,
      );
      break;
    }
    case "close":
      dialog.close();
      break;
    case "help":
      openPanel(
        art("tea") +
          `<h3>${t("concierge")}</h3><time></time><p>${t("ask")}</p>${whats}<p><a href="tel:+94773507005">${phone}</a><br><a href="mailto:${mail}">${mail}</a></p>${startPlan()}`,
        true,
      );
      clock();
      break;
    case "art":
      if (root) {
        form?.wish(stickerWish[key] ?? "");
        toEnquiry();
        break;
      }
      if (!picks.includes(key)) picks = [key, ...picks.slice(0, 2)];
      dossier();
      break;
    case "plan":
      dossier();
      break;
  }
  if (!b.isConnected && act !== "pin" && act !== "region")
    (dialog.open ? dialog : document)
      .querySelector<HTMLButtonElement>(`button[data-act="${b.dataset.act}"]`)
      ?.focus({ preventScroll: true });
});
document.addEventListener("change", (e) => {
  const { id, value } = e.target as HTMLInputElement;
  if (id === "language") {
    lang = value;
    save("language", lang);
    render();
    $("#language").focus({ preventScroll: true });
    return;
  }
});

const observer = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries)
      if (isIntersecting) target.classList.add("shown");
  },
  { threshold: 0.06 },
);
function observe() {
  observer.disconnect();
  document
    .querySelectorAll("section:not(.hero),.scene,.value")
    .forEach((node) => observer.observe(node));
  if (root) updateNav();
}
function updateNav() {
  const current = ids.find((id) => {
    const bounds = $("#" + id).getBoundingClientRect();
    return bounds.top <= 145 && bounds.bottom > 145;
  });
  document
    .querySelectorAll<HTMLAnchorElement>("header nav a:not(.navHome)")
    .forEach((link) => {
      if (current && link.hash === "#" + current)
        link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
}
if (root) window.addEventListener("scroll", updateNav, { passive: true });
if (pageKey === guideKey && location.hash && sites[+location.hash.slice(1)])
  pin = +location.hash.slice(1);
document.addEventListener(
  "toggle",
  (e) => {
    const el = e.target as HTMLDetailsElement;
    if (el.open && el.matches(".dropdown"))
      document
        .querySelectorAll<HTMLDetailsElement>(".dropdown")
        .forEach((x) => {
          if (el !== x) x.open = false;
        });
  },
  true,
);
const collapse = () =>
  document
    .querySelectorAll<HTMLDetailsElement>(".dropdown[open]")
    .forEach((x) => (x.open = false));
document.addEventListener("click", (e) => {
  if (!(e.target as HTMLElement).closest(".dropdown")) collapse();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") collapse();
});
render();
