// Shared rules for C-style languages (C++ and Java).
// Both use // and /* */ comments, "..." strings and the same kind of symbols.

//removeComments: remove // and /* */ comments (keeps every "\n")
export function removeComments(code){
    let out = "";
    let i =0;

    while(i< code.length){
        const ch = code[i];
        const next = code[i+1];

        //String "..." or char '...': copy it as it is
        if( ch === '"' || ch === "'"){
            const quote = ch;
            out += ch;
            i++;
            while(i< code.length && code[i] !== quote && code[i] !== "\n"){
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

        //Line comment: skip everything until the end of the line
        if(ch === "/" && next === "/"){
            while(i< code.length && code[i] !== "\n"){
                i++;
            }
            continue;
        }

        //Block comment: skip it, but keep its "\n"s
        if(ch === "/" && next === "*"){
            out += " ";
            i += 2;
            while(i<code.length && !(code[i] === "*" && code[i+1] === "/")){
                if(code[i] === "\n"){
                    out += "\n";
                }
                i++;
            }
            i += 2;
            continue;
        }

        //Normal character: keep it
        out += ch;
        i++;
    }

    return out;
}

//emptyLines: empty every line that starts with one of the given words
export function emptyLines(code, starts){
    const lines = code.split("\n").map((line)=>{
        const t = line.trim();
        if(starts.some((s)=> t.startsWith(s))){
            return "";
        }
        return line;
    });

    return lines.join("\n");
}

//tokenizeC: cut the code into tokens { text, type, line }
//keywords = this language's keyword Set, operators = its 2-4 character symbols
export function tokenizeC(code, keywords, operators){
    const tokens = [];
    let i =0;
    let line = 1;

    while( i < code.length ){
        const ch = code[i];

        //New line: count it
        if(ch === "\n"){
            line++;
            i++;
            continue;
        }

        //Space, tab or \r: skip it
        if(ch === " " || ch === "\t" || ch === "\r"){
            i++;
            continue;
        }

        //Word: a keyword (int, for) or a name (total, main)
        if(/[A-Za-z_]/.test(ch)){
            let word = "";
            while(i < code.length && /[A-Za-z0-9_]/.test(code[i])){
                word += code[i];
                i++;
            }
            const type = keywords.has(word) ? "keyword" : "name";
            tokens.push({text : word, type , line});
            continue;
        }

        //Number: 5, 3.14, 100LL, 0xFF
        if(/[0-9]/.test(ch)){
            let num = "";
            while(i<code.length && /[0-9A-Za-z_.]/.test(code[i])){
                num += code[i];
                i++;
            }
            tokens.push({text : num, type: "number", line});
            continue;
        }

        //String "..." or char '...': one token
        if(ch === '"' || ch === "'"){
            const quote = ch;
            let str = ch;
            i++;
            while( i < code.length && code[i] !== quote && code[i] !== "\n"){
                if(code[i] === "\\"){
                    str += code[i];
                    i++;
                }
                str += code[i];
                i++;
            }
            if(code[i] === quote){
                str += quote;
                i++;
            }
            tokens.push({text : str, type : "string", line});
            continue;
        }

        //2- or 3-character symbol like << or ++
        const op = operators.find((o)=> code.startsWith(o,i));
        if(op){
            tokens.push({text : op, type : "symbol" , line});
            i += op.length;
            continue;
        }

        //Any other 1-character symbol: ( ) { } ; = + < ...
        tokens.push({text : ch, type :"symbol", line});
        i++;
    }

    return tokens;
}