import { clean, tokenize } from "../languages/cpp.js";
import { normalize } from "../normalize.js";

//Kamal's code and Nimal's copy (new names, new numbers, no comment)
const kamal = `int total = a + 10; //add
cout << "Sum: " << total;`;

const nimal = `int sum=x+99;
cout<<"Answer = "<<sum;`;

//clean -> tokenize -> normalize, then join the texts with spaces
function toText(code){
    const tokens = normalize(tokenize(clean(code)));
    return tokens.map((t)=> t.text).join(" ");
}

const a = toText(kamal);
const b = toText(nimal);

console.log("Kamal:", a);
console.log("Nimal:", b);
console.log("Same?", a===b);