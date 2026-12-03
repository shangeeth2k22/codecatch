import { clean } from "../languages/python.js";

const code = `import sys
from math import sqrt

# Lab 3: add two numbers
def add(a, b):
    """Return the sum.
    Works with any numbers."""
    total = a + b  # add them
    print("Sum # is:", total)
    return total`;

clean(code).split("\n").forEach((l,i) => console.log(`${i+1} : ${l}`));