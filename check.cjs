const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    for (const width of [1440, 390]) {
      const p = await b.newPage({
        viewport: { width, height: 930 },
        deviceScaleFactor: width === 390 ? 1 : 0.6,
        reducedMotion: "reduce",
      });
      p.setDefaultTimeout(20000);
      p.setDefaultNavigationTimeout(60000);
      let errors = [];
      p.on("pageerror", (e) => {
        errors.push(e.message);
        console.log(e.message);
      });
      p.on("requestfailed", (r) => errors.push(r.url().slice(0, 100)));
      await p.goto(pathToFileURL("Trip Sri Lanka.html").href);
      await p.evaluate(() => document.fonts.ready);
      const click = (act) =>
        p
          .locator('[data-act="' + act + '"]:visible')
          .first()
          .click();
      await p.screenshot({ path: width + ".jpg" });
      await p.evaluate(() => document.querySelector("#guide").scrollIntoView());
      await p.screenshot({ path: width + "map.jpg", fullPage: false });
      await p.evaluate(() =>
        window.scrollTo(
          0,
          document.querySelector(".atlas").getBoundingClientRect().top +
            scrollY -
            100,
        ),
      );
      await p.screenshot({ path: width + "atlas.jpg" });
      await p.evaluate(() =>
        document.querySelector("#reviews").scrollIntoView(),
      );
      await p.screenshot({ path: width + "reviews.jpg" });
      assert.equal(await p.locator("#stories a").count(), 0);
      // Changes the client asked for on 28 December 2026.
      assert.equal(await p.locator("header nav > :first-child").textContent(), "Home");
      assert.equal(await p.locator("#dots button").count(), 9);
      assert.match(await p.innerText(".licence"), /SLTDA\/SQA\/TA\/01629/);
      assert.equal(await p.locator(".trust").count(), 0);
      assert.equal(await p.locator("#stories .badge,#stories .note").count(),0)
      assert.equal(await p.locator("footer .social[aria-label] i.fa-brands").count(),4)
      assert.doesNotMatch(await p.innerText("footer"),/Serene Vacations|↗/i)
      assert.equal(await p.evaluate(()=>getComputedStyle(document.querySelector("header summary"),"::after").content),"none")
      await p.click('[data-read="0"]');
      assert.equal(await p.locator("dialog .reviewPage small,dialog .reviewPage a").count(),0)
      await p.keyboard.press("Escape");
      for (const id of ["#travelers", "#fairs", "#destinations", "footer"]) {
        await p.evaluate(
          (id) => document.querySelector(id).scrollIntoView(),
          id,
        );
        await p.waitForTimeout(320);
        await p.screenshot({ path: width + id.replace("#", "") + ".jpg" });
      }
      for (const id of ["#travelBook", "#tradeBook"]) {
        await p.click(id + ' [data-turn="1"]');
        assert.match(await p.innerText(id + " output"), /^2/);
        await p.locator(id + " .bookstage").press("ArrowLeft");
        await p.locator(id + ' [data-open="0"]').click();
        await p.keyboard.press("Escape");
      }
      assert.match(await p.innerText("#welcome"), /Ayubowan![\s\S]*Pearl of the Indian Ocean/);
      // Choosing a fair turns to its photo, and turning a page updates the list.
      await p.selectOption("#fairIndex", "3");
      assert.match(await p.innerText("#tradeBook figcaption"), /SITF Korea 2026/);
      await p.click('#tradeBook [data-turn="1"]');
      assert.equal(await p.inputValue("#fairIndex"), "11");
      await p.selectOption("#fairIndex", "4");
      assert.ok(await p.locator("#tradeBook").isHidden());
      await p.selectOption("#fairIndex", "2");
      assert.match(await p.innerText("#tradeBook figcaption"), /BTL/);
      // Nobody is asked who is travelling, in the hero or in the form.
      assert.equal(await p.locator(".starter,.asks.who").count(), 0);
      assert.doesNotMatch(await p.innerText("main"), /who.s travelling/i);
      await click("enquire");
      assert.equal(await p.locator("[data-kind]").count(), 4);
      await p.click('[data-dream="1"]');
      await p.click('[data-kind="1"]');
      await p.click('[data-dream="12"]');
      await p.click("[data-next]");
      for (const i of [6, 1]) await p.click('[data-ask="' + i + '"]');
      await p.fill("#passName", "Sample & Guest");
      const sent = new URL(await p.getAttribute("#passChat", "href"));
      assert.equal(sent.pathname, "/94773507005");
      for (const part of ["Ancient Anuradhapura, Leopards", "July", "8–10 days", "Sample & Guest"])
        assert.ok(sent.searchParams.get("text").includes(part), part);
      assert.ok((await p.getAttribute("#passMail", "href")).startsWith("mailto:serenev@sltnet.lk?"));
      assert.equal(await p.locator(".stubRows button").count(), 2);
      assert.match(await p.innerText(".route"), /Your destination[\s\S]*Sri Lanka/);
      // One form only: no second trip builder, no pop-up planner.
      assert.equal(await p.locator('#types,#sizes,main [data-act="plan"]').count(), 0);
      await click("vibe 1");
      await click("spot 10");
      await click("stop 10");
      await click("carry 10");
      assert.match(await p.innerText(".picked"), /Yala/);
      assert.equal(await p.locator("#quote > div").count(), 3);
      await click("vibe 3");
      assert.equal(await p.locator(".destTabs button").count(), 10);
      await click("spot 24");
      assert.equal(await p.innerText(".spotBody h3"), "Anuradhapura");
      assert.equal(await p.locator(".belt article").count(), 14);
      await p.click('[data-move="1"]');
      await p.locator(".viewport").press("ArrowRight");
      assert.match(await p.innerText(".storyControls span"), /^3/);
      await p.locator(".viewport").press("Home");
      const pos = await p.locator(".viewport").boundingBox();
      await p.mouse.move(pos.x + 250, pos.y + 180);
      await p.mouse.down();
      await p.mouse.move(pos.x + 50, pos.y + 180, { steps: 6 });
      await p.mouse.up();
      assert.match(await p.innerText(".storyControls span"), /^2/);
      await p.locator("#about").screenshot({ path: "about.jpg" });
      await p.click("#theme");
      for (let lang of ["fr", "ru", "it", "es", "en"]) {
        await p.selectOption("#language", lang);
        assert.equal(await p.getAttribute("html", "lang"), lang);
        await p.evaluate(() => window.scrollTo(0, 0));
        if (lang === "ru") await p.screenshot({ path: width + "dark.jpg" });
        const overflow = await p.evaluate(() =>
          [
            ...document.querySelectorAll(
              "header,.intro,.choices,#vibes button,.tools,.activity,.sitemap",
            ),
          ]
            .filter((e) => e.scrollWidth > e.clientWidth + 4)
            .map((e) => [e.className, e.scrollWidth, e.clientWidth]),
        );
        assert.deepEqual(overflow, []);
        await click("enquire");
        assert.ok(await p.isVisible(".question h3"));
      }
      await p.selectOption("#language", "fr");
      await p.reload();
      assert.equal(await p.getAttribute("html", "lang"), "fr");
      assert.equal(await p.getAttribute("html", "data-theme"), "dark");
      await p.selectOption("#language", "en");
      if (width === 390) {
        await click("menu");
        await p.click("dialog summary");
        await p.keyboard.press("Escape");
      }
      for (let i = 0; i < 12; i++) {
        await click("period " + i);
        assert.equal(await p.locator("#pins button").count(), 12);
        assert.match(await p.innerText(".metrics"), /mm/);
      }
      await click("mode 1");
      assert.equal(await p.locator(".metrics").count(), 0);
      await click("mode 2");
      await click("region 1");
      assert.equal(await p.locator(".compare button").count(), 5);
      await p.locator(".land .z4").dispatchEvent("click");
      assert.equal(await p.innerText(".inspector h3"), "Jaffna");
      await click("mode 0");
      await click("pin 10");
      await p.evaluate(() =>
        window.scrollTo(
          0,
          document.querySelector(".atlas").getBoundingClientRect().top +
            scrollY -
            100,
        ),
      );
      await p.screenshot({ path: width + "night.jpg" });
      await click("add");
      assert.match(await p.innerText(".picked"), /Yala/);
      for (let s of ["next", "next", "vibe 3"]) await click(s);
      await click("help");
      await click("close");
      if (width === 390) {
        await click("menu");
        assert.match(
          await p.getAttribute("dialog a.menuRow[target]", "href"),
          /^https:\/\/sites\.google\.com\/view\/tripsrilanka/,
        );
      } else await click("enquire");
      await p.keyboard.press("Escape");
      assert.deepEqual(
        await p.evaluate(() =>
          [...document.querySelectorAll('a[href^="#"]')]
            .filter((a) => a.hash && !document.querySelector(a.hash))
            .map((a) => a.hash),
        ),
        [],
      );
      await p.evaluate(async () => {
        await Promise.all(
          [...document.images].map((img) => {
            img.loading = "eager";
            return img.decode();
          }),
        );
      });
      const broken = await p.evaluate(() =>
        [...document.images].filter((i) => !i.naturalWidth).length,
      );
      assert.equal(broken, 0);
      // The detailed planner stays on the inner pages.
      await p.goto(
        pathToFileURL("Trip Sri Lanka.html").href + "?page=destinations/anuradhapura",
      );
      for (const lang of ["fr", "ru", "it", "es", "en"]) {
        await p.selectOption("#language", lang);
        await click("plan");
        assert.ok(await p.isVisible("#brief"));
        await p.keyboard.press("Escape");
      }
      await click("plan");
      assert.match(await p.innerText("#summary"), /Yala/);
      await click("pick whale");
      await p.fill("#from", "2027-03-10");
      await p.fill("#to", "2027-03-22");
      assert.match(await p.innerText("#summary"), /2027-03-22/);
      await p.keyboard.press("Escape");
      console.log(
        width,
        errors,
        await p.evaluate(() =>
          [...document.images]
            .filter((i) => !i.naturalWidth)
            .map((i) => i.src.slice(0, 50)),
        ),
      );
      assert.deepEqual(errors, []);
    }
  } finally {
    await b.close();
  }
})();
