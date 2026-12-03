import fs from "fs";
import { clean, tokenize } from "../languages/cpp.js";
import { normalize } from "../normalize.js";

//Read a sample file, then clean -> tokenize -> normalize -> join into one text
function toText(fileName){
    const code = fs.readFileSync(`similarity/tests/samples/${fileName}`, "utf8");
    const tokens = normalize(tokenize(clean(code)));
    console.log(fileName , "->" , tokens.length, "tokens");
    return tokens.map((t) => t.text).join(" ");
}

const original = toText("original.cpp");
const renamed = toText("renamed.cpp");
const different = toText("different.cpp");

console.log("");
console.log("original = renamed ? ", original === renamed);
console.log("original = different ? ", original === different);