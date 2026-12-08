# Test results — Emily Wilson Sales Dashboard

SkillNexa Job ID: `vcJuT2KW9Fp4Ng8eRBtY`

## Verification summary

The project was built locally, tested against a disposable copy of the SQLite database, pushed to GitHub, and deployed to Vercel. Results below distinguish direct command output from checks reported by the developer.

| Check | Expected result | Actual result | Status | Evidence |
|---|---|---|---|---|
| Inspect client design references | Desktop 1440, tablet 768, mobile 390 supplied | Reference PNGs inspected; 1440×900, 768×1000, 390×1120 | PASS (source inspection) | `design-references/` |
| Inspect original transaction dataset | 24 unique records | Original seed dataset contains 24 transactions | PASS (data inspection) | `api/sales.sqlite` |
| Initial fixture metrics | Revenue ₹1,36,400; transactions 24; pending 4; average paid order ₹8,525.00 | Live Vercel fixture dashboard displays these values | PASS | Vercel preview |
| Functional dashboard scenarios 1–8 | StatCard filtering, search, combined filters, sorting, reset and pagination | Developer reports all eight scenarios passed locally | PASS (developer-reported) | Local browser verification |
| Responsive layouts | Desktop 1440×900, tablet 768×1000, mobile 390×1120 | Developer reports all three viewport checks passed | PASS (developer-reported) | Local browser verification |
| API GET metrics | Return metrics from test database | Port 8766 returned revenue 142134, transactions 26, pending 4, average 7896.33 | PASS | PowerShell output |
| API POST event | New valid event returns HTTP 201 | `TX-TEST-01` (Willow Office, ₹4,500, Paid, Online) inserted successfully | PASS | PowerShell output |
| Duplicate transaction ID | Duplicate ID returns HTTP 409 | Reposting `TX-TEST-01` returned 409 Conflict | PASS | PowerShell output |
| Frontend-to-API integration | Dashboard fetches test API data | Developer confirmed frontend displayed updated test API data after starting both servers | PASS (developer-confirmed) | Local browser verification |
| TypeScript/Vite production build | `npm run build` succeeds | `tsc --noEmit && vite build`; 31 modules transformed; build completed in 912 ms | PASS | PowerShell build output |
| Vercel deployment | Public fixture-mode preview loads | Deployed successfully; header shows “Preview data · fixture mode”; 24 transactions and fixture metrics render | PASS | https://emily-wilson-sales-dashboard.vercel.app |
| GitHub repository | Source committed to remote repository | Public repository on `main`; commit visible in GitHub | PASS | https://github.com/mailsend ramesh/Emily-Wilson-Sales-Dashboard |
| Chrome/Firefox cross-browser coverage | Verify both browsers at all target sizes | Full Chrome/Firefox matrix and version records not supplied | NOT FULLY VERIFIED | — |
| Keyboard/accessibility audit | Keyboard operation and focus behavior audited | Semantic controls/focus styles are implemented; formal audit not supplied | NOT FULLY VERIFIED | — |

## Test isolation and data integrity

- The POST and duplicate-ID tests were run against a disposable `api_test` copy on port 8766.
- The test event was not added to the original fixture dataset. Therefore the public Vercel fixture-mode deployment correctly shows the original 24 transactions, not the 26 rows in the disposable API test database.
- Do not deploy the local `127.0.0.1` API URL. Vercel's public deployment uses fixture mode because the local API is not publicly reachable.

## Remaining limitations

- A complete Chrome and Firefox cross-browser test matrix has not been documented.
- A formal keyboard/accessibility audit has not been documented.
- Google Drive submission-folder URL remains to be added if required by the client.

