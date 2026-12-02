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
