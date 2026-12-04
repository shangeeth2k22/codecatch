import { buildGroups } from "../../services/grouping.js";

const pairs = [
    { fileA: "Kamal", fileB: "Nimal", score: 87 },
    { fileA: "Nimal", fileB: "Sara", score: 62 },
    { fileA: "Kamal", fileB: "Sara", score: 40 },
    { fileA: "Amal", fileB: "Ravi", score: 64 },
    { fileA: "Kamal", fileB: "Amal", score: 20 },
];

const show = (t) => {
    const groups = buildGroups(pairs , t);
    console.log(`threshold ${t} : ${groups.length} group(s)` );
    for(const g of groups){
        console.log(`  [${g.files.join(", ")}] highest ${g.highest}`)
    }
};

show(50);
show(70);
show(100);