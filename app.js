

// Retrieves HTML elements by ID
const $ = id => document.getElementById(id);

// Storage key for opponent history
const HKEY = 'checkmate-ai-opponent-history';

// Stores the current game state
let pos = [];
let played = [];
let an = [];
let sel = null;
let busy = false;
let flipped = false;
let drag = null;

// Returns the current board position
function cur() {
    return pos[pos.length - 1];
}

// Returns the player's selected color
function you() {
    return $('you').value;
}

// Determines whether two moves are identical
function same(a, b) {
    return a.from === b.from &&
        a.to === b.to &&
        a.promo === b.promo;
}

// Retrieves previous opponent moves
function loadH() {
    try {
        const history = localStorage.getItem(HKEY);
        return history ? JSON.parse(history) || {} : {};
    } catch {
        return {};
    }
}

// Stores opponent moves for future predictions
function saveH(history) {
    try {
        localStorage.setItem(HKEY, JSON.stringify(history));
    } catch {}
}

// Resets the game to its starting position
function reset() {
    pos = [parseFEN(START)];
    played = [];
    an = [];
    sel = null;
    busy = false;

    render();
    think();
}

// Analyzes a position and stores the results
function analyze(index) {
    if (!an[index]) {
        const duration = Number($('think').value);
        an[index] = search(pos[index], duration);
    }

    return an[index];
}

// Processes a move and updates the game state
function play(move) {
    const current = cur();
    const opponentMove = current.turn !== you();

    const record = {
        m: move,
        san: san(current, move),
        by: opponentMove ? 'opp' : 'you',
        ply: pos.length - 1
    };

    played.push(record);
    pos.push(move.next || make(current, move));
    sel = null;

    if (opponentMove) {
        const history = loadH();
        const key = posKey(current);

        if (!history[key]) {
            history[key] = {};
        }

        const count = history[key][record.san] || 0;
        history[key][record.san] = count + 1;

        saveH(history);
    }

    render();
    think();
}

// Runs the AI analysis and updates the interface
function think() {
    busy = true;
    render();

    setTimeout(() => {
        try {
            gradeLast();

            if (!status(cur())) {
                analyze(pos.length - 1);
            }
        } finally {
            busy = false;
            render();
        }
    }, 30);
}

// Grades the previous move against the optimal move
function gradeLast() {
    const last = played[played.length - 1];

    if (!last || last.grade) return;

    const position = pos[last.ply];
    const results = analyze(last.ply);
    const optimal = results.moves[0];

    const chosen = results.moves.find(item =>
        same(item.m, last.m)
    );

    if (!optimal || !chosen) return;

    const difference = Math.max(0, optimal.v - chosen.v);

    last.grade = grade(difference);
    last.loss = difference;
    last.why = explain(position, last.m);
    last.white = position.turn === 'w' ? chosen.v : -chosen.v;
    last.better = null;

    if (difference > 50) {
        last.better = {
            san: san(position, optimal.m),
            v: optimal.v,
            why: explain(position, optimal.m)
        };
    }
}

// Checks whether a requested move is legal
function tryMove(from, to) {
    const promotion = $('promo').value;

    const move = legal(cur()).find(item =>
        item.from === from &&
        item.to === to &&
        (!item.promo ||
            item.promo.toLowerCase() === promotion)
    );

    if (!move) return false;

    play(move);
    return true;
}

// Finds the board square underneath the pointer
function sqAt(x, y) {
    const element = document.elementFromPoint(x, y);
    const square = element?.closest('#board [data-sq]');

    return square ? Number(square.dataset.sq) : null;
}

// Clears the current dragging state
function endDrag() {
    if (drag?.ghost) {
        drag.ghost.remove();
    }

    drag = null;
}

// Handles selecting and dragging chess pieces
function startDrag(event) {
    if (!pos.length || busy || event.button !== 0) return;

    const position = cur();
    const element = event.target.closest('[data-sq]');

    if (!element || status(position)) return;

    const square = Number(element.dataset.sq);

    if (sel !== null && sel !== square) {
        if (tryMove(sel, square)) return;
    }

    if (color(position.b[square]) !== position.turn) {
        sel = null;
        renderBoard();
        return;
    }

    drag = {
        sq: square,
        wasSelected: sel === square,
        startX: event.clientX,
        startY: event.clientY,
        ghost: null
    };

    sel = square;
    renderBoard();

    $('board').setPointerCapture(event.pointerId);
    event.preventDefault();
}

// Updates the position of the dragged piece
function updateDrag(event) {
    if (!drag) return;

    const distance = Math.hypot(
        event.clientX - drag.startX,
        event.clientY - drag.startY
    );

    if (!drag.ghost && distance < 4) return;

    if (!drag.ghost) {
        const piece = $('board').querySelector(
            `[data-sq="${drag.sq}"] svg`
        );

        if (!piece) return;

        drag.size = piece.parentElement.offsetWidth;
        drag.ghost = piece.cloneNode(true);

        drag.ghost.classList.add('ghost');
        drag.ghost.style.width = `${drag.size}px`;
        drag.ghost.style.height = `${drag.size}px`;

        document.body.appendChild(drag.ghost);
        piece.style.opacity = '0.25';
    }

    drag.ghost.style.left =
        `${event.clientX - drag.size / 2}px`;

    drag.ghost.style.top =
        `${event.clientY - drag.size / 2}px`;
}

// Handles dropping a piece onto a board square
function finishDrag(event) {
    if (!drag) return;

    const from = drag.sq;
    const wasSelected = drag.wasSelected;
    const moved = Boolean(drag.ghost);
    const destination = sqAt(event.clientX, event.clientY);

    endDrag();

    if (moved) {
        if (destination !== null && destination !== from) {
            if (tryMove(from, destination)) return;
        }
    } else if (wasSelected) {
        sel = null;
    }

    renderBoard();
}

// Cancels dragging and restores the board
function cancelDrag() {
    endDrag();
    renderBoard();
}

// Connects pointer events to their respective functions
const boardElement = $('board');

boardElement.addEventListener('pointerdown', startDrag);
boardElement.addEventListener('pointermove', updateDrag);
boardElement.addEventListener('pointerup', finishDrag);
boardElement.addEventListener('pointercancel', cancelDrag);