import { clean, tokenize } from "../languages/cpp.js";
import { normalize } from "../normalize.js";
import { fingerprint } from "../fingerprint.js";

const kamal = `int total = a + 10;
cout << "Sum: " << total;`;

const nimal = `int sum = b + 99;
cout << "Answer: " << sum;`;

const printsA = fingerprint(normalize(tokenize(clean(kamal))));
const printsB = fingerprint(normalize(tokenize(clean(nimal))));

console.table(printsA);
console.log("Pieces : ", printsA.length, "and", printsB.length);
console.log("Same first hash? ", printsA[0].hash === printsB[0].hash);