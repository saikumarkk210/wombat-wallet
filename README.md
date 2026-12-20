# Wombat Wallet

A shared household expense tracker with an Australian green and gold theme. Log what you spend, scan receipts and bank statement screenshots, see where the money goes by category and by person, and download a tidy Excel workbook with a Summary tab and one tab per month.

It is a single HTML file (`index.html`) built to run as a **Claude artifact**, so it works on a phone, saves to a shared database, and needs no server of your own.

> All screenshots in this repository use made-up sample data. Nothing here is real spending.

![Wombat Wallet on a desktop screen](docs/screenshots/01-dashboard-desktop.png)

---

## Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [How to run it](#how-to-run-it)
- [Using the app](#using-the-app)
- [Scanning receipts, lists and statements](#scanning-receipts-lists-and-statements)
- [The Excel export](#the-excel-export)
- [How it works](#how-it-works)
- [Data model](#data-model)
- [Customising](#customising)
- [Project layout](#project-layout)
- [Development notes](#development-notes)
- [Known limitations](#known-limitations)
- [Troubleshooting](#troubleshooting)
- [Privacy](#privacy)
- [License](#license)

---

## Features

**Logging**
- Quick add form: name, category, cost, currency (default AUD), paid by, card, and date (defaults to today).
- Every dropdown has a default (the first item in its list) and the lists are editable in the app.
- Add expenses for **previous months** by changing the date. A hint under the date shows which month it counts toward, and there is a one tap **Yesterday** button.
- **Edit or delete** any saved entry (pencil and bin icons). Deleting asks for a second tap to confirm.
- **Name autocomplete** from your own history: type "Fre" and get Fresh Market, with the category, person, card and currency filled in from last time.
- **Category prediction** as you type, based on your past entries, with a Claude fallback for names it has never seen.

**Analytics**
- Spending by category with colour coded bars, percentage share and entry counts, for any month, any Australian financial year (1 July to 30 June), or all time.
- **Tap a category** to open the list of its expenses, most expensive first. Tap an expense to edit it.
- **Who paid** split between the people in your household, plus a month by month view when you look at a whole year.
- Income and savings for each month, with savings rate.
- Multiple currencies are kept separate (switch with the currency chips), never silently added together.

**Scanning**
- Upload screenshots or photos of a **list of expenses** (for example from a notes app), a **bank or card statement**, or **receipts**.
- Claude reads each row. Anything unclear (a missing amount, a category that could be two things, someone's initials it does not know) becomes a small **popup question** before anything is saved.
- Choose whether undated rows are filed under the month only, or ask you for each date.
- Nothing is added until you approve it.

**Export**
- One tap download of an `.xlsx` workbook: a Summary tab and a tab per month, with live formulas.

**Everything else**
- Works on iPhone and desktop, light and dark mode, safe area aware.
- Shared between people (for example two partners) through the artifact's sharing settings.

---

## Screenshots

### Dashboard

| Light | Dark |
|---|---|
| ![Dashboard, light theme](docs/screenshots/01-dashboard-desktop.png) | ![Dashboard, dark theme](docs/screenshots/02-dashboard-dark.png) |

### On a phone

| Add an expense | Spending breakdown |
|---|---|
| <img src="docs/screenshots/07-mobile-top.png" width="320" alt="Mobile, top of the page"> | <img src="docs/screenshots/08-mobile-breakdown.png" width="320" alt="Mobile, spending breakdown"> |

### Tap a category to see its expenses

Expenses inside a category are sorted from the most expensive down. Tap one to edit it.

![Category drill down](docs/screenshots/03-category-drilldown.png)

### Autocomplete and category prediction

![Name autocomplete](docs/screenshots/04-autocomplete.png)

### Whole year view with who paid and month by month

![Per person and month by month](docs/screenshots/05-per-person-fy.png)

### Edit an entry

![Edit dialog](docs/screenshots/06-edit-dialog.png)

### Scanning an image

The example input used below is [`docs/sample-input-list.png`](docs/sample-input-list.png), a notes app style list where each row has a name, a person's initials and an amount.

| 1. Choose the type and options | 2. Answer questions about unclear rows |
|---|---|
| <img src="docs/screenshots/09-scan-setup.png" width="320" alt="Scan setup"> | <img src="docs/screenshots/10-scan-question.png" width="320" alt="A popup question about a row"> |

| 3. Another question (who is "ALX"?) | 4. Review and add |
|---|---|
| <img src="docs/screenshots/10b-scan-question-payer.png" width="320" alt="Question about who paid"> | <img src="docs/screenshots/11-scan-review.png" width="320" alt="Review list before adding"> |

### The Excel export

Summary tab: income, expenses and savings by month, then spending by category and by person.

![Spreadsheet summary tab](docs/screenshots/12-spreadsheet-summary.png)

A month tab: every expense on the left, live analytics on the right.

![Spreadsheet month tab](docs/screenshots/13-spreadsheet-month.png)

A complete sample workbook is in [`docs/sample-export.xlsx`](docs/sample-export.xlsx).

---

## How to run it

Wombat Wallet is written for the **Claude artifacts runtime**. That runtime supplies four things the app needs, and they are not available on an ordinary web server:

| Capability | Used for |
|---|---|
| `db` | Shared, live database for expenses, income and the dropdown lists |
| `user` | Finding out whether the viewer is allowed to write, so read only viewers get a banner instead of broken buttons |
| `downloads` | Offering the generated `.xlsx` file for saving |
| `sample` (with `images`) | Claude reading scanned images and suggesting categories |

### Option A: publish it as a Claude artifact (recommended)

1. Open a conversation in Claude where artifacts are available.
2. Attach `index.html` and ask something like:

   > Publish this file as an artifact, exactly as it is. Declare the capabilities `db`, `user`, `downloads` and `sample` with `images: true`.

3. Open the artifact link. Add it to your sidebar (pin it) for easy access.
4. To share it with another person, use the artifact's **Share** menu and give them **Contributor** access. Viewers can read but not add or change expenses.
5. To update later, change `index.html` and ask Claude to republish it to the same artifact. Your data is stored separately from the page, so updating the page never deletes expenses.

### Option B: open the file locally (limited)

Opening `index.html` in a browser shows the interface, but with no runtime the page reports that saving is not available and the form is disabled. That is expected.

To see the whole app working locally with fake data, the screenshot tool injects a small stand in for the runtime. See [Development notes](#development-notes).

---

## Using the app

**Add an expense.** Type a name. Suggestions from your history appear, and the category is predicted for you. Enter the cost, check who paid and which card, pick the date if it is not today, and tap **Add expense**.

**Log a past month.** Change the date. The hint under it says which month it will count toward. After adding, the page jumps to that month so you can see it.

**Choose what you are looking at.** The dropdown at the top of the breakdown has the last twelve months, each financial year, and all time. If you use more than one currency, chips appear to switch between them.

**Record income.** Pick a month, type the income in the yellow box and save it. Savings and savings rate appear straight away. Income is stored in the database and fills in the downloaded Summary tab.

**Edit the dropdowns.** Open **Edit dropdown lists** at the bottom. One item per line, and the first line in each list is the default. Currencies must be three letter codes such as `AUD`.

**Download the spreadsheet.** Tap **Download spreadsheet** at the top, then confirm the save.

---

## Scanning receipts, lists and statements

Tap **Scan receipts or statement** next to the form.

### 1. Choose what the image is

| Type | Best for | Behaviour |
|---|---|---|
| **List** | A notes app or spreadsheet screenshot with names, initials and amounts | One expense per line with an amount. Headings give the month. Total lines are skipped. |
| **Statement** | A bank or card statement screenshot | Purchases, bills and fees only. Deposits, refunds and transfers between your own accounts are left out. |
| **Receipts** | Photos of shopping receipts | One expense per receipt, using the final total. |

Add up to 12 images. For a PDF statement, screenshot each page, because the scanner reads images only.

### 2. Say who paid and with what

- **Paid by: read the initials in the image** matches initials such as `AB` or `JS` to people in your list. Initials it cannot match become a popup question, and it remembers your answer until the page is reloaded.
- **Paid by: all paid by one person** applies one person to every row.
- **Card or account** is chosen once and applies to every row (the first card in your list is the default).
- **Currency** is chosen once, unless the image clearly shows a different one.

### 3. Say what to do about dates

- If a row shows its own date (for example `19 Oct` or `10/19`), that date is used, and the date text is removed from the name. Ambiguous dates are read as day/month, the Australian way, unless a number above 12 shows otherwise.
- **If a row has no date**:
  - **Use the month only** files it under the 1st of the month named in the image (for example a heading reading "October 2026"), or the month you pick in the **Month for undated rows** dropdown. Good when you only care about monthly totals.
  - **Ask me for the date on each row** shows a popup for every undated row. Good for receipts where the exact day matters.

### 4. Review

Claude's reading is turned into a list. Each row shows its category, date (or month), person and amount.

- Untick a row to leave it out.
- Tap a row to change anything about it.
- Rows with a question show a yellow **Needs a check** flag, and the popups walk you through them one at a time.
- Rows that look like something you already logged, or like a repeat within the same scan, are unticked with a **Possible repeat** flag.
- Only when every question is answered does the button change to **Add N expenses**.

### Good to know

- Long screenshots are cut into overlapping slices so small text stays readable, and rows repeated in the overlap are merged.
- Categories are filled in from your own history first, so recurring merchants stop asking.
- The scan runs through Claude on the viewer's own usage. The first time, Claude asks the viewer for permission. If they decline, the scan stops with a message and expenses can still be added with the form.
- Read accuracy depends on image quality, which is why the review step is not optional.

---

## The Excel export

The download is built in the browser with [`xlsx-js-style`](https://www.npmjs.com/package/xlsx-js-style), so cell styling works (a plain `xlsx` build would ignore it). If that script fails to load, a plain build from cdnjs is used as a fallback and the file downloads without styling.

**Summary tab** (one block per currency)
- *Income and savings*: a row per month with a link to that month's tab, an income cell (yellow, yours to edit), expenses (a formula that sums the month tab), savings and savings rate. Months where income is blank are left out of the savings total.
- *Spending by category*: a matrix with a column per month, a total and a share.
- *Spending by person*: the same matrix by who paid.

**Month tabs** (named like `Nov 2026`)
- Left: every expense for the month (date, expense, category, cost, currency, paid by, card).
- Right: analytics by category, by person and by card, as `SUMIFS` formulas over the table. Add a new row under the table and the analytics update.

Formulas carry cached values, so the numbers show in viewers that do not recalculate. The workbook structure was checked by recalculating it in LibreOffice and comparing every formula result with the values written by the app.

---

## How it works

### Single file, no build step

Everything lives in `index.html`: markup, CSS, and one script. The only external things it loads are Google Fonts and the spreadsheet library from a CDN.

### State and rendering

The script keeps plain in memory state (entries, income, lists, current period and currency) and re-renders sections from it whenever a database snapshot arrives. The database is subscribed once, so changes made by another person appear live.

### Theming

Colours are CSS custom properties on `:root`, with a dark set under `prefers-color-scheme: dark` (and an explicit `data-theme` override). The palette is an Australian green and gold, with landscape colours for the category bars. Safe area insets are respected for iPhones.

### Category prediction

1. Look for the same or a similar name in your history and take the category you used most for it.
2. Otherwise compare the individual words in the name with your past entries, and only suggest a category if at least 60% of the matching entries agree.
3. Otherwise, when you leave the name field, ask Claude (a fast, small model) to choose from your category list. The answer is accepted only if it is exactly one of your categories.

If you choose a category yourself, the app stops guessing for that entry.

### The scan pipeline

`prepare` (resize, or slice into about 1.1 megapixel parts with 20% overlap) then `buildPrompt` (one prompt per image type, with your category list, today's date, and the JSON shape expected) then `sample.json` (Claude reads the image) then `cleanRows` (validates every field, fills categories from history, maps initials to people, applies the date rules) then `markDuplicates` then the review and question popups then `addStaged` (writes in batches of five).

Model output is never trusted: names are trimmed and length limited, amounts and dates are validated, categories must be in your list, and questions are limited to known fields.

---

## Data model

Three collections in the artifact database.

**`expenses`** (one document per expense)

| Field | Type | Example |
|---|---|---|
| `name` | string | `"Fresh Market"` |
| `category` | string | `"Groceries"` |
| `cost` | number | `128.35` |
| `currency` | string | `"AUD"` |
| `paidBy` | string | `"Sam"` |
| `card` | string | `"Debit card"` |
| `date` | string `YYYY-MM-DD` | `"2026-11-03"` |
| `createdAt` | number (ms) | `1793500000000` |

**`income`** (document id `YYYY-MM_CUR`, for example `2026-11_AUD`)

| Field | Type |
|---|---|
| `month` | `"2026-11"` |
| `currency` | `"AUD"` |
| `amount` | number |
| `updatedAt` | number (ms) |

**`settings/lists`** (a single document)

| Field | Type |
|---|---|
| `categories`, `people`, `cards`, `currencies` | arrays of strings |
| `updatedAt` | number (ms) |

Rules in use are the artifact defaults: viewers can read, contributors and above can write. The database allows about 25,000 documents, which is many years of household spending.

---

## Customising

All of these are near the top of the script in `index.html`.

- **Default lists** (`DEFAULTS`): categories, people, cards and currencies used before anyone edits the lists in the app. Replace the sample names with your own.
- **Initials mapping** (`tagMap`): maps initials seen in scanned lists to people, for example `{ ab: 'Alex', js: 'Jordan' }` (it ships empty). Edit it to match the people in your lists. A person whose name equals the initials text (for example `Sam` and the text `SAM`) matches automatically.
- **Colours**: the `--brand`, `--gold`, `--banner` and `--c1` to `--c8` tokens in the CSS.
- **Financial year**: `fyOf` treats July to June as one year. Change it if your year runs differently.
- **Currency formatting**: `money()` formats with the `en-AU` locale.
- **Name and header**: the `<title>`, the `<h1>`, and the workbook title in `buildWorkbook`.

---

## Project layout

```
wombat-wallet/
├── index.html                   The whole app
├── README.md                    This file
├── LICENSE                      MIT
├── .gitignore
├── docs/
│   ├── screenshots/             Images used in this README
│   ├── sample-input-list.png    Example image for the scanner
│   └── sample-export.xlsx       Example workbook made from the sample data
└── tools/
    └── screenshots/
        ├── shoot.js             Regenerates the screenshots with sample data
        ├── sample-list.png      The image fed to the scanner in the screenshots
        └── package.json
```

---

## Development notes

### Regenerating the screenshots

The screenshots are produced by driving the real `index.html` in a headless browser, with a small stand in for the Claude runtime (an in memory database, a fake scanner that returns canned rows, and a download hook that captures the workbook).

```bash
cd tools/screenshots
npm install
npx playwright install chromium   # first time only
npm run screenshots
```

This rewrites everything in `docs/screenshots/` and `docs/sample-export.xlsx`. The clock is fixed to 22 November 2026 so the images are stable. The two spreadsheet images are crops of the sample workbook opened in LibreOffice and exported to PDF, which is a manual step.

The same stand in is a handy starting point for trying changes without publishing: copy the `stub` function from `shoot.js`, inject it with `page.addInitScript`, and open the page.

### Checks worth repeating after changes

- **Workbook formulas.** Build a workbook from sample entries, recalculate it with LibreOffice, and compare every formula cell with the cached value the app wrote.
- **Phone and desktop widths.** The layout has a breakpoint at 640 px (header) and 700 px (sheets become centred dialogs).
- **Hidden panels.** The scan sheet and popups use the `hidden` attribute. The stylesheet starts with `[hidden] { display: none !important; }` because panels with their own `display` rule would otherwise stay visible and cover the page.

---

## Known limitations

- Needs the Claude artifacts runtime for saving, sharing, scanning and downloads (see [How to run it](#how-to-run-it)).
- Scanning reads **images only**, not PDFs.
- Scanning needs the viewer to allow Claude access on first use, and it counts against their own Claude usage.
- Amounts in different currencies are never converted or combined.
- The spreadsheet is generated fresh on each download. Income typed into an old download is not read back, so enter income in the app instead.
- There is no live sync to Google Sheets (it would need a connector and is not built).
- Checked in a headless Chromium browser at phone and desktop widths, and used in the Claude app on iPhone and on a desktop. Other browsers and the Android app have not been tried.

---

## Troubleshooting

**The page is blank or dark.** A stylesheet problem can leave the scan and edit panels showing over the page. Make sure the `[hidden] { display: none !important; }` rule near the top of the stylesheet is still there.

**"Saving isn't available in this view."** The page was opened without the Claude runtime (for example from a file or an ordinary web server). Open it from its artifact link in Claude.

**"You can view this ledger but not change it."** The viewer has view access only. Give them Contributor access from the artifact's Share menu.

**A person cannot find it in their Artifacts list.** Artifacts shared with someone often do not appear in their own list. Send them the link directly.

**Scan button is missing.** The scan button only appears when the runtime reports image support. Check that the artifact declares the `sample` capability with `images: true`.

**Paid by starts on the wrong person.** The first line of the Paid by list is the default. Reorder the list under **Edit dropdown lists**.

---

## Privacy

- Expenses are stored in the artifact's database and are visible to the people the artifact is shared with, and nobody else.
- When you scan, the images are sent to Claude to be read, using the viewer's own account. They are not stored by the app.
- Do not commit exports of real spending to a public repository. The sample files in `docs/` contain made up data only.
- The code ships with generic defaults (`Me` and `Partner`, and an empty `tagMap`). If you publish a fork, keep real names, initials and card names out of `DEFAULTS` and `tagMap`.

---

## License

MIT. See [LICENSE](LICENSE).
