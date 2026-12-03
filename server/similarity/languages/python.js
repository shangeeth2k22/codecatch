import { emptyLines } from "./cStyle.js";

//removeComments: remove # comments and """docstrings""".
//Every "\n" is kept, so line numbers never change.
function removeComments(code){
    let out = "";
    let i = 0;

    while(i < code.length){
        const ch = code[i];

        ///Triple-quoted string (docstring): skip it, but keep its "\n"s
        if((ch === '"' || ch === "'") && code.startsWith(ch.repeat(3),i)){
            const end = ch.repeat(3);
            i += 3;
            while(i < code.length && !code.startsWith(end , i)){
                if(code[i] === "\n"){
                    out += "\n";
                }
                i++;
            }
            i += 3;
            continue;
        }

        //Normal string "..." or '...': copy it as it is
        if(ch === '"' || ch === "'"){
            const quote = ch;
            out += ch;
            i++;
            while(i < code.length && code[i] !== quote && code[i]!== "\n"){
                if(code[i] === "\\"){
                    out += code[i];
                    i++;
                }
                out += code[i];
                i++;
            }
            if(code[i] === quote){
                out += quote;
                i++;
            }
            continue;
        }

        // # comment: skip everything until the end of the line
        if(ch === "#"){
            while(i < code.length && code[i] !== "\n"){
                i++;
            }
            continue;
        }

        // Normal character: keep it
        out += ch;
        i++;
    }

    return out;
}

// clean: remove comments, docstrings, and import / from lines
export function clean(code){
    const noComments = removeComments(code);
    return emptyLines(noComments, ["import ", "from "]);
}