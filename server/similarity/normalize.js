//normalize: hide the parts a copier can easily change
//names -> V, numbers -> N, strings/chars -> S
//keywords and symbols stay the same

export function normalize(tokens){
    return tokens.map((token) => {
        let text = token.text;

        if(token.type === "name"){
            text = "V";
        }
        else if(token.type === "number"){
            text = "N";
        }
        else if(token.type === "string"){
            text = "S";
        }

        return {text, line : token.line};
    });
}