# Skill: generate-tests

Generate BDD feature files, Page Object methods, and step definitions from Google Sheet test cases.
## Project structure
```
tests/UI_Test/
  feature/        ← .feature files (Gherkin scenarios)
  steps/          ← step definitions (createBdd pattern)
  pages/          ← Page Object classes
  fixture/        ← fixtures.ts (shared state between steps)
mcp/
  appsscript.gs             ← Google Apps Script (deploy as Web App on Google Sheet)
  gsheets-config.json       ← { "webAppUrl": "..." }  ← NOT committed (.gitignore)
  gsheets-config.example.json
.claude/
  commands/
    generate-tests.md       ← /generate-tests
    sync-results.md         ← /sync-results
  skills/  
```
---

## Step 1 — Fetch test cases from Google Sheet

Read `mcp/gsheets-config.json` to get `webAppUrl`, then call it with GET (follow redirects).

Response shape:
```json
{
  "testcases": [{
    "tcId": "TC01",
    "description": "...",
    "steps": ["1. Navigate to...", "2. Click on..."],
    "expectedBehavior": "...",
    "result": "",
    "reason": ""
  }]
}
```

---

## Step 2 — Convert to BDD feature files → `tests/UI_Test/feature/`

### 2.1 Skip duplicates
Read all existing `.feature` files first. If a scenario with the same title (case-insensitive) already exists, skip it.

### 2.2 Pre-condition handling
If the first step starts with `Pre-condition:`, extract it to determine the Gherkin tag. Do NOT include it as a Gherkin step.

| Pre-condition text | Tag |
|--------------------|-----|
| "Create and activate a new account" | `@activeAccount` |
| "Create a new account but do not activate it" | `@notActiveAccount` |
| No pre-condition | *(no tag)* |

### 2.3 Step → keyword mapping
- Step containing "Navigate to" → `Given`
- First action step after Given → `When`
- Subsequent action steps → `And`
- First expected result → `Then` — use **Expected Behavior** text, not the step text
- Subsequent expected results → `And`

If `expectedBehavior` contains multiple sentences separated by `\n\n`: first = `Then`, rest = `And`.

### 2.4 Feature file placement — one file per domain
| Domain | File |
|--------|------|
| Login / auth | `tests/UI_Test/feature/login.feature` |
| Register | `tests/UI_Test/feature/register.feature` |
| Change password | `tests/UI_Test/feature/password.feature` |
| Book ticket / Timetable / My ticket | `tests/UI_Test/feature/booking.feature` |

Create the file with a `Feature:` header if it does not exist yet.

---

## Step 3 — Page Object methods → `tests/UI_Test/pages/`

For each new scenario, identify the UI elements and actions needed. Add them to the appropriate Page class. **Reuse existing locators and methods — only add what is missing.**

### 3.1 Locator priority (strictly in this order)
1. `page.locator('#id')` — prefer `id` attribute
2. `page.getByRole('button', { name: '...' })` — role + accessible name
3. `page.locator('xpath=...')` — XPath as last resort

### 3.2 iframe awareness
If an element lives inside an iframe, use `frameLocator` before accessing it:
```typescript
const frame = page.frameLocator('iframe[name="..."]');
await frame.locator('#element').click();
```

### 3.3 Page class conventions
- One class per page (e.g. `LoginPage`, `RegisterPage`, `BookingPage`, `PasswordPage`)
- Export all classes from `tests/UI_Test/pages/index.ts`
- Constructor receives `page: Page`
- Locators as `readonly` class properties
- Each user action = one `async` method

---

## Step 4 — Step definitions → `tests/UI_Test/steps/`

Map each `Given` / `When` / `And` / `Then` to a step using the `createBdd` pattern. **Only add steps that do not already exist.**

### 4.1 Assertion steps
For every `Then` step, create a dedicated assertion method in the Page class, then call it from the step:

```typescript
// In Page class
async assertWelcomeMessageVisible() {
  await expect(this.welcomeMessage).toBeVisible();
}

// In step definition
Then('Welcome message is displayed for registered user', async ({ loginPage }) => {
  await loginPage.assertWelcomeMessageVisible();
});
```

### 4.2 Parameterize step definitions with `{string}`
Any value that could vary between test cases must be a `{string}` (or `{int}`) parameter in the step definition — never hardcoded.

| Feature file (concrete value) | Step definition (reusable) |
|-------------------------------|---------------------------|
| `Select "Sài Gòn" for "Depart from" and "Nha Trang" for "Arrive at"` | `Select {string} for "Depart from" and {string} for "Arrive at"` |
| `Select "Soft bed with air conditioner" for "Seat type"` | `Select {string} for "Seat type"` |
| `Click on "book ticket" link from {string} to {string}` | same |
| `Enter login form with email {string}, password {string}` | same |

**Rule:** If two different test cases use the same action but with different values → one parameterized step, not two separate steps.

The concrete values live only in `.feature` files. Step definitions stay generic.

### 4.3 Other conventions
- Use fixtures from `tests/UI_Test/fixture/fixtures.ts` for page instances
- Match step text exactly as written in the `.feature` file
