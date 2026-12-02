const dist = (a,b) => Math.abs((a>>3) - (b>>3)) + Math.abs((a&7) - (b&7));
const centerDist =sq => Math.max(3-(sq>>3), sq>>3) + Math.max(3-(sq & 7), (sq & 7)-4);

//static evaluation tables for each piece 
//shows which side is ahead
function evaluate(s){
    const b= s.b;
    let score = 0, npm =0, mat =0;
    for(let i=0; i<64; i++){
        const p = b[i];
        if(!p || p === 'k' || p === 'K') continue;
        const v = VAL[p.toLowerCase()];
        mat += p === p.toUpperCase() ? v : -v;
        if(! 'pP'.includes(p)) npm+=v;
}
const endgame = npm < 2600;
for(let i=0; i<64; i++){
    const p =b[i];
    if(!p) continue;
    const t = p.toLowerCase(), w=p !==t;
    const v = VAL[t] + (t=== 'k' && endgame ? PST.ke: PST[t])[w?i:i^56];
    score += w? v : -v;
}
if(Math.abs(mat) >= 200){
    const sign = Math.sign(mat);
    score += sign * Math.max(0,6200 -npm)/40;
    // endgame drive the king to the edge 
    if(endgame){
        const wk = kingSq(b,'w'), bk = kingSq(b,'b'), loser = sign > 0 ? bk: wk;
        score += sign * (12* centerDist(loser) + 5 * (14-dist(wk,bk)));
    }
}
return score;
}

const ORD= {p: 1,n: 3,b: 3,r: 5,q: 9,k: 10};
const mvv = m => (m.captured ? 100 * ORD[m.captured.toLowerCase()] - ORD[m.piece.toLowerCase()] : 0) + (m.promo ? 800 :0);
const MATE = 100000, STOP = {};

function search(s,ms=1000, maxDepth =30){
    const deadline = Date.now() + ms;
    let nodes =0;
    const tick = () => { if ((++nodes & 1023) === 0 && Date.now() > deadline) throw STOP;}

    function qs(s,a,bt){
        tick();
        const stand = (s.turn === 'w' ? 1 : -1) * evaluate(s);
        if( bt <= stand) return stand;
        if( stand > a) a = stand;
        const caps = pseudo(s).filter(m=>m.captured || m.promo).sort((x,y)=> mvv(y)-mvv(x));
        for(const m of caps){
            const n=make(s,m);
            if(attacked(n.b, kingSq(n.b, s.turn), n.turn)) continue;
            const v = -qs(n,-bt,-a);
            if(v >= bt) return v;
            if(v > a) a = v;
        }
        return a;
    }
    function nm( s, d, a, bt, ply){
        tick();
        const check = inCheck(s);
        // check extension, forcining lines one plu deeper for progression
        if(check && ply <24) d++;
        if(d<= 0) return { v: qs(s,a,bt), pv: []};
        const moves = legal(s);
        if(!moves.length) return {v: check ? -MATE + ply: 0, pv: []};
        if(s.half >= 100) return {v:0, pv: []};
        moves.sort((x,y) => mvv(y) - mvv(x));
        let best = {v: -Infinity, pv: []};
        for(const m of moves){
            const r = nm(m.next, d-1, -bt, -a, ply+1), v = -r.v;
            if(v>best.v){best= {v, pv: [m, ...r.pv]}; if(v>a) a=v; if (a>bt) break;}
        }
        return best;
    }

    let root = legal(s).sort((x,y) => mvv(y)-mvv(x)).map(m => ({m, v: 0, pv: [m]}));
    let result = {depth: 0, nodes: 0, moves: root};
    if(!root.length) return result;
    try{
        for(let d=1; d<=maxDepth; d++){
            const scored = [];
            let alpha = -MATE -1;
            for(const rm of root){
                // root move search
                const r= nm(rm.m.next, d-1, MATE-1, -alpha, 1), v=r.v;
                // upper bound
                scored.push({m: rm.m, v, pv: [rm.m, ...r.pv], exact: v> alpha}); 
                if(v-300 > alpha) alpha = v-300;
            }
            scored.sort((x,y) => y.v - x.v);
            result = {depth: d, nodes, moves: scored};
            if(Math.abs(scored[0].v) > MATE - 100) break;
        }
    }
    catch(e){ if (e !== STOP) throw e;}
    result.nodes = nodes;
    return result;
}



