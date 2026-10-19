/* global rationalRoots, eis, factorMod, irreducibleByModP, complexRoots, evalPoly */
import { test, expect } from "@playwright/test";
import { adresse, surveiller } from "./outils.js";

test.beforeEach(async ({ page }) => {
  await page.goto(adresse("index.html"));
});

test("racines rationnelles, y compris quand 0 est racine", async ({ page }) => {
  const r = await page.evaluate(() => ({
    cubique: rationalRoots([1, -6, 11, -6]),
    sansRacine: rationalRoots([1, 0, 0, -2]),
    xCube: rationalRoots([1, 0, -1, 0]),          // X³ − X = X(X − 1)(X + 1)
    doubleZero: rationalRoots([2, -1, 0, 0]),     // X²(2X − 1)
    fraction: rationalRoots([2, -3, 1]),          // (2X − 1)(X − 1)
    reels: rationalRoots([1.5, 1]),
  }));
  expect(r.cubique).toEqual([1, 2, 3]);
  expect(r.sansRacine).toEqual([]);
  expect(r.xCube).toEqual([-1, 0, 1]);
  expect(r.doubleZero).toEqual([0, 0.5]);
  expect(r.fraction).toEqual([0.5, 1]);
  expect(r.reels).toBeNull();
});

test("Eisenstein, réduction modulo p et racines complexes", async ({ page }) => {
  const r = await page.evaluate(() => {
    const racines = complexRoots([1, 0, 0, 0, 0, -2]);
    return {
      eisX3m2: eis([1, 0, 0, -2]),
      eisCyclo: eis([1, 1, 1, 1, 1]),
      modulo: factorMod([1, -6, 11, -6], 5),
      irrX2p1: irreducibleByModP([1, 0, 1]),
      irrX3mXm1: irreducibleByModP([1, 0, -1, -1]),
      // |P(z)| pour chaque racine calculée de X⁵ − 2, et leurs modules
      residus: racines.map((z) => {
        let re = 1, im = 0;
        for (let k = 0; k < 4; k++) [re, im] = [re * z.re - im * z.im, re * z.im + im * z.re];
        return Math.hypot(re * z.re - im * z.im - 2, re * z.im + im * z.re);
      }),
      modules: racines.map((z) => Math.hypot(z.re, z.im)),
      evalue: evalPoly([1, 0, -2], 3),
    };
  });
  expect(r.eisX3m2).toEqual([2]);
  expect(r.eisCyclo).toEqual([]);
  expect(r.modulo).toEqual({ deg: 3, roots: [1, 2, 3], remDeg: 0 });
  expect(r.irrX2p1).toBe(3);         // sans racine modulo 3, degré 2
  expect(r.irrX3mXm1).toBe(2);       // X³ − X − 1 sans racine modulo 2
  for (const e of r.residus) expect(e).toBeLessThan(1e-9);
  for (const m of r.modules) expect(m).toBeCloseTo(2 ** 0.2, 9);
  expect(r.evalue).toBe(7);
});

test("interface : exemples et verdicts", async ({ page }) => {
  const suivi = surveiller(page);
  await expect(page.locator("#eis")).toContainText("p = 2");
  await expect(page.locator("#verdict")).toContainText("Irréductible sur ℚ");

  await page.locator("#poly").fill("1 -6 11 -6");
  await expect(page.locator("#q .pill")).toHaveText(["1", "2", "3"]);
  await expect(page.locator("#verdict")).toContainText("Réductible sur ℚ");

  await page.locator("#poly").fill("1 0 -1 0");
  await expect(page.locator("#q .pill")).toHaveText(["-1", "0", "1"]);

  await page.locator("#poly").fill("1");
  await expect(page.locator("#polyDisplay")).toContainText("au moins 2 coefficients");
  suivi.verifier();
});
