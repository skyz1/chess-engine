import { movePiece, possibleTargetSquares } from './chessLogic';
import { GameState } from './gameState';
import parseFen from './parser';

function perftValue(gameState: GameState, depth: number) {
  if (depth === 0) {
    return 1;
  }

  let nodes = 0;
  for (let row = 0; row < 8; row += 1) {
    for (let column = 0; column < 8; column += 1) {
      const startSquare = { row, column };
      const targetSquares = possibleTargetSquares(gameState, startSquare);

      for (let i = 0; i < targetSquares.length; i += 1) {
        nodes += perftValue(
          movePiece(gameState, startSquare, targetSquares[i]),
          depth - 1
        );
      }
    }
  }
  return nodes;
}

function perftValues(gameState: GameState, maxDepth: number) {
  const results = [];

  for (let depth = 1; depth <= maxDepth; depth += 1) {
    results.push(perftValue(gameState, depth));
  }

  return results;
}
