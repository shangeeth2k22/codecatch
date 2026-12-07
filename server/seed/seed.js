// Seed: makes a demo user with ready-made comparisons.
// It uses the API the same way the website does (login -> upload -> run),
// so the demo data goes through the real checks and the real similarity engine.
// Run from the server folder while the server is running:  npm run seed
import fs from "fs";
import path from "path";
import "dotenv/config";

const API = process.env.SEED_API_URL || `http://localhost:${process.env.PORT}/api`;

const DEMO = { name: "Demo User", email: "demo@codecatch.dev", password: "demo1234" };

const SAMPLES = "similarity/tests/samples";

// One comparison each. Home shows the newest first, so the LAST one here shows on top.
const SETS = [
    {
        name: "Lab 3 - Linked list",
        threshold: 50,
        files: ["original.cpp", "renamed.cpp", "reordered.cpp", "different.cpp"].map((f) => path.join(SAMPLES, f)),
    },
    {
        name: "Lab 4 - Linked list",
        threshold: 50,
        files: [path.join(SAMPLES, "Original.java"), path.join(SAMPLES, "Different.java")],
    },
    {
        name: "Lab 5 - Student marks (Python)",
        threshold: 50,
        files: ["seed/data/python-lab5.zip"],
    },
    {
        name: "Lab 5 - Student marks (Java)",
        threshold: 50,
        files: ["seed/data/java-lab5.zip"],
    },
];

// Send one request to the API and give back { status, data }
async function call(method, url, { token, json, form } = {}) {
    const headers = {};
    let body;

    if (token) headers.Authorization = `Bearer ${token}`;
    if (json) {
        headers["Content-Type"] = "application/json";
        body = JSON.stringify(json);
    }
    if (form) body = form; // fetch sets the multipart header itself

    const res = await fetch(API + url, { method, headers, body });
    const data = await res.json().catch(() => ({}));
    return { status: res.status, data };
}

async function seed() {
    console.log(`Seeding ${API} ...`);

    // 1. Log in as the demo user (make the account the first time)
    let auth = await call("POST", "/auth/login", { json: { email: DEMO.email, password: DEMO.password } });
    if (auth.status === 401) {
        auth = await call("POST", "/auth/signup", { json: DEMO });
    }
    if (!auth.data.token) {
        throw new Error(`Login failed (${auth.status}): ${auth.data.message}`);
    }
    const token = auth.data.token;

    // 2. Delete the demo user's old comparisons, so every run starts fresh
    const old = await call("GET", "/comparisons", { token });
    for (const c of old.data) {
        await call("DELETE", `/comparisons/${c._id}`, { token });
    }
    console.log(`Deleted ${old.data.length} old comparisons`);

    // 3. Upload + run each set
    for (const set of SETS) {
        const form = new FormData();
        for (const file of set.files) {
            form.append("files", new Blob([fs.readFileSync(file)]), path.basename(file));
        }

        const up = await call("POST", "/comparisons/upload", { token, form });
        if (up.status !== 201) {
            throw new Error(`${set.name}: upload failed - ${up.data.message}`);
        }

        const run = await call("POST", `/comparisons/${up.data.id}/run`, {
            token,
            json: { name: set.name, threshold: set.threshold, starterCode: set.starterCode ?? "" },
        });
        if (run.status !== 200) {
            throw new Error(`${set.name}: run failed - ${run.data.message}`);
        }

        console.log(`✓ ${set.name} (${up.data.fileCount} files)`);
    }

    console.log(`\nDone! Log in with ${DEMO.email} / ${DEMO.password}`);
}

seed().catch((err) => {
    console.error("Seed failed:", err.message);
    process.exit(1);
});