# GST registration demo

A React practice site for GST new registration (FORM GST REG-01, Normal Taxpayer). It follows the public
[GST user guide](https://tutorial.gst.gov.in/userguide/registration/Apply_for_Registration_Normal_Taxpayer.htm)
and is meant for testing browser automation. It is not the GST portal. Data stays in the browser (localStorage).
Never enter real details.

## Run

```bash
npm install
npm run dev        # http://127.0.0.1:5500
npm run build      # type check and production build
npm run test:e2e   # Playwright, uses the installed Google Chrome
```

## Deploy to Vercel

1. In Vercel choose **Add New > Project** and import this GitHub repository. Production branch: `main`.
2. Keep the detected settings (they come from `vercel.json`) and press **Deploy**. No environment variables are needed.

Every later push to `main` deploys again. Each browser keeps its own applications: a TRN created in one browser
does not exist in another. Keep the DEMO banner, because the site resembles a government portal.

## Demo credentials

| Where | Value |
|---|---|
| Part A, mobile OTP / email OTP | `123456` / `654321` |
| TRN login OTP | `112233` |
| Auto-populate consent OTP | `332211` |
| EVC OTP | `445566` |
| DSC PIN | `1234` |
| Aadhaar e-KYC OTP | `778899` |
| CAPTCHA | shown under the image |

OTPs, TRN, ARN and Aadhaar links also arrive in **Demo Inbox** (top right).

| PAN | What it shows |
|---|---|
| `ABCPD1234E` (or any other valid PAN) | Straight through |
| `EAFPC0077B` | Existing registrations, offer to auto-populate Part B |
| `AAAPT1111T` | Composition refused at submission (turnover) |
| `AAAPM2222M` | Composition category differs from other registrations |
| `AAAPR3333R` | Rule 14A already used in the State |
| `AAAPB4444B` | Rule 14B already used in the State |
| `AAAPS5555S` | Rule 14B, Home State GSTIN under cancellation |

E-commerce operators: `07AAACE0720B1ZA`, `33AAACE0720B1ZF`. GST practitioners: `331700000019GPC`, `071700000027GPD`.

### Switches for error cases

- File name containing `blur` or `unclear`: "may not be clearly legible" dialog. An empty file: "document is blank".
- `mapdown` in the map search: "map services are unavailable".
- Aadhaar number ending in `0000` in e-KYC: name mismatch.

## Automating it

- Tabs have `role="tab"` with their exact label; the open one has `aria-selected="true"`.
- Every field has a real label and a stable `data-field` name.
- Address fields unlock after the PIN Code is filled.
- `e2e/` has a complete application as an example.

## Known limits

- Only "Taxpayer" can be registered; the other applicant types are not built.
- PIN codes, map, jurisdictions, HSN/SAC and bank branches are small samples, not official lists.
- "Take Picture" (webcam) is not built.
- The portal's real server checks, timings and page code are not public, so they may differ.

`legacy/` holds the earlier HTML version.
