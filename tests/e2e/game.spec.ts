import { test, expect } from "@playwright/test";

test.describe("parola del giorno", () => {
  test.beforeEach(async ({ page }) => {
    // Skip the first-visit tutorial so it does not cover the board.
    await page.addInitScript(() => localStorage.setItem("paroli:tutorial", "1"));
  });

  test("griglia e tastiera sono visibili senza scorrere a 375×667", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/");
    const board = page.getByRole("grid");
    await expect(board).toBeVisible();
    const enter = page.getByRole("button", { name: "Invio" });
    await expect(enter).toBeVisible();
    const box = await enter.boundingBox();
    expect(box && box.y + box.height).toBeLessThanOrEqual(667);
  });

  test("una parola non valida mostra il messaggio e non consuma il tentativo", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("grid")).toBeVisible();
    await page.keyboard.type("qqqqq");
    await page.keyboard.press("Enter");
    await expect(page.getByText("Parola non presente nell'elenco")).toBeVisible();
    await page.keyboard.press("Backspace");
    await expect(page.getByRole("grid").locator('[data-state="absent"], [data-state="present"], [data-state="correct"]')).toHaveCount(0);
  });
});

test("la soluzione di oggi resta coperta finché non si usano gli indizi", async ({ page }) => {
  await page.goto("/soluzione-di-oggi");
  const reveal = page.getByRole("button", { name: /Usa prima i tre indizi/ });
  await expect(reveal).toBeDisabled();
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Mostra indizio" }).click();
  await page.getByRole("button", { name: "Mostra la soluzione" }).click();
  await expect(page.getByText(/La soluzione di oggi è/)).toBeVisible();
});

test("le parole future non sono accessibili", async ({ request }) => {
  const res = await request.get("/api/puzzle?n=99999");
  expect(res.status()).toBe(404);
  const page = await request.get("/parola/99999");
  expect(page.status()).toBe(404);
});
