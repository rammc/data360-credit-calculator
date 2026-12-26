/* Fixed checks without AI. They compare numbers on the page with each other, so they survive new rates. */

const amount = (text) => Number(text.replace(/[^\d.]/g, ""));

export async function runChecks(newVisitor) {
  const results = [];
  const check = (name, ok, detail = "") => results.push({ name, ok: Boolean(ok), detail: String(detail) });

  /* Each group is one visit. A group that crashes is one failed check, and the others still run. */
  async function visit(name, options, steps) {
    const visitor = await newVisitor(options);
    const { page, errors } = visitor;
    page.setDefaultTimeout(8000);
    const total = async () => {
      await page.waitForTimeout(150);
      return page.locator(".panel-total").innerText();
    };
    try {
      await steps(page, total);
      check(`${name}: no browser errors`, errors.length === 0, errors.join(" | "));
    } catch (err) {
      check(`${name}: runs to the end`, false, [...errors, err.message.split("\n")[0]].join(" | "));
    }
    await visitor.close();
  }
  const near = (a, b, share) => Math.abs(a - b) <= share * Math.max(a, b);
  const refine = (page) => page.getByRole("button", { name: "Refine this estimate" }).click();

  await Promise.all([
    visit("Start page", {}, async (page, total) => {
      const cost = {};
      for (const speed of ["Once a day", "Within minutes", "Instantly"]) {
        await page.getByRole("radio", { name: speed }).check();
        cost[speed] = amount(await total());
      }
      check("Faster reactions cost more", cost["Once a day"] > 0 && cost["Once a day"] <= cost["Within minutes"] && cost["Within minutes"] < cost.Instantly, JSON.stringify(cost));

      const before = amount(await total());
      await page.getByRole("button", { name: "5 million", exact: true }).click();
      const more = amount(await total());
      check("More customers cost more", more > before, `${before} -> ${more}`);

      /* Tab selects the content of a field, so typing must replace it. */
      const customers = page.getByRole("textbox", { name: "Number of customers" });
      const entered = async (text) => {
        await page.getByRole("button", { name: "100,000", exact: true }).focus();
        await page.keyboard.press("Shift+Tab");
        await page.keyboard.type(text);
        await page.keyboard.press("Tab");
        return customers.inputValue();
      };
      const typed = [await entered("3000000"), await entered("2 million"), await entered("1.5m"), await entered("250,000")];
      check("Typed numbers replace the old ones", typed.join(" ") === "3,000,000 2,000,000 1,500,000 250,000", typed.join(" "));

      for (const box of await page.getByRole("checkbox").all()) await box.uncheck();
      check("No goal means no cost", (await total()) === "$0", await total());
    }),

    visit("Refine, save, and share", {}, async (page, total) => {
      const rough = amount(await total());
      await refine(page);
      const exactText = await total();
      check("Refining keeps the total", near(rough, amount(exactText), 0.06), `${rough} -> ${exactText}`);

      await page.reload();
      check("A reload keeps the estimate", (await total()) === exactText, `${exactText} -> ${await total()}`);

      /* Without clipboard access the page shows the link instead. */
      await page.evaluate(() => Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true }));
      await page.getByRole("button", { name: "Copy share link" }).click();
      const link = await page.getByRole("textbox", { name: "Share link" }).inputValue();
      const guest = await newVisitor({ url: link });
      const seen = await guest.page.locator(".panel-total").innerText({ timeout: 8000 }).catch((err) => err.message.split("\n")[0]);
      await guest.close();
      check("A share link shows the same total", seen === exactText, `${exactText} -> ${seen}`);
    }),

    visit("Detailed numbers", {}, async (page, total) => {
      await refine(page);
      await page.locator("summary", { hasText: "All numbers" }).click();
      const column = await page.locator("table").filter({ hasText: "All use cases" }).locator("tbody tr td:nth-child(5)").allInnerTexts();
      const values = column.map(amount), sum = values.slice(0, -1).reduce((a, b) => a + b, 0);
      check("The table total matches the result", values.at(-1) === amount(await total()), column.join(", "));
      check("The use cases add up to the total", values.length > 1 && Math.abs(sum - values.at(-1)) <= values.length, column.join(", "));

      await page.locator("summary", { hasText: "Business case (beta)" }).click();
      await page.locator("canvas").first().waitFor();
      check("The business case shows results and charts", (await page.locator(".bc-metric-value").count()) === 3 && (await page.locator("canvas").count()) === 2);
    }),

    visit("Changes in the detailed view", {}, async (page, total) => {
      const years = () => page.locator(".years dd").allInnerTexts();
      await page.getByRole("radio", { name: "Within minutes" }).check();
      await refine(page);
      const expected = amount(await total());

      const guest = await newVisitor();
      await guest.page.getByRole("radio", { name: "Instantly" }).check({ timeout: 8000 });
      await refine(guest.page);
      await guest.page.getByRole("button", { name: "React to behavior", exact: true }).click();
      await guest.page.getByRole("radio", { name: "Within seconds or minutes" }).check();
      await guest.page.getByRole("button", { name: "Add both" }).click();
      await guest.page.waitForTimeout(150);
      const later = amount(await guest.page.locator(".panel-total").innerText());
      await guest.close();
      check("Changing the speed later costs the same as choosing it first", near(later, expected, 0.01), `${expected} -> ${later}`);

      await page.getByRole("button", { name: "First load of all customers", exact: true }).click();
      const once = await years();
      await page.getByLabel("How often").selectOption({ label: "Yearly" });
      const yearly = await years();
      check("A one-time run costs nothing after the first year", amount(once[0]) < amount(yearly[0]) && amount(once[1]) < amount(yearly[1]), `${once} -> ${yearly}`);
    }),

    visit("Phone", { viewport: { width: 375, height: 740 } }, async (page, total) => {
      const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      check("The start page fits a phone", (await overflow()) <= 0, `${await overflow()} px too wide`);
      check("The total stays in view on a phone", await page.locator(".total-bar").isVisible());
      await refine(page);
      await total();
      for (const section of await page.locator("details > summary").all()) await section.click();
      check("The detailed view fits a phone", (await overflow()) <= 0, `${await overflow()} px too wide`);
    }),
  ]);
  return results;
}
