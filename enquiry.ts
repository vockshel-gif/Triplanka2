import "./enquiry.css";
import { translate, languages, labels } from "./locale";
import { media } from "./media";

// The homepage enquiry: five small questions that fill in a boarding pass.
// Nothing is stored or sent here. The last step opens WhatsApp or email with the message written.
export const parties = ["who-solo", "who-couple", "who-family", "who-friends"];
const keys = ["who", "dream", "when", "long"] as const;
type Key = "who" | "when" | "long";
const answers: Record<Key, number> = { who: -1, when: -1, long: -1 };
// Dream pictures in four groups, in the order of the "dreams" texts.
const groups = [
  "sigiriya anuradhapura polonnaruwa dambulla mihintale avukana nalanda kandy perahera kataragama galle jaffna",
  "leopards elephants whales rainforest waterfalls horton tea gardens",
  "beaches surfing snorkelling watersports wellness honeymoon",
  "train adams-peak ella rafting cooking fire",
].map((x) => x.split(" "));
const pictures = groups.flat();
const badges = ["rock", "elephant", "palm", "train"];
const surprise = pictures.length;
const groupOf = (n: number) => {
  let i = 0;
  while (i < groups.length && n >= groups[i].length) n -= groups[i++].length;
  return i;
};
const dreams = new Set<number>();
let group = 0;
let step = 0,
  customer = "",
  note = "";

export function enquiry(
  root: HTMLElement,
  lang: string,
  months: string[],
  places: () => string[],
) {
  const words = (key: string, l = lang) => translate(l, key).split(";");
  const w = words("pass"),
    img = (s: string) => `<img src="${media(s + ".png")}" alt="">`;
  const monthNames = (l: string) =>
    Array.from({ length: 12 }, (_, i) =>
      new Date(2027, i, 1).toLocaleString(l, { month: "long" }),
    );
  const wish = words("dreams");
  const dreamNames = (l = lang) => {
    const all = words("dreams", l);
    return [...all.slice(7), all[2]];
  };
  const options = (l = lang) => ({
    who: words("types", l),
    when: [...monthNames(l), translate(l, "flex")],
    long: words("pass", l).slice(4, 9),
  });
  const questions = (l = lang) => {
    const p = words("pass", l),
      s = words("steps", l);
    return [s[0], p[19], s[1], p[3], p[9]];
  };
  const answer = (i: number, l = lang) => {
    const key = keys[i];
    if (!key) return customer.trim();
    if (key === "dream")
      return [...dreams]
        .sort((a, b) => a - b)
        .map((n) => dreamNames(l)[n])
        .join(", ");
    return options(l)[key][answers[key]] ?? "";
  };
  const lines = (l: string) =>
    [
      ...questions(l)
        .map((q, i) => (answer(i, l) ? `${q} ${answer(i, l)}` : ""))
        .filter(Boolean),
      places().length ? words("exploring", l)[5] + ": " + places().join(", ") : "",
      note.trim(),
    ]
      .filter(Boolean)
      .join("\n");
  // The team reads English, so other languages carry an English copy.
  const message = () =>
    w[20] +
    "\n\n" +
    lines(lang) +
    (lang === "en"
      ? ""
      : `\n\n— English (${labels[languages.indexOf(lang)]}) —\n` + lines("en"));
  const filled = () => [0, 1, 2, 3, 4].filter((i) => answer(i)).length;

  function choices() {
    const key = keys[step] as Key;
    const picture = key === "who" ? parties : undefined;
    const names = key === "when" ? [...months, translate(lang, "flex")] : options()[key];
    return `<div class="asks ${key}">${names
      .map(
        (name, i) =>
          `<button type="button" data-ask="${i}" aria-pressed="${answers[key] === i}">${picture ? img(picture[i]) : ""}<span>${name}</span></button>`,
      )
      .join("")}</div>`;
  }
  function wishes() {
    const first = groups.slice(0, group).flat().length;
    return `<p class="hint">${wish[1]}</p><div class="kinds" role="group">${groups
      .map((g, i) => {
        const start = groups.slice(0, i).flat().length,
          n = g.filter((_, j) => dreams.has(start + j)).length;
        return `<button type="button" data-kind="${i}" aria-pressed="${i === group}">${img(badges[i])}<span>${wish[3 + i]}</span>${n ? `<b>${n}</b>` : ""}</button>`;
      })
      .join("")}</div><div class="dreams">${groups[group]
      .map(
        (s, i) =>
          `<button type="button" data-dream="${first + i}" aria-pressed="${dreams.has(first + i)}"><img src="${media("dream-" + s + ".webp")}" alt="" width="360" height="240"><span>${wish[7 + first + i]}</span></button>`,
      )
      .join("")}</div><div class="dreamTools"><button type="button" class="btn" data-dream="${surprise}" aria-pressed="${dreams.has(surprise)}">${wish[2]}</button><button type="button" class="btn coral" data-next ${dreams.size ? "" : "disabled"}>${wish[0]}${dreams.size && !dreams.has(surprise) ? ` (${dreams.size})` : ""} →</button></div>`;
  }
  const last =
    () => `<div class="signoff"><label>${w[10]}<input id="passName" autocomplete="given-name" maxlength="60"></label>
<label>${w[11]}<textarea id="passNote" rows="3" maxlength="500"></textarea></label>
<div class="sendRow"><a class="btn green" id="passChat" target="_blank" rel="noopener"><i aria-hidden="true" class="fa-brands fa-whatsapp"></i>${w[12]}</a><a class="btn" id="passMail">${w[13]}</a></div>
<p>${w[14]}</p></div>`;

  function stub() {
    const titles = [w[16], w[17], w[18], w[21], w[15]];
    const row = (i: number) =>
      `<button type="button" data-step="${i}" class="${i === 1 ? "wide " : ""}${answer(i) ? "set" : ""}"><small>${titles[i]}</small><b></b></button>`;
    root.querySelector(".stubRows")!.innerHTML = [4, 0, 1, 2, 3].map(row).join("");
    root.querySelectorAll<HTMLElement>(".stubRows button").forEach((b) => {
      const i = +b.dataset.step!;
      // A long wish list is shortened here. The message always has all of it.
      const wishList = answer(1).split(", ");
      b.querySelector("b")!.textContent =
        (i === 1 && wishList.length > 3
          ? wishList.slice(0, 2).join(", ") + " +" + (wishList.length - 2)
          : answer(i)) || "· · ·";
    });
    const picked = root.querySelector<HTMLElement>(".picked")!;
    picked.hidden = !places().length;
    picked.textContent = words("exploring")[5] + ": " + places().join(" · ");
    root.querySelector(".stamps")!.innerHTML =
      (answers.who >= 0 ? img(parties[answers.who]) : "") +
      [...new Set([...dreams].map(groupOf))]
        .sort()
        .map((i) => img(badges[i] ?? "sun"))
        .join("");
    root
      .querySelector<HTMLElement>(".pass")!
      .style.setProperty("--done", String(filled() / 5));
    const text = encodeURIComponent(message());
    root
      .querySelector("#passChat")
      ?.setAttribute("href", "https://wa.me/94773507005?text=" + text);
    root
      .querySelector("#passMail")
      ?.setAttribute(
        "href",
        `mailto:serenev@sltnet.lk?subject=${encodeURIComponent("Trip Sri Lanka · " + (customer.trim() || w[22]))}&body=${text}`,
      );
  }
  function draw(focus = false) {
    root.querySelector(".question")!.innerHTML =
      `<div class="count">${step + 1} / 5${step ? `<button type="button" data-step="${step - 1}">← ${words("fields")[22]}</button>` : ""}</div>
<h3 tabindex="-1">${questions()[step]}</h3>${step === 1 ? wishes() : step < 4 ? choices() : last()}`;
    if (step === 4) {
      const name = root.querySelector<HTMLInputElement>("#passName")!,
        extra = root.querySelector<HTMLTextAreaElement>("#passNote")!;
      name.value = customer;
      extra.value = note;
      name.oninput = () => {
        customer = name.value;
        stub();
      };
      extra.oninput = () => {
        note = extra.value;
        stub();
      };
    }
    stub();
    if (!focus) return;
    const question = root.querySelector<HTMLElement>(".question")!;
    question.querySelector<HTMLElement>("h3")!.focus({ preventScroll: true });
    // On phones the next question can start above the screen.
    if (question.getBoundingClientRect().top < 90) question.scrollIntoView();
  }
  // Move to the next open question, so editing one answer returns to the end.
  function advance() {
    const open = keys.findIndex((k) =>
      k === "dream" ? !dreams.size : answers[k] < 0,
    );
    step = open < 0 ? 4 : open;
    draw(true);
  }
  function pick(value: number) {
    answers[keys[step] as Key] = value;
    advance();
  }
  function toggle(n: number) {
    if (dreams.has(n)) dreams.delete(n);
    else {
      if (n === surprise) dreams.clear();
      else dreams.delete(surprise);
      dreams.add(n);
    }
  }

  root.innerHTML = `<div class="passHead"><small>${w[0]}</small><h2>${w[1]} <em>${w[2]}</em></h2><p>${w[23]}</p></div>
<div class="pass"><div class="track" aria-hidden="true"><i></i>${img("train")}</div>
<div class="question"></div>
<aside class="stub"><div class="route"><div><small>${w[24]}</small><strong>${w[25]}</strong></div><i aria-hidden="true" class="fa-solid fa-plane"></i><div><small>${w[26]} · Colombo</small><strong>CMB</strong></div></div>
<div class="stubRows"></div><p class="picked" hidden></p><div class="stamps" aria-hidden="true"></div>
<div class="crew">${["susan-eardly", "pavani-imeshika", "tharushi-kavindya"].map((n) => `<img src="${media("team-" + n + ".webp")}" alt="" loading="lazy" width="40" height="50">`).join("")}<span>${w[27]}</span></div></aside></div>`;
  root.onclick = (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>(
      "[data-ask],[data-step],[data-dream],[data-kind],[data-next]",
    );
    if (!b) return;
    const { ask, dream, kind } = b.dataset;
    if (ask) pick(+ask);
    else if ("next" in b.dataset) advance();
    else if (dream || kind) {
      if (dream) toggle(+dream);
      else group = +kind!;
      draw();
      root
        .querySelector<HTMLElement>(
          dream ? `[data-dream="${dream}"]` : `[data-kind="${kind}"]`,
        )!
        .focus({ preventScroll: true });
    } else {
      step = +b.dataset.step!;
      draw(true);
    }
  };
  draw();
  return {
    // The hero asks the first question and hands the answer over.
    begin(value?: number) {
      if (value !== undefined) {
        step = 0;
        pick(value);
      } else draw(true);
    },
    // A sticker, the explorer or the seasonal map can fill in an answer too.
    wish(name: string) {
      const n = pictures.indexOf(name);
      if (n < 0) return;
      dreams.delete(surprise);
      dreams.add(n);
      group = groupOf(n);
      draw();
    },
    when(month: number) {
      answers.when = month;
      draw();
    },
    refresh: stub,
  };
}
