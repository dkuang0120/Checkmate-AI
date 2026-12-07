# ♞ Checkmate AI

Checkmate AI is an AI chess engine that evaluates chess positions and suggests the best moves. It grades each move you make and explains why it was good or bad.

**Play it live:** [dkuang0120.github.io/Checkmate-AI](https://dkuang0120.github.io/Checkmate-AI/)

![Checkmate AI screenshot](image.png)

## Features

- Play as White or Black against the engine
- Choose how long the engine thinks (0.5s, 1s, 3s)
- Shows the best move, with a plain-English explanation
- Predicts the opponent's reply
- Move grades: **Best / Good / Inaccuracy / Mistake / Blunder**
- Eval bar and evaluation-over-time graph
- Undo, flip board, and choice of promotion piece
- Records all moves

## How to Run

**Option 1:** Open the [live website](https://dkuang0120.github.io/Checkmate-AI/).

**Option 2:** Download or clone this repository and open `index.html` in any web browser. No installation or build step is needed.

```bash
git clone https://github.com/dkuang0120/Checkmate-AI.git
cd Checkmate-AI
open index.html
```

## Dependencies

None. Checkmate AI is written in plain JavaScript, HTML, and CSS and does not use any external libraries.

## How the AI Works

| Component | Approach |
|---|---|
| **Board representation** | 64-square array; positions loaded from FEN strings |
| **Move generation** | Pseudo-legal moves, then filters out any that leave your own king in check |
| **Evaluation** | Material values and piece-square tables, with a separate king table for the endgame |
| **Search** | Minimax with alpha-beta pruning and iterative deepening under a time limit |
| **Explanations** | Compares features before and after a move (material, development, center control, king safety, mobility) |

## Interpreting Results

- **Eval score:** measured in pawns from White's point of view. `+1.00` means White is up about one pawn; a negative score means Black is winning.
- **`M3`:** a forced checkmate in 3 moves.
- **Move grades:** based on how many points worse your move was than the engine's best move.

| Points lost | Grade |
|---|---|
| ≤ 15 | Best |
| ≤ 50 | Good |
| ≤ 120 | Inaccuracy |
| < 300 | Mistake |
| ≥ 300 | Blunder |

## References

- Class lecture slides
- Chess programming and AI algorithm documentation
- [Simplified Evaluation Function – Chess Programming Wiki](https://www.chessprogramming.org/Simplified_Evaluation_Function)

## Contributions

**David Kuang** ([dkuang0120](https://github.com/dkuang0120), [davidkuang415](https://github.com/davidkuang415))
- Helper functions: `parseFEN`, `posKey`, `attacked`, `pseudo`, `make`, `legal`, `inCheck`, `status`, `san`
- Refactored code for a cleaner look
- Stylistic choices

**Eddie Siou** ([Eddie315](https://github.com/Eddie315))
- Piece-square tables, alpha-beta pruning search, `features`, `explain`, `grade`, `fmtScore`
- Evaluation bar
- Chessboard theme

**Christian Purog** ([Christian0428](https://github.com/Christian0428))
- Opponent history, drag-and-drop input, `renderBoard`, `render`, `predict`, evaluation graph
- Stylistic implementation
