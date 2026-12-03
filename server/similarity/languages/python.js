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

const KEYWORDS = new Set([
  "False", "None", "True", "and", "as", "assert", "async", "await",
  "break", "class", "continue", "def", "del", "elif", "else", "except",
  "finally", "for", "from", "global", "if", "import", "in", "is",
  "lambda", "nonlocal", "not", "or", "pass", "raise", "return",
  "try", "while", "with", "yield",
]);

const OPERATORS = [
  "**=", "//=", ">>=", "<<=",
  "**", "//", "==", "!=", "<=", ">=", "<<", ">>", "->", ":=",
  "+=", "-=", "*=", "/=", "%=", "&=", "|=", "^=",
];

//tokenize: cut the cleaned code into tokens { text, type, line }
// Python has no { } or ;, so we add INDENT, DEDENT and NEWLINE tokens
export function tokenize(code){
    const tokens = [];
    const indents = [0];
    let depth = 0;
    let atLineStart = true;
    let lineHasCode = false;
    let i = 0;
    let line = 1;

    //add a normal token (and remember this line has real code)
    const add = (text, type) => {
        tokens.push({text,type,line});
        lineHasCode =true;
    };

    while(i < code.length){
        const ch = code[i];

        //Start of a line: measure the indentation
        if(atLineStart){
            let width = 0;
            while(code[i] === " " || code[i] === "\t"){
                width += code[i] === "\t" ? 4 : 1;
                i++;
            }
            atLineStart = false;

            //Empty line: its indentation means nothing
            if(i >= code.length || code[i] === "\n" || code[i] === "\r"){
                continue;
            }

            if( width > indents[indents.length - 1]){
                indents.push(width);
                tokens.push({text : "INDENT" , type : "symbol" , line});
            }

            while(width < indents[indents.length -1]){
                indents.pop();
                tokens.push({text : "DEDENT" , type : "symbol" , line});
            }
            continue;
        }

        // End of a line
        if(ch === "\n"){
            if(lineHasCode && depth === 0){
                tokens.push({text : "NEWLINE" , type : "symbol", line});
                lineHasCode = false;
            }
            line++;
            i++;
            atLineStart = depth === 0;
            continue;
        }

        //Spaces in the middle of a line: skip
        if(ch === " " || ch === "\t" || ch === "\r"){
            i++;
            continue;
        }

        //Word: keyword or name
        if(/[A-Za-z_]/.test(ch)){
            let word = "";
            while( i < code.length && /[A-Za-z0-9_]/.test(code[i])){
                word += code[i];
                i++;
            }
            add(word, KEYWORDS.has(word) ? "keyword" : "name");
            continue;
        }

        //Number
        if(/[0-9]/.test(ch)){
            let num = "";
            while(i < code.length && /[0-9A-Za-z_.]/.test(code[i])){
                num += code[i];
                i++;
            }
            add(num , "number");
            continue;
        }

        //String "..." or '...'
        if( ch === "'" || ch === '"'){
            const quote = ch;
            let str = ch;
            i++;
            while(i < code.length && code[i] !== quote && code[i] !== "\n"){
                if(code[i] === "\\"){
                    str += code[i];
                    i++;
                }
                str += code[i];
                i++;
            }
            if(code[i]===quote){
                str += quote;
                i++;
            }
            add(str, "string");
            continue;
        }

        //Brackets : count how many are open
        if("([{".includes(ch)){
            depth++;
        }
        if(")]}".includes(ch) && depth > 0){
            depth--;
        }

        //Symbols: longest first, then 1 character
        const op = OPERATORS.find((o)=> code.startsWith(o , i));
        if(op){
            add(op, "symbol");
            i += op.length;
            continue;
        }
        add(ch , "symbol");
        i++;
    }

    //End of the file: close the last line and every open block
    if(lineHasCode){
        tokens.push({text: "NEWLINE" , type : "symbol" , line});
    }
    while(indents.length > 1){
        indents.pop();
        tokens.push({text : "DEDENT", type : "symbol", line});
    }

    return tokens;

}