import fs from "fs";
import { clean, tokenize } from "../languages/java.js";
import { normalize } from "../normalize.js";
import { fingerprint } from "../fingerprint.js";
import { score, matchBlocks } from "../compare.js";

const read = (name) => fs.readFileSync(`similarity/tests/samples/${name}`,"utf8");

const prints = (code) => fingerprint(normalize(tokenize(clean(code))));

const original = prints(read("Original.java"));
const others = ["Renamed.java","Reordered.java","Different.java"];

for(const name of others){
    const other = prints(read(name));
    console.log(`Original vs ${name}:`, score(original,other),"%");
    console.table(matchBlocks(original,other));
}