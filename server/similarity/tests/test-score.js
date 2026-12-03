import { clean, tokenize } from "../languages/cpp.js";
import { normalize } from "../normalize.js";
import { fingerprint } from "../fingerprint.js";
import { score } from "../compare.js";

// clean -> tokenize -> normalize -> fingerprint, in one step
const prints = (code) => fingerprint(normalize(tokenize(clean(code))));

const kamal = `int total = a + 10;
cout << "Sum: " << total;`;

// Same code, names and numbers changed
const nimal = `int sum = b + 99;
cout << "Answer: " << sum;`;

// Kamal's code + one extra line
const sunil = `int total = a + 10;
cout << "Sum: " << total;
total = total * 2;`;

// Different code
const ravi = `for (int i = 0; i < n; i++) {
  if (i % 2 == 0) count++;
}`;

console.log("Kamal vs Nimal: ", score(prints(kamal), prints(nimal)), "%");
console.log("Kamal vs Sunil: ", score(prints(kamal), prints(sunil)), "%");
console.log("Kamal vs Ravi: ", score(prints(kamal), prints(ravi)), "%");