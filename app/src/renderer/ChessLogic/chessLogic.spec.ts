import { describe, expect, test } from '@jest/globals';
import { movePiece, possibleTargetSquares } from './chessLogic';
import { GameState } from './gameState';
import parseFen, { squareToFieldName } from './parser';
import profile from './profile';

function perftValue(
  gameState: GameState,
  depth: number,
  shouldLog: boolean = false
) {
  if (depth === 0) {
    return 1;
  }

  let nodes = 0;
  for (let row = 0; row < 8; row += 1) {
    for (let column = 0; column < 8; column += 1) {
      const startSquare = { row, column };
      const targetSquares = possibleTargetSquares(gameState, startSquare);

      for (let i = 0; i < targetSquares.length; i += 1) {
        const nextGameState = movePiece(
          gameState,
          startSquare,
          targetSquares[i]
        );
        const log = (number: number, appendix: string = '') => {
          if (shouldLog) {
            console.log(
              `${squareToFieldName(startSquare)}${squareToFieldName(
                targetSquares[i]
              )}${appendix}: ${number}`
            );
          }
          return number;
        };
        if (nextGameState.type === 'no promotion') {
          nodes += log(perftValue(nextGameState.gameState, depth - 1));
        } else {
          nodes += log(perftValue(nextGameState.knight, depth - 1), 'n');
          nodes += log(perftValue(nextGameState.bishop, depth - 1), 'b');
          nodes += log(perftValue(nextGameState.rook, depth - 1), 'r');
          nodes += log(perftValue(nextGameState.queen, depth - 1), 'q');
        }
      }
    }
  }
  return nodes;
}

function perftValues(gameState: GameState, maxDepth: number) {
  const results = [];

  for (let depth = 1; depth <= maxDepth; depth += 1) {
    results.push(perftValue(gameState, depth, depth === maxDepth));
  }

  return results;
}

describe('chess logic', () => {
  profile('chessLogic');
  // Results from https://www.chessprogramming.org/Perft_Results
  test('tests initial position', () => {
    const gameState = parseFen(
      'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
    );
    expect(perftValues(gameState, 4)).toEqual([
      20,
      400,
      8_902,
      197_281, //, 4_865_609,
    ]);
  });
  test('tests position 2', () => {
    const gameState = parseFen(
      'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1'
    );
    expect(perftValues(gameState, 3)).toEqual([
      48,
      2039,
      97_862, //4_085_603,
    ]);
  });
  test('tests position 3', () => {
    const gameState = parseFen('8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1');
    expect(perftValues(gameState, 4)).toEqual([
      14,
      191,
      2_812,
      43_238, //674_624,
    ]);
  });
  test('tests position 4 white', () => {
    const gameState = parseFen(
      'r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1'
    );
    expect(perftValues(gameState, 4)).toEqual([
      6,
      264,
      9_467,
      422_333, //15_833_292,
    ]);
  });
  test('tests position 4 black', () => {
    const gameState = parseFen(
      'r2q1rk1/pP1p2pp/Q4n2/bbp1p3/Np6/1B3NBn/pPPP1PPP/R3K2R b KQ - 0 1'
    );
    expect(perftValues(gameState, 4)).toEqual([
      6,
      264,
      9_467,
      422_333, //15_833_292,
    ]);
  });
  test('tests position 5', () => {
    const gameState = parseFen(
      'rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8'
    );
    expect(perftValues(gameState, 3)).toEqual([
      44,
      1_486,
      62_379, //2_103_487
    ]);
  });
  test('tests position 6', () => {
    const gameState = parseFen(
      'r4rk1/1pp1qppp/p1np1n2/2b1p1B1/2B1P1b1/P1NP1N2/1PP1QPPP/R4RK1 w - - 0 10'
    );
    expect(perftValues(gameState, 3)).toEqual([
      46,
      2_079,
      89_890, //3_894_594
    ]);
  });
});
