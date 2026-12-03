import { clean, tokenize } from "../languages/cpp.js";

const code = `#include <iostream>
using namespace std;

// add two numbers
int main() {
    int total = a + 10;
    cout << "Sum: " << total;
    i++;
}`;

const tokens = tokenize(clean(code));

console.table(tokens);
console.log("Total tokens:", tokens.length);