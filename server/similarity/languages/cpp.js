//clean: remove comments, #include lines and "using namespace" lines.

export function clean(code){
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

        //Empty the lines every student has (common)
        const lines = out.split("\n").map((line)=>{
            const t = line.trim();
            if(t.startsWith("#include") || t.startsWith("using namespace")){
                return "";
            }
            return line;
        });

        return lines.join("\n")
}

//C++ keywords: these stay the same in normalize (they are not names)
const KEYWORDS = new Set([
    "int", "long", "short", "char", "bool", "float", "double", "void",
  "signed", "unsigned", "auto", "const", "static", "constexpr",
  "if", "else", "for", "while", "do", "switch", "case", "default",
  "break", "continue", "return", "goto",
  "class", "struct", "enum", "union", "public", "private", "protected",
  "virtual", "override", "friend", "this", "new", "delete", "operator",
  "template", "typename", "namespace", "using", "typedef", "sizeof",
  "true", "false", "nullptr", "try", "catch", "throw", "inline",
]);

//Symbols made of 2 or 3 characters (longest first)
const OPERATORS = [
    "<<=", ">>=",
  "<<", ">>", "++", "--", "==", "!=", "<=", ">=", "&&", "||",
  "->", "::", "+=", "-=", "*=", "/=", "%=", "&=", "|=", "^=",
];

//tokenize: cut the cleaned code into tokens { text, type, line }
export function tokenize(code){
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
            const type = KEYWORDS.has(word) ? "keyword" : "name";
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
        const op = OPERATORS.find((o)=> code.startsWith(o,i));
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
