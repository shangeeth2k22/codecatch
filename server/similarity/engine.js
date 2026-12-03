import * as cpp from "./languages/cpp.js";
import * as java from "./languages/java.js";
import * as python from "./languages/python.js";
import { normalize } from "./normalize.js";
import { fingerprint } from "./fingerprint.js";

//"cpp" -> cpp.js rules, "java" -> java.js rules, ...
const LANGUAGES = { cpp , java , python};

export function getPrints(code , language){
    const rules = LANGUAGES[language];
    if(!rules){
        throw new Error(`Unknown language ${language}`);
    }

    const tokens = rules.tokenize(rules.clean(code));
    return fingerprint(normalize(tokens));
}

//Starter code -> a Set of its hashes (empty Set if there's no starter code)
export function getStarterSet(starterCode, language){
    if(!starterCode || !starterCode.trim()){
        return new Set();
    }
    return new Set(getPrints(starterCode , language).map((p)=> p.hash));
}