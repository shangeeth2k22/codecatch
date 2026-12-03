import { clean, tokenize } from "../languages/cpp.js";
import { normalize } from "../normalize.js";
import { fingerprint } from "../fingerprint.js";
import { score, matchBlocks } from "../compare.js";

const prints = (code) => fingerprint(normalize(tokenize(clean(code))));

const starterCode = `struct Node {
    int data;
    Node* next;
};

int main() {
    Node* head = nullptr;
    return 0;
}`;

// Kamal: starter + his own count function
const kamal = `struct Node {
    int data;
    Node* next;
};

int count(Node* head) {
    int c = 0;
    while (head != nullptr) {
        c++;
        head = head->next;
    }
    return c;
}

int main() {
    Node* head = nullptr;
    return 0;
}`;

// Ravi: starter + his own (different) sum function
const ravi = `struct Node {
    int data;
    Node* next;
};

int sum(Node* p) {
    if (p == nullptr) return 0;
    return p->data + sum(p->next);
}

int main() {
    Node* head = nullptr;
    return 0;
}`;

const starter = new Set(prints(starterCode).map((p)=> p.hash));
const a = prints(kamal);
const b = prints(ravi);

console.log("Without starter:" , score(a,b), "%");
console.log("With starter:" , score(a,b,starter), "%");
console.log("Blocks without starter:");
console.table(matchBlocks(a,b));
console.log("Blocks with starter:");
console.table(matchBlocks(a,b,starter));