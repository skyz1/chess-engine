/* eslint-disable */

import { useState } from 'react';
import './button.scss';
import { parsePgnToGame } from 'renderer/Components/Chessboard/pgn_export/pgn_parser';
import { useGameState } from 'renderer/context/gameState';
import {
    NextGameState,
    movePiece,
    possibleTargetSquares,
} from 'renderer/ChessLogic/chessLogic';
import {
    GameState,
    SquarePosition,
    SquareState,
} from 'renderer/ChessLogic/gameState';

const pgnNote =
    '[Event: testevent]\n[White: testW]\n[Black: testB]\n\n1. e4 d5 2. exd5 Qxd5 3. Nc3 Qa5 4. d4 c6 5. Nf3 Bf5 6. Bd3 Bxd3 7. Qxd3 e6 8. O-O Nf6 9. Bg5 Nbd7 10. Ne5 Qc7 11. Ne2 Nxe5 12. dxe5 Qxe5 13. Bxf6 gxf6 14. Rfe1 Bd6 15. Ng3 Qd5 16. Rad1 Qxd3 17. Rxd3 O-O-O 18. Red1 Be7 19. Ne4 Rxd3 20. Rxd3 Rd8 21. Rh3 f5 0-1 /';

const pgnNote2 = '[Event: testevent]\n[White: testW]\n[Black: testB]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d4 exd4 6. cxd4 Bb4+ 7. Nc3 Nxe4 8. O-O Bxc3 9. d5 Nce5 10. bxc3 Nxc4 11. Qd4 Ncd6 12. Qxg7 Qf6 13. Qxf6 Nxf6 14. Re1+ Kf8 15. Bh6+ Kg8 16. Re5 Ng4 17. Rg5+ Ng7 18. Rxg7+ Kf8 19. Rxg4+ Ke8 20. Ng5 Bd7 21. Re1+ Kd8 22. Nxf7+ 1-0';

const pgnNote3 = '[Event: testevent]\n[White: testW]\n[Black: testB]\n\n1. b4 c5 2. bxc5 d5 3. c6 Bf5 4. c7 d4 5. c8=Q d3 6. Qc3 e2 6.';

export function ButtonFWDBWD() {
    const [pointer, setPointer] = useState(0);
    const { gameState, setGameState } = useGameState();
    const PgnArray = parsePgnToGame(pgnNote2).pgnMovesArray;
    const actualMove = PgnArray[pointer];
    const moveView = () => {
        if (pointer === 0) {
            return PgnArray[pointer];
        } else {
            return PgnArray[pointer - 1];
        }
    };

    const clickFWD = () => {
        pointer === PgnArray.length - 1
            ? setPointer(pointer)
            : setPointer(pointer + 1);
        let updateBoard = parsePgnToBoard(actualMove, gameState);
        if (actualMove.includes('=')) {
            if (updateBoard === undefined) {
                return;
            }
            let proPiece = updateBoard.newPiece;
            setGameState({
                type: 'no promotion',
                gameState: updateBoard.nextState[proPiece],
            });
        } else {
            if (updateBoard === undefined) {
                return;
            }
            setGameState(updateBoard.nextState);
        }

    };

    const clickBWD = () => {
        pointer === 0 ? setPointer(pointer) : setPointer(pointer - 1);
    };

    return (
        <div className="button">
            <button className="buttonBWD" onClick={clickBWD}>
                BWD
            </button>
            <button className="buttonFWD" onClick={clickFWD}>
                FWD
            </button>
            <div className="moveSquare">{moveView()}</div>
        </div>
    );
}

export function parsePgnToBoard(move: string, gameState: GameState) {
    let testedPiecePosition: SquarePosition = { row: 0, column: 0 };
    let targetPiecePosition: SquarePosition = { row: 0, column: 0 };
    let currentSquare: SquarePosition = { row: 0, column: 0 };
    let targetSquare: SquarePosition = { row: 0, column: 0 };
    let pieceID = '';
    let decidePiece = '';
    let nextState: NextGameState;
    let newPiece = '';

    let boardMove = '';
    const parseRow = (letter: string) => {
        switch (letter) {
            case 'a':
                return 0;
            case 'b':
                return 1;
            case 'c':
                return 2;
            case 'd':
                return 3;
            case 'e':
                return 4;
            case 'f':
                return 5;
            case 'g':
                return 6;
            case 'h':
                return 7;
            default:
                return 0;
        }
    };

    const parseCol = (number: string) => {
        switch (number) {
            case '1':
                return 7;
            case '2':
                return 6;
            case '3':
                return 5;
            case '4':
                return 4;
            case '5':
                return 3;
            case '6':
                return 2;
            case '7':
                return 1;
            case '8':
                return 0;
            default:
                return 0;
        }
    };

    const parsePiece = (piece: string) => {
        switch (piece) {
            case 'K':
                return 'king';
            case 'Q':
                return 'queen';
            case 'R':
                return 'rook';
            case 'B':
                return 'bishop';
            case 'N':
                return 'knight';
            default:
                return 'pawn';
        }
    };

    if (move.length === 3) {
        boardMove = ' ' + parseCol(move[1]) + parseRow(move[0]);
    }

    if (move.length === 4) {
        boardMove = move[0] + parseCol(move[2]) + parseRow(move[1]);
        pieceID = move[0];
        targetPiecePosition = {
            row: parseInt(boardMove[1]),
            column: parseInt(boardMove[2]),
        };
        if (move[1] !== 'x') {
            decidePiece = move[1];
        }
    }

    if (move.length === 5) {
        if (move[2] === '=') {
            boardMove = ' ' + parseCol(move[1]) + parseRow(move[0]) + move[3];
        } else {
            boardMove = move[0] + move[1] + parseCol(move[3]) + parseRow(move[2]);
            pieceID = move[0];
            targetPiecePosition = {
                row: parseInt(boardMove[2]),
                column: parseInt(boardMove[3]),
            };
        };
    }

    if (move.length === 6) {
        boardMove =
            move[0] + move[1] + move[2] + parseCol(move[4]) + parseRow(move[3]);
        pieceID = move[0];
    }

    if (boardMove[0] === ' ') {
        targetPiecePosition = {
            row: parseInt(boardMove[1]),
            column: parseInt(boardMove[2]),
        };
    }

    if (boardMove[0] === 'O' && boardMove.length === 3) {
        gameState.currentPlayer === 'white'
            ? (targetPiecePosition = { row: 7, column: 6 })
            : (targetPiecePosition = { row: 0, column: 6 });
    }

    if (boardMove[0] === 'O' && boardMove.length === 5) {
        gameState.currentPlayer === 'white'
            ? (targetPiecePosition = { row: 7, column: 2 })
            : (targetPiecePosition = { row: 0, column: 2 });
    }

    for (let i = 0; i < gameState.boardState.length; i++) {
        for (let j = 0; j < gameState.boardState[i].length; j++) {

            if (gameState.boardState[i][j].piece === 'pawn' && boardMove[0] === ' ') {
                testedPiecePosition = { row: i, column: j };
                let possibleSquares = possibleTargetSquares(
                    gameState,
                    testedPiecePosition
                );
                for (let k = 0; k < possibleSquares.length; k++) {
                    let posRow = possibleSquares[k].row;
                    let posCol = possibleSquares[k].column;
                    if (
                        posRow === targetPiecePosition.row &&
                        posCol === targetPiecePosition.column
                    ) {
                        currentSquare = {
                            row: testedPiecePosition.row,
                            column: testedPiecePosition.column,
                        };
                        targetSquare = { row: posRow, column: posCol };

                        if (boardMove.length === 4) {
                            newPiece = parsePiece(boardMove[3]);
                            nextState = movePiece(gameState, currentSquare, targetSquare);
                            return { nextState, newPiece };
                        }
                        nextState = movePiece(gameState, currentSquare, targetSquare);
                        return { nextState, newPiece };

                    }
                }
            }
            if (
                boardMove.length === 4 &&
                gameState.boardState[i][j].piece === parsePiece(pieceID)
            ) {

                testedPiecePosition = { row: parseRow(decidePiece), column: j };
                let possibleSquares = possibleTargetSquares(
                    gameState,
                    testedPiecePosition
                );
                for (let k = 0; k < possibleSquares.length; k++) {
                    let posRow = possibleSquares[k].row;
                    let posCol = possibleSquares[k].column;
                    let count = 0;
                    if (
                        posRow === targetPiecePosition.row &&
                        posCol === targetPiecePosition.column
                    ) {
                        count += 1;
                        if (count > 1) {
                            testedPiecePosition = { row: i, column: parseCol(decidePiece) };
                            let possibleSquares = possibleTargetSquares(
                                gameState,
                                testedPiecePosition
                            );
                            for (let k = 0; k < possibleSquares.length; k++) {
                                posRow = possibleSquares[k].row;
                                posCol = possibleSquares[k].column;
                                if (
                                    posRow === targetPiecePosition.row &&
                                    posCol === targetPiecePosition.column
                                ) {
                                    currentSquare = {
                                        row: testedPiecePosition.row,
                                        column: testedPiecePosition.column,
                                    };
                                    targetSquare = { row: posRow, column: posCol };
                                    nextState = movePiece(gameState, currentSquare, targetSquare);
                                    return { nextState, newPiece };
                                }
                                currentSquare = {
                                    row: testedPiecePosition.row,
                                    column: testedPiecePosition.column,
                                };
                                targetSquare = { row: posRow, column: posCol };
                                nextState = movePiece(gameState, currentSquare, targetSquare);
                                return { nextState, newPiece };
                            }
                        }
                    }
                }

            }
            if (
                boardMove[0] === pieceID &&
                gameState.boardState[i][j].piece === parsePiece(pieceID)
            ) {
                testedPiecePosition = { row: i, column: j };
                let possibleSquares = possibleTargetSquares(
                    gameState,
                    testedPiecePosition
                );
                for (let k = 0; k < possibleSquares.length; k++) {
                    let posRow = possibleSquares[k].row;
                    let posCol = possibleSquares[k].column;
                    if (
                        posRow === targetPiecePosition.row &&
                        posCol === targetPiecePosition.column
                    ) {
                        currentSquare = {
                            row: testedPiecePosition.row,
                            column: testedPiecePosition.column,
                        };
                        targetSquare = { row: posRow, column: posCol };
                        nextState = movePiece(gameState, currentSquare, targetSquare);
                        return { nextState, newPiece };
                    }
                }
            }
            if (boardMove[0] === 'O' && gameState.boardState[i][j].piece === 'king') {
                testedPiecePosition = { row: i, column: j };
                let possibleSquares = possibleTargetSquares(
                    gameState,
                    testedPiecePosition
                );
                console.log('length: ' + possibleSquares.length);
                console.log('piece: ' + gameState.boardState[i][j].piece);
                console;
                for (let k = 0; k < possibleSquares.length; k++) {
                    let posRow = possibleSquares[k].row;
                    let posCol = possibleSquares[k].column;
                    console.log(
                        'teststring: ' + posRow + posCol + ' ' + targetPiecePosition.row + targetPiecePosition.column
                    );
                    if (
                        posRow === targetPiecePosition.row &&
                        posCol === targetPiecePosition.column
                    ) {
                        currentSquare = {
                            row: testedPiecePosition.row,
                            column: testedPiecePosition.column,
                        };
                        targetSquare = { row: posRow, column: posCol };
                        nextState = movePiece(gameState, currentSquare, targetSquare);
                        return { nextState, newPiece };
                    }
                }
            }
        }
    }
}

export default ButtonFWDBWD;
