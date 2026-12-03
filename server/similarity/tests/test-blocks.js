import { clean, tokenize } from "../languages/cpp.js";
import { normalize } from "../normalize.js";
import { fingerprint } from "../fingerprint.js";
import { score, matchBlocks } from "../compare.js";

const prints = (code) => fingerprint(normalize(tokenize(clean(code))));

// Kamal: add first, then multiply
const kamal = `int add(int a, int b) {
    return a + b;
}

int mul(int a, int b) {
    int r = a * b;
    return r;
}`;

// Nimal: same 2 functions, swapped, renamed, with a comment
const nimal = `// my own work :)
int times(int x, int y) {
    int ans = x * y;
    return ans;
}

int plus(int x, int y) {
    return x + y;
}`;

const a = prints(kamal);
const b = prints(nimal);

console.log("Score:", score(a,b), "%");
console.table(matchBlocks(a,b));