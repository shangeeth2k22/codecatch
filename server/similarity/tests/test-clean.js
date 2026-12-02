import { clean } from "../languages/cpp.js";

const code = `#include <iostream>
using namespace std;

/* Lab 3
   by Kamal */
int main() {
    int total = 5; // the total
    cout << "http://site.com"; // a // inside a string
    char c = '/';
    return 0;
}`;

const result = clean(code);

result.split("\n").forEach((line,i)=>{
    console.log(`${i+1}: ${line}`);
})