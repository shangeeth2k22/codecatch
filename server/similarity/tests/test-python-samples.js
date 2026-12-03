import fs from "fs";
import { clean, tokenize } from "../languages/python.js";
import { normalize } from "../normalize.js";
import { fingerprint } from "../fingerprint.js";
import { score, matchBlocks } from "../compare.js";

const read = (name) => fs.readFileSync(`similarity/tests/samples/${name}` , "utf-8");

const prints = (code) => fingerprint(normalize(tokenize(clean(code))));

const original = prints(read("original.py"));
const others = ["renamed.py","reordered.py","different.py"];

for(const name of others){
    const other = prints(read(name));
    console.log(`original.py v d ${name}:`, score(original, other), "%");
    console.table(matchBlocks(original,other));
}