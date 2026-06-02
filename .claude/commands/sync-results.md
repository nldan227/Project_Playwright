# /sync-results

Write Playwright test results (Pass / Fail / Pending) back to Google Sheet.

## Steps

1. Read `mcp/gsheets-config.json` to get `webAppUrl`.

2. Fetch current test cases from `webAppUrl` (GET) to build a `description → tcId` map.

3. Read `test-results/results.json` (Playwright JSON reporter output).
   - If the file doesn't exist, tell the user to run:
     `npx bddgen && npx playwright test --reporter=json,html`

4. For each spec in the results:
   - Match `spec.title` (lowercase) against the `description` map
   - `spec.ok === true` → result `"Pass"`, reason `""`
   - `spec.ok === false` → result `"Fail"`, reason = first line of the error message

5. For any TC in the sheet whose title was **not** found in results → result `"Pending"`, reason `""`.

6. POST all results to `webAppUrl`:
   ```json
   { "results": [{ "tcId": "TC01", "result": "Pass", "reason": "" }, ...] }
   ```

7. Report how many TCs were updated and list any unmatched titles.
