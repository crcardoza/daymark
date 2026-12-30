const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME || undefined,
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1200, height: 850 },
    });
    page.setDefaultTimeout(7000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const click = (name) =>
      page.getByRole("button", { name, exact: true }).first().click();
    const has = (text) =>
      page.getByText(text, { exact: false }).first().waitFor();
    const fill = (id, value) => page.fill("#" + id, value);
    const response = await page.goto(
      process.env.URL_TEST || "http://127.0.0.1:8090/",
    );
    assert.equal(response.status(), 200);
    assert.equal(await page.title(), "Daymark");
    await page.getByText("Task",{exact:true}).first().waitFor();
    await fill("task", "Read book");
    await page.locator("#due").press("Alt+ArrowDown");
    const panel = page.getByRole("dialog");
    await panel.getByRole("button", { name: "Next month" }).click();
    await panel.locator('[data-day="15"]').click();
    await panel.getByLabel("Hours").fill("14");
    await panel.getByLabel("Minutes").fill("09");
    await click("Apply");
    assert.match(await page.inputValue("#due"), /-15T14:09$/);
    await page.locator("#due").click();
    await page.keyboard.press("Escape");
    assert.match(await page.inputValue("#due"), /-15T14:09$/);
    await click("Add task");
    await click("Done");
    await has("1 completed");
    await page.reload();
    await has("Read book");
    await click("Español");
    assert.equal(await page.locator("html").getAttribute("lang"), "es");
    await page.setViewportSize({ width: 360, height: 800 });
    await page.reload();
    await page.getByRole("button", { name: "English" }).waitFor();
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
      false,
    );
    await click("English");
    assert.equal(await page.locator("html").getAttribute("lang"), "en");
    assert.deepEqual(errors, []);
    console.log("PASS Daymark");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
