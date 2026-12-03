import { clean,tokenize } from "../languages/python.js";

const code = `# add numbers
def add(nums):
    total = 0
    for n in nums:
        if n > 0:
            total += n
    return total

print(add([1, 2,
           3]))`;

const tokens = tokenize(clean(code));

console.table(tokens);
console.log("Total tokens:", tokens.length);