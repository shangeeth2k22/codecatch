import fs from "fs";
import { clean, tokenize } from "../languages/cpp.js";
import { normalize } from "../normalize.js";
import { fingerprint } from "../fingerprint.js";
import { score, matchBlocks } from "../compare.js";

const read = (name) => fs.readFileSync(`similarity/tests/samples/${name}`, "utf-8");

const prints = (code) => fingerprint(normalize(tokenize(clean(code))));

const original = prints(read("original.cpp"));
const others = ["renamed.cpp","reordered.cpp","different.cpp"];

for(const name of others){
    const other = prints(read(name));
    console.log(`original vs ${name}:`, score(original,other),"%");
    console.table(matchBlocks(original,other));
}