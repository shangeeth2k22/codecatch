import fs from "fs";
import { getPrints, getStarterSet } from "../engine.js";
import { score } from "../compare.js";

const dir = "similarity/tests/samples/";
const read = (name) => fs.readFileSync(dir + name, "utf-8");

const tests = [
    [ "cpp" , "original.cpp" , "renamed.cpp"],
    ["java", "Original.java", "Renamed.java"],
    ["python", "original.py", "renamed.py"]
];

for(const [lang, a, b] of tests){
    const printsA  = getPrints(read(a), lang);
    const printsB = getPrints(read(b), lang);
    console.log(`${lang}: ${score(printsA,printsB, new Set())}%`);
}

// Starter code = the whole original file -> nothing is left to match
const starter = getStarterSet(read("original.cpp") , "cpp");
const a = getPrints(read("original.cpp") , "cpp");
const b = getPrints(read("renamed.cpp"), "cpp");
console.log(`cpp with starter: ${score(a,b,starter)}%`);
console.log(`empty starter size: ${getStarterSet("  ", "cpp").size}`);