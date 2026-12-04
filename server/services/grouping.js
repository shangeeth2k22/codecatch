// Joins files linked by red pairs (score >= threshold) into copy groups.

export const buildGroups = (pairs , threshold) => {
    const parent = new Map(); // file id → the file it follows

     // Find the boss of x's group
     const find = (x) => {
        if(!parent.has(x)){
            parent.set(x,x);   // new file = its own boss
        }
        if(parent.get(x) !== x){
            parent.set(x, find(parent.get(x)));  // point straight to the boss
        }

        return parent.get(x);
     }

     // Join the groups of a and b
     const union = (a,b) => {
        const bossA = find(a);
        const bossB = find(b);
        if(bossA !== bossB){
            parent.set(bossB , bossA); // B's boss now follows A's boss
        }
     }

     //Join the 2 files of every red pair
     const red = pairs.filter((p) => p.score >= threshold);
     for(const p of red){
        union(String(p.fileA),String(p.fileB));
     }

     //Collect the groups: boss → { files, highest, pairs }
     const groups = new Map();
     for(const p of red){
        const boss = find(String(p.fileA));
        if(!groups.has(boss)){
            groups.set(boss, {files : new Set(), highest : 0, pairs : []});
        }

        const g = groups.get(boss);
        g.files.add(String(p.fileA));
        g.files.add(String(p.fileB));
        g.pairs.push(p);
        g.highest = Math.max(g.highest, p.score);
     }

     //Highest group first
     return [...groups.values()]
       .map((g) => ({ files : [...g.files], highest : g.highest, pairs : g.pairs}))
       .sort((a,b) => b.highest - a.highest);
}