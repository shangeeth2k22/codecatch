//fingerprint: cut the normalized tokens into pieces of K tokens,
//and turn each piece into one number (a hash).

export const K = 5;

//FNV-1a: turns a text into a number. Same text -> same number, always.
export function hash(text){
    let h = 2166136261; // FNV starting number
    for(let i =0; i< text.length; i++){
        h ^= text.charCodeAt(i); // mix in this character
        h = Math.imul(h , 16777619); // multiply by the FNV prime (32-bit)
    }
    return h >>> 0; // make it a positive number
}

//Returns [{ hash, startLine, endLine }], one for each piece
export function fingerprint(tokens){
    const prints =[];

    for(let i=0; i + K <= tokens.length; i++){
        const piece = tokens.slice(i , i+K); // tokens i, i+1, ... i+4
        const text = piece.map((t)=> t.text).join(" ");
    

    prints.push({
        hash : hash(text),
        startLine : piece[0].line,
        endLine: piece[K-1].line
    });
  }

return prints;

}
