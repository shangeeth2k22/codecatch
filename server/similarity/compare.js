import { K } from "./fingerprint.js";
const MIN_PIECES= 10;  // A block must be at least 10 pieces (= 14 tokens), so a short common line is not a "match".

//compare: how similar are two files? (0 to 100 %)
//Jaccard score = shared hashes / all different hashes x 100

export function score(printsA , printsB, starter = new Set()){
    // Keep only the hashes that are NOT in the starter code
    const setA = new Set(printsA.map((p)=> p.hash).filter((h) => !starter.has(h)));  //{1, 2, 3, 4}
    const setB = new Set(printsB.map((p)=> p.hash).filter((h) => !starter.has(h)));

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

// matchBlocks: which lines match?
//Returns [{ aStart, aEnd, bStart, bEnd }], one for each copied block
export function matchBlocks(printsA , printsB, starter = new Set()){
    // Where is each hash in file B? hash -> [positions]
    const whereInB = new Map();
    printsB.forEach((p,j) => {
        if(!whereInB.has(p.hash)){
            whereInB.set(p.hash , []);
        }
        whereInB.get(p.hash).push(j);
    });

    // Pieces of B that are already inside a block (so no block is used twice)
    const usedB = new Array(printsB.length).fill(false);

    const blocks = [];

    for(let i=0; i<printsA.length ; i++){
        if(starter.has(printsA[i].hash)){
            continue;
        }
        const positions = whereInB.get(printsA[i].hash);
        if(!positions){
            continue;    // this piece is not in B
        }

        // Find the longest run of matching pieces that starts here
        let bestLen = 0;
        let bestJ = -1;

        for (const j of positions){
            let len = 0 ;
            while(
                i + len < printsA.length &&
                j + len < printsB.length &&
                !usedB[ j + len] &&
                !starter.has(printsA[i+len].hash) &&
                printsA[i + len].hash === printsB[j+len].hash
            ){
                len++;
            }
            if(len > bestLen){
                bestLen = len;
                bestJ = j;
            }
        }
        if(bestLen < MIN_PIECES){
            continue;   // too small to be a copy
        }

        blocks.push({
            aStart : printsA[i].startLine,
            aEnd : printsA[i + bestLen - 1].endLine,
            bStart : printsB[bestJ].startLine,
            bEnd : printsB[bestJ + bestLen -1].endLine
        });

        // Mark the B pieces that share tokens with this block as used
        for( let x = bestJ - (K-1); x< bestJ + bestLen + K -1 ; x++){
            if( x >=0 && x < printsB.length){
                usedB[x] = true;
            }
        }

        // Jump past this block's tokens in A (the loop adds 1 more)
        i += bestLen - 1 + (K - 1);
    }

    return blocks;
}
