# CodeCatch

**Catch copied code in student assignments.** Upload a class's C++, Java or Python files, and CodeCatch shows which students copied from each other, even when they renamed variables, changed comments or moved functions around.

🔗 **Live demo:** https://codecatch-app.vercel.app

| Demo login | |
|---|---|
| Email | `demo@codecatch.dev` |
| Password | `demo1234` |

The demo account already has 4 ready-made comparisons (C++, Java and Python labs), so you can explore without uploading anything.

![Report page](docs/screenshots/report.png)

---

## Features

- **Upload a ZIP or many files**: C++, Java or Python. The language is detected automatically, and non-code files are skipped.
- **Smart matching**: finds copies even after variables are renamed, comments are added or functions are reordered.
- **Copy groups**: students who copied from each other are grouped together (A copied B, B copied C → one group).
- **Change the threshold anytime**: pick what % counts as "suspicious". The report regroups instantly, with no re-checking.
- **Ignore starter code**: paste the lecturer's template so shared code doesn't cause false alarms.
- **Side-by-side view**: two files next to each other with the matching lines highlighted. Jump between matches with Previous / Next.
- **All pairs**: every pair's score with search, a red/green filter and pages, plus a *By file* view (each file's best match).
- **Score chart**: how many pairs fall in each 10% band.
- **PDF report**: download a formal printable report.
- **Login**: email + password, or Google.
- **Works on phones**: on small screens the side-by-side view shows one match at a time.

---

## Screenshots

| Home | New comparison |
|---|---|
| ![Home](docs/screenshots/home.png) | ![New comparison](docs/screenshots/new-comparison.png) |

| Side-by-side (matching lines highlighted) | All pairs |
|---|---|
| ![Side-by-side](docs/screenshots/side-by-side.png) | ![All pairs](docs/screenshots/all-pairs.png) |

| By file | Login |
|---|---|
| ![By file](docs/screenshots/by-file.png) | ![Login](docs/screenshots/login.png) |

**On a phone**

| Home | Report | Match view |
|---|---|---|
| <img src="docs/screenshots/phone-home.png" width="230"> | <img src="docs/screenshots/phone-report.png" width="230"> | <img src="docs/screenshots/phone-match.png" width="230"> |

---

## How the similarity check works

The checking engine is written from scratch (no plagiarism library). Each file goes through 5 steps:

1. **Clean**: remove comments and `#include` / `import` lines. Line numbers are kept so matches can be highlighted later.
2. **Tokenize**: split the code into tokens (`for`, `(`, `i`, `=`, `0` …), each with its line number. Python's indentation becomes `INDENT` / `DEDENT` tokens.
3. **Normalize**: every name becomes `V`, every number `N`, every string `S`. So `int total = marks + 5;` and `int sum = score + 5;` both become `int V = V + N ;`. **This is why renaming variables doesn't fool it.**
4. **Fingerprint**: cut the tokens into overlapping 5-token pieces and turn each piece into a number (FNV-1a hash). Starter-code pieces are removed.
5. **Compare**: similarity = shared pieces ÷ all different pieces × 100 (Jaccard index).

Then:
- Every pair of files is scored (n files → n(n−1)/2 pairs).
- Pairs above the threshold are joined into **copy groups** with union-find.
- When you open a pair, the matching **line blocks** are worked out for highlighting.

**Results on the test files (linked list lab):**

| Compared with the original | Score |
|---|---|
| Same code, variables renamed + new comments | **100%** |
| Functions moved around + renamed | **90%** |
| A different student's own solution | **11%** |

---

## Tech stack

| Part | Tools |
|---|---|
| Frontend | React (Vite), React Router, Tailwind CSS v4, Axios, jsPDF, @react-oauth/google |
| Backend | Node.js, Express (ES modules), Multer, adm-zip, JWT, bcrypt, google-auth-library, helmet, express-rate-limit |
| Database | MongoDB Atlas + Mongoose |
| Hosting | Vercel (website + API) |

---

## Run it on your computer

You need **Node.js 18+** and a **MongoDB** database (MongoDB Atlas free tier works).

**1. Clone**
```bash
git clone https://github.com/shangeeth2k22/codecatch.git
cd codecatch
```

**2. Server**
```bash
cd server
npm install
```
Make `server/.env`:
```
PORT=5000
MONGO_URI=your-mongodb-connection-string
JWT_SECRET=any-long-random-text
CLIENT_URL=http://localhost:5173
GOOGLE_CLIENT_ID=your-google-oauth-client-id
```
```bash
npm run dev
```

**3. Client** (in a second terminal)
```bash
cd client
npm install
```
Make `client/.env`:
```
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=your-google-oauth-client-id
```
```bash
npm run dev
```
Open http://localhost:5173

**4. Demo data (optional)**: with the server running, in a third terminal:
```bash
cd server
npm run seed
```
This makes the demo user (`demo@codecatch.dev` / `demo1234`) with 4 comparisons.

> Google login is optional. Without a Google Client ID, email + password login still works.

---

## API

All routes start with `/api`. 🔒 = needs a login token.

| Method | Route | What it does |
|---|---|---|
| POST | `/auth/signup`, `/auth/login`, `/auth/google` | Make an account / log in → token |
| GET | `/auth/me` 🔒 | The logged-in user |
| POST | `/comparisons/upload` 🔒 | Upload a ZIP or files → draft |
| POST | `/comparisons/:id/run` 🔒 | Run the check on a draft |
| GET | `/comparisons` 🔒 | My comparisons (Home) |
| GET | `/comparisons/:id` 🔒 | Report: groups, clean files, chart |
| PATCH | `/comparisons/:id/threshold` 🔒 | Change the threshold |
| GET | `/comparisons/:id/pairs` 🔒 | All pairs (page, search, filter) |
| GET | `/comparisons/:id/files` 🔒 | Each file's best match |
| DELETE | `/comparisons/:id` 🔒 | Delete a comparison |
| GET | `/pairs/:id` 🔒 | Two files + matching line blocks |

Users can only see and change **their own** comparisons.

---

## Limits

- One upload: **max 4 MB** (Vercel's limit), up to **200 code files**, at least 2
- One code file: max 1 MB
- One language per comparison
- An upload that is never compared is deleted after 1 hour
- Login: 10 tries per 15 minutes

---

## Folder structure

```
codecatch/
├── client/src/
│   ├── pages/        Login, Signup, Home, NewComparison, Report, AllPairs, SideBySide, Privacy
│   ├── components/   TopBar, Logo, Spinner, ThresholdSlider, ProtectedRoute
│   ├── context/      AuthContext
│   ├── api/          axios setup
│   └── utils/        PDF report, dates, language names
└── server/
    ├── models/       User, Comparison, CodeFile, Pair
    ├── routes/ + controllers/
    ├── middleware/   protect, upload, ownComparison
    ├── services/     unzip, labels, grouping, report
    ├── similarity/   languages (cpp, java, python), normalize, fingerprint, compare, engine
    └── seed/         demo data
```

---

## Author

**B. Shangeeth**, Computer Engineering undergraduate · [GitHub](https://github.com/shangeeth2k22)
