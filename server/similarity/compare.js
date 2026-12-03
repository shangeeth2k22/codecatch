//compare: how similar are two files? (0 to 100 %)
//Jaccard score = shared hashes / all different hashes x 100

export function score(printsA , printsB){
    const setA = new Set(printsA.map((p)=> p.hash));  //{1, 2, 3, 4}
    const setB = new Set(printsB.map((p)=> p.hash));

    //Count the hashes that are in BOTH files
    let shared = 0;
    for( const h of setA){
        if(setB.has(h)){
            shared++;
        }
    }

    //All different hashes (A + B, but count the shared ones only once)
    const all = setA.size + setB.size - shared;

    if(all === 0){
        return 0;  // both files too short (under 5 tokens)
    }

    return Math.round((shared/all)*100);
}