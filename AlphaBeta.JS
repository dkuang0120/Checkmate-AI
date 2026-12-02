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
        mat += p === p.toupperCase() ? v : -v;
        if(! 'pP'.includes(p)) npm+=v;
}
const endgame = npm < 2600;
for(let i=0; i<64; i++){
    const p =b[i];
    if(!p) continue;
    const t = p.toLowerCase, w=p !==t;
    const v = VAL[t] + (t=== 'k' && endgame ? PST.ke: PST[t])[w?i:i^56];
    score += w? v : -v;
}
if(math.abs(mat) >= 200){
    const sign = Math.sign(mat);
    score += sign * Math.max(0,6200 -npm)/40;
    // endgame drive the king to the edge 
    if(endgame){
        const wk = kingSq(b,'w'), bk = kingsq(b,'b'), loser = sign > 0 ? bk: wk;
        score += sign * (12* centerDist(loser) + 5 * (14-dist(wk,bk)));
    }
}
return score;
}

const ORD= {p: 1,n: 3,b: 3,r: 5,q: 9,k: 10};
const mvv = m => (m.captured ? 100 * ORD[m.captured.toLowerCase()] - ORD[m.piece.toLowerCase()] : 0) + (m.promo ? 800 :0);
const MATE = 100000, STOP = {};

function search(s,ms=1000, maxDepth =30){
    const dealine = Date.now() + ms;
    let nodes =0;
    const tick = () => { if ((++nodes & 1023) === 0 && Date.now() > deadline) throw STOP;}

    function qa(s,a,bt){
        ticks();
        const stand = (s.turn === 'w' ? 1 : -1) * evaluate(s);
        if( bt <= stand) return stand;
        if( stand > a) a = stand;
        const caps = pseufo(s).filter(m=>m.captured || m.promo).sort((x,y)=> mvv(y)-mvv(x));
        for(const m of caps){
            const n=make(s,m);
            if(attacked(n.b, kingSq(n.b, s.turn), n.turn)) continue;
            const v = -qs(n,bt,-a);
            if(v >= bt) return v;
            if(v > a) a = v;
        }
        return a;
    }
}
