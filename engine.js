// Constants for names, starting position, values, and Knight, Bishop, and Rook positions

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const VAL = {p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000};
const NAME = {p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king'};
const N = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
const B = [[-1,-1],[-1,1],[1,-1],[1,1]], R = [[-1,0],[1,0],[0,-1],[0,1]], K = [...B, ...R];

const color = p => p ? (p === p.toUpperCase() ? 'w' : 'b') : null;
const opp = c => c === 'w' ? 'b' : 'w';
const on = (r,f) => r >= 0 && r < 8 && f >= 0 && f < 8;
const sqName = sq => 'abcdefgh'[sq & 7] + (8 - (sq >> 3));
const kingSq = (b,c) => B.indexOf(c === 'w' ? 'K' : 'k');



//PST 
//makes the AI smarter by evaluating the position of the pieces on the board
const PST = {

//bishop table
//rewards bishop for controling dialgonal lines
//encourages active positioning of the bishop
        b:[-20,-10,-10,-10,-10,-10,-10,-20,
            -10,0,0,0,0,0,0,-10,
            -10,0,5,10,10,5,0,-10,
            -10,5,5,10,10,5,5,-10,
            -10,0,10,10,10,10,10,-10,
            -10,0,10,10,10,10,0,-10,
            -10,5,0,0,0,0,5,-10,
            -20,-10,-10,-10,-10,-10,-10,-20   
        ],
//knight table
//rewards knight for being in the center of the board
//punishes knight for being on the edges of the board
        n:[-50,-40,-30,-30,-30,-30,-40,-50,
        -40,-20,0,0,0,0,-20,-40,
        -30,0,10,15,15,10,0,-30,
        -30,5,15,20,20,15,5,-30,
        -30,0,15,20,20,15,0,-30,
        -30,5,10,15,15,10,5,-30,
        -40,-20,0,5,5,0,-20,-40,
        -50,-40,-30,-30,-30,-30,-40,-50],
//pawn table
//rewards pawn for being in the center of the board
//punishes pawn for in weak poisiton
//encourahes pawn to promote
        p: [0,0,0,0,0,0,0,0,
        50,50,50,50,50,50,50,50,
        10,10,20,30,30,20,10,10,
        5,5,10,25,25,10,5,5,
        0,0,0,20,20,0,0,0,
        5,-5,-10,0,0,-10,-5,5,
        5,10,10,-20,-20,10,10,5,
        0,0,0,0,0,0,0,0],
//rook table
//rewards rook for occupying useful files and ranks
//encourages rook to be active and not stuck in the back rank
        r:[
            0,0,0,0,0,0,0,0,
            5,10,10,10,10,10,10,5,
            -5,0,0,0,0,0,0,-5,
            -5,0,0,0,0,0,0,-5,
            -5,0,0,0,0,0,0,-5,
            -5,0,0,0,0,0,0,-5,
            -5,0,0,0,0,0,0,-5,
            0,0,0,5,5,0,0,0
        ],

        //queentable
        //rewardsqueen for taking center
        //punishes for poor position with current layout
        q:[
            -20,-10,-10,-5,-5,-10,-10,-20,
            -10,0,0,0,0,0,0,-10,
            -10,0,5,5,5,5,0,-10,
            -5,0,5,5,5,5,0,-5,
            0,0,5,5,5,5,0,-5,
            -10,5,5,5,5,5,0,-10,
            -10,0,5,0,0,0,0,-10,
            -20,-10,-10,-5,-5,-10,-10,-20
        ],
//encoruages king to start making moves the further the game progresses

        k:[
            -30,-40,-40,-50,-50,-40,-40,-30,
            -30,-40,-40,-50,-50,-40,-40,-30,
            -30,-40,-40,-50,-50,-40,-40,-30,
            -20,-30,-30,-40,-40,-30,-30,-20,
            -20,-30,-30,-40,-40,-30,-30,-20,
            -10,-20,-20,-20,-20,-20,-20,-10,
            20,20,0,0,0,0,20,20,
            20,30,10,0,0,10,30,20
        ],

        //endkingtable
        //encorages king to start making moves at the end
        //rewards for moving to safe spots towards the middle
        //focuses to defend or attack
        //penalizes for king on the sides

        ke:[
            -50,-40,-30,-20,-20,-30,-40,-50,
            -30,-20,-10,0,0,-10,-20,-30,
            -30,-10,20,30,30,20,-10,-30,
            -30,-10,30,40,40,30,-10,-30,
            -30,-10,30,40,40,30,-10,-30,
            -30,-10,20,30,30,20,-10,-30,
            -30,-30,0,0,0,0,-30,-30,
            -50,-30,-30,-30,-30,-30,-30,-50
        ]
};
// Validates the board, turns into a 64 element array
function parseFEN(fen) {
    const [pos, turn, castle, ep, half, full] = fen.trim().split(/\s+/);
    const b = [];
    for (const ch of pos.replace(/\//g, '')) /\d/.test(ch) ? b.push(...Array(+ch).fill(null)) : b.push(ch);
    if (b.length !== 64) throw new Error('Invalid FEN: ' + fen);
    const epSq = ep && ep !== '-' ? (8 - +ep[1]) * 8 + 'abcdefgh'.indexOf(ep[0]) : -1;
    return {b, turn: turn || 'w', castle: castle === '-' || !castle ? '' : castle, ep: epSq, half : +half || 0, full: +full || 1};
}

//Position key for history lookup
function posKey(s) {
    let out = '';
    for (let r = 0; r < 8; r++) {
        let e = 0;
        for (let f = 0; f < 8; f++) {
            const p = s.b[r * 8 + f];
            if (!p) e++; else
            if (e) { out += e; e = 0; }
            out += p;
        }
    }
      return `${out} ${s.turn} ${s.castle || '-'} ${s.ep < 0 ? '-' : sqName(s.ep)}`;
}

// calc distance between two squares
const dist = (a,b) => Math.abs((a>>3) - (b>>3)) + Math.abs((a&7) - (b&7));
const centerDist =sq => Math.max(3-(sq>>3), sq>>3) + Math.max(3-(sq & 7), (sq & 7)-4);

//static evaluation tables for each piece 
//shows which side is ahead
function evaluate(s){
    const b= s.b;
    let score = 0, npm =0, mat =0;
    // loop through every square to calc material balance
    for(let i=0; i<64; i++){
        const p = b[i];

        // skip empty squares and kings because kings have no value
        if(!p || p === 'k' || p === 'K') continue;
        const v = VAL[p.toLowerCase()];
        // white peices add mat black pieces remove
        mat += p === p.toUpperCase() ? v : -v;
        if(! 'pP'.includes(p)) npm+=v;
}
// if there is less than 2.6k material points it is considred eg 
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
                const r= nm(rm.m.next, d-1, MATE-1, -alpha, 1), v=-r.v;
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
    // store the totoal num of searhced nodes
    result.nodes = nodes;
    return result;
}

// teaching helpers

function features(s,c){
    const b = s.b, w=c === 'w';
    let mat =0;
    for(const p of b) if (p&& !'kK'.includes(p)) mat+= (color(p) === c? 1: -1)* VAL[p.toLowerCase()];
    const homes = w ? [[57, 'N'], [62, 'N'], [58, 'B'], [61, 'B']] : [[1, 'n'], [6, 'n'], [2, 'b'], [5, 'b']];
    const dev = homes.filter(([sq,p]) => b[sq] !== p).length;
    const center =[27,28,35,36].reduce((n,sq) => n+attacked(b,sq,c)+ (color(b[sq]) === c), 0);
    const k = kingSq(b,c), kr = k >> 3, kf = k & 7, dir = w ? -1 : 1, P = w ? 'P' : 'p';
    let shield =0;
    for(let df = -1; df <=1; df++) for (const dr of [dir, 2* dir]) if (on(kr +dr, kf +df) && b[(kr+dr) * 8 +kf +df] ==P) shield++;
    // count the numb of moves abalible to each side 
    const mob = pseudo({...s,turn:c, ep:-1}).length;
    return {mat, dev, center, shield, mob};
}

//move explainer, generates list of moves on why its good or bad
function explain(s, m){
    const me = s.turn, them = opp(me), n= make(s,m), t=m.piece.toLowerCase(), out = [];
    const pre =features(s,me), post = features(n,me);
    const at = sq => `${NAME[n.b[sq].toLowerCase()]} on ${sqName(sq)}`;

    if(inCheck(n) && !legal(n).length) return ['Checkmate! The game is over.'];
    if(m.flag === 'castle') out.push('Castles: the king tucks away to saftey and the rook can proceed to the center of the board.');
    if(m.promo) out.push(`Promotes the pawn to a  ${NAME[m.promo.toLowerCase()]}.`);
    if(m.captured){
        // can capture or recapture
        const cv = VAL[m.captured.toLowerCase()], mv = VAL[t], recapture = attacked(n.b, m.to, them);
        if(!recapture) out.push(`Wins a ${NAME[m.captured.toLowerCase()]} for free.`);
    else if(cv > mv) out.push(`Wins material: takes a ${NAME[m.captured.toLowerCase()]} with a  ${NAME[t]}.`);
    else if(cv === mv) out.push(`Trades ${NAME[t]}s.`);
    else out.push(`Takes a ${NAME[m.captured.toLowerCase()]}, but the ${NAME[t]} can be recaptured.`);
}// if move gives check
    if(inCheck(n)) out.push(`Gives check, so forces the opponent to respond to the threat.`);

    // loook for enemeyr pieces that are attacked after turn
    const threats = [];
    for(let sq = 0; sq <64; sq++){
    const p= n.b[sq];
    if(color(p) !== them || 'kK'.includes(p) || sq === m.to) continue;
    if(attacked(n.b, sq, me) && (!attacked(s.b, sq, me) || VAL[p.toLowerCase()] > VAL[t])) threats.push(sq);
}
    if(threats.length >= 2)out.push(`Creates a double attack on the ${at(threats[0])} and the ${at(threats[1])}.`);
    else if (threats.length) out.push(` Threatens the ${at(threats[0])}.`);
// explain dev when a minor peice leaves the start early
    if(t !== 'k' && attacked (n.b, m.to, them) && !attacked(n.b, m.to, me))
        out.push(`Careful: the ${NAME[(m.promo || t).toLowerCase()]} on ${sqName(m.to)} is undefedned and can be taken.`);
    // explain when a move sweakens the pawn shield 
    if(post.dev >pre.dev && s.full <= 15) out.push(`Develops the ${NAME[t]} and helps control the center of the board.`);
    if(post.center >pre.center) out.push(`Increace control of the center of the board (d4,e4,d5,e5).`);
    if(post.shield< pre.shield && m.flag !== 'castle' && t !== 'k') out.push(`Weakens the pawn shield in front of the king.`);
    //explain when a rook goes to the open
    if(t=== 'r' && !n.b.some((p,i) => (i&7) === (m.to & 7) && p && p.toLowerCase() === 'p')) out.push(`The rook on ${sqName(m.to)} is now on an open file and can be more active.`);
    if(post.mob - pre.mob >= 5) out.push(`Opens lines for your pieces (+${post.mob-pre.mob} available moves).`);
    if(!out.length){
        const tbl = PST[t];
        const idx =sq => me === 'w' ? sq : sq ^56;
        out.push(tbl[idx(m.to)] > tbl[idx(m.from)] ? `Moves the ${NAME[t]} to a more active square.` : `A sneaky move that keeps the position stable.`);
    }
    // explains the piece moved to a more active square or not and why 
    return out;
}
// search window prompots+ caps
function grade(loss){
    if(loss<= 15) return { label: 'Best', tone: 'success'};
   if(loss<= 50) return { label: 'Good', tone: 'success'};
    if(loss<= 120) return { label: 'Inaccuracy', tone: 'warning'};
    if(loss< 300) return { label: 'Mistake', tone: 'warning'};
    return { label: 'Blunder', tone: 'danger'};
}
// formats engines eval score
function fmtScore(v){
    if(Math.abs(v) > MATE -100) return `${v>0 ? '' : '-'}M${Math.ceil((MATE-Math.abs(v))/2)}`;
    return(v>0 ? '+' : '') + (v/100).toFixed(2);

}
// function export
if(typeof module !== 'undefined') module.exports = {START, parseFEN, posKey, legal, make, san, search, explain, evaluate, status, inCheck, grade, fmtScore, sqName, MATE};




