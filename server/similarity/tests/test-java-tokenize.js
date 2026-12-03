import { clean, tokenize } from "../languages/java.js";

const code = `package lab3;
import java.util.Scanner;

// add two numbers
public class Main {
    public static void main(String[] args) {
        int total = a + 10; /* ten */
        System.out.println("Sum: " + total);
        int half = total >>> 1;
    }
}`;

console.log("--- clean ---");
clean(code).split("\n").forEach((l,i) => console.log(`${i+1} : ${l}`));

const tokens = tokenize(clean(code));
console.table(tokens);
console.log("Total tokens:", tokens.length);