// Planșele pentru reviewerul vizual: înainte/după, mobil, toate componentele și cadre din tranziții.
// ATLAS_BEFORE=1 salvează starea de plecare în references/v22-before/ în loc să compună planșele.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { test, expect, type Page } from "./fixtures";

const before = !!process.env.ATLAS_BEFORE;
const beforeDir = "references/v22-before";
const desktop = { width: 1440, height: 900 };
const mobile = { width: 390, height: 844 };

const families = [
  {
    id: "core",
    title: "Fundamente C++",
    shown: "clase",
    from: "tipuri",
    to: "clase",
    pieces: [
      ["tipuri", "Tipuri"],
      ["clase", "Clase"],
      ["referinte", "Referințe"],
    ],
  },
  {
    id: "memory",
    title: "Containere STL",
    shown: "deque",
    from: "vector",
    to: "map",
    pieces: [
      ["vector", "vector"],
      ["deque", "deque"],
      ["map", "map"],
    ],
  },
  {
    id: "logic",
    title: "Iteratori și algoritmi",
    shown: "cautare",
    from: "iteratori",
    to: "sortare",
    pieces: [
      ["iteratori", "Iteratori"],
      ["cautare", "Căutare"],
      ["sortare", "Sortare"],
    ],
  },
  {
    id: "nexus",
    title: "Complexitate și dispatch",
    shown: "on",
    from: "o1",
    to: "on",
    pieces: [
      ["o1", "O(1)"],
      ["on2", "O(n²)"],
      ["on", "O(n)"],
    ],
  },
];
type Family = (typeof families)[number];

test.skip(
  ({ browserName }) => browserName !== "chromium",
  "planșele se fac o singură dată",
);
test.describe.configure({ timeout: 120_000 });

async function ready(page: Page) {
  await expect(page.locator(".atlas-viewport")).toHaveAttribute(
    "data-state",
    "ready",
  );
  await page.evaluate(() => document.fonts.ready);
}

/** Vederea generală a familiei; `still` oprește mișcarea, pentru capturi stabile. */
async function overview(
  page: Page,
  family: Family,
  size = desktop,
  still = true,
) {
  await page.setViewportSize(size);
  await page.goto("./?atlas");
  await ready(page);
  if (still)
    await page.getByRole("button", { name: "Oprește mișcarea" }).click();
  const fold = page.locator(".atlas-current");
  if (await fold.isVisible()) await fold.click();
  await page.locator(".atlas-row", { hasText: family.title }).click();
  await ready(page);
}

async function inspect(page: Page, id: string) {
  await page.locator(`button[data-piece="${id}"]`).click();
  await expect(page.locator(".atlas-switch")).toBeVisible();
}
const tab = (page: Page, name: string) =>
  page.locator(".atlas-switch").getByRole("button", { name, exact: true });

async function capture(page: Page, unroll = false) {
  await page.evaluate(() => scrollTo(0, 0));
  if (unroll) {
    const height = await page.evaluate(
      () => document.documentElement.scrollHeight,
    );
    await page.setViewportSize({
      width: mobile.width,
      height: Math.max(height, mobile.height),
    });
  }
  return page.screenshot({ type: "jpeg", quality: 90 });
}

const uri = (b: Buffer) => "data:image/jpeg;base64," + b.toString("base64");

async function sheet(
  page: Page,
  name: string,
  title: string,
  columns: number,
  width: number,
  cells: [string, Buffer][],
) {
  await page.setViewportSize({
    width: columns * width + (columns + 1) * 8,
    height: 600,
  });
  await page.setContent(
    `<body style="margin:0;padding:8px;background:#5b6470;font:600 18px sans-serif;color:#fff">
      <div style="padding:4px 0 10px">${title}</div>
      <div style="display:grid;grid-template-columns:repeat(${columns},${width}px);gap:8px;align-items:start">
        ${cells
          .map(
            ([label, image]) =>
              `<figure style="margin:0;background:#111"><figcaption style="padding:4px 8px">${label}</figcaption><img style="display:block;width:${width}px" src="${uri(image)}"></figure>`,
          )
          .join("")}
      </div>
    </body>`,
  );
  await page.evaluate(() =>
    Promise.all([...document.images].map((i) => i.decode())),
  );
  mkdirSync("test-results/review", { recursive: true });
  await page.screenshot({
    path: `test-results/review/${name}.jpg`,
    type: "jpeg",
    quality: 85,
    fullPage: true,
  });
}

for (const [index, family] of families.entries()) {
  test(`planșă înainte și după: ${family.id}`, async ({ page }) => {
    // Imaginile de referință sunt private și lipsesc dintr-o clonă curată.
    test.skip(!before && !existsSync(beforeDir), "lipsesc imaginile din " + beforeDir);
    const [, shownName] = family.pieces.find(([id]) => id === family.shown)!;
    await overview(page, family);
    const general = await capture(page);
    await inspect(page, family.shown);
    const detail = await capture(page);
    if (before) {
      mkdirSync(beforeDir, { recursive: true });
      writeFileSync(`${beforeDir}/${family.id}-general.jpg`, general);
      writeFileSync(`${beforeDir}/${family.id}-inspectie.jpg`, detail);
      return;
    }
    const old = (state: string) => {
      const file = `${beforeDir}/${family.id}-${state}.jpg`;
      expect(existsSync(file), file).toBe(true);
      return readFileSync(file);
    };
    await sheet(
      page,
      `${index + 1}-inainte-dupa-${family.id}`,
      `${family.id.toUpperCase()}: stânga ÎNAINTE (nu se evaluează), dreapta DUPĂ`,
      2,
      900,
      [
        ["ÎNAINTE · general", old("general")],
        ["DUPĂ · general", general],
        [`ÎNAINTE · inspecție ${shownName}`, old("inspectie")],
        [`DUPĂ · inspecție ${shownName}`, detail],
      ],
    );
  });
}

test("planșă mobil: general și inspecție", async ({ page }) => {
  test.skip(before, "doar după");
  const cells: [string, Buffer][][] = [[], []];
  for (const family of families) {
    await overview(page, family, mobile);
    cells[0].push([`${family.id} · general`, await capture(page, true)]);
    await page.setViewportSize(mobile);
    await inspect(page, family.shown);
    cells[1].push([`${family.id} · inspecție`, await capture(page, true)]);
  }
  await sheet(page, "5-mobil", "Mobil 390 px, DUPĂ", 4, 390, cells.flat());
});

for (const [number, pair] of [[6, families]] as const) {
  test(`planșă tranziții ${number}`, async ({ page }) => {
    test.skip(before, "doar după");
    const cells: [string, Buffer][] = [];
    for (const family of pair) {
      const name = (id: string) => family.pieces.find(([p]) => p === id)![1];
      for (const time of [0, 130, 300, -1]) {
        await overview(page, family, desktop, false);
        await inspect(page, family.from);
        // Poziția de plecare trebuie să fie așezată înainte de a porni tranziția.
        await page.waitForTimeout(900);
        if (time !== 0) {
          await tab(page, name(family.to)).click();
          if (time < 0) await page.waitForTimeout(900);
          else
            await page.evaluate((t) => {
              for (const a of document.getAnimations()) {
                if (
                  a instanceof CSSAnimation &&
                  a.effect?.getComputedTiming().iterations === Infinity
                )
                  continue;
                a.pause();
                a.currentTime = t;
              }
            }, time);
        }
        const moment = time < 0 ? "așezat" : `${time} ms`;
        cells.push([
          `${family.id} · ${name(family.from)} → ${name(family.to)} · ${moment}`,
          await capture(page),
        ]);
      }
    }
    await sheet(
      page,
      `${number}-tranzitii`,
      "Tranziție directă între componente, DUPĂ (cadre secvențiale)",
      4,
      640,
      cells,
    );
  });
}

test("planșă cu demonstrațiile MEMORY", async ({ page }) => {
  test.skip(before, "doar după");
  const memory = families[1];
  const cells: [string, Buffer][] = [];
  const press = async (names: string[]) => {
    for (const name of names)
      await page
        .locator(".atlas-demo-panel")
        .getByRole("button", { name, exact: true })
        .click();
  };
  const times = (n: number, name: string) => Array<string>(n).fill(name);
  for (const [size, where] of [
    [desktop, "1440"],
    [mobile, "390"],
  ] as const) {
    await overview(page, memory, size);
    await inspect(page, "vector");
    await press(times(5, "push_back"));
    cells.push([`${where} · vector după 5 push_back`, await capture(page)]);
    await page.locator('button[data-piece="deque"]').click();
    await press([...times(3, "push_front"), "push_back"]);
    cells.push([`${where} · deque`, await capture(page)]);
    await page.locator('button[data-piece="map"]').click();
    await press(["m.insert({3, 30})", "m.find(3)"]);
    cells.push([`${where} · map după find`, await capture(page)]);
  }
  await sheet(
    page,
    "7-memory-demonstratii",
    "MEMORY: demonstrațiile interactive, după operații",
    3,
    640,
    cells,
  );
});

test("planșă cu toate cele 12 inspecții", async ({ page }) => {
  test.skip(before, "doar după");
  const cells: [string, Buffer][] = [];
  for (const family of families)
    for (const [id, name] of family.pieces) {
      await overview(page, family);
      await inspect(page, id);
      cells.push([`${family.id} · ${name}`, await capture(page)]);
    }
  await sheet(
    page,
    "8-componente",
    "Toate componentele în inspecție, DUPĂ",
    3,
    640,
    cells,
  );
});
