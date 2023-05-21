/* eslint-disable */

import { useState } from 'react';
import './button.scss';
import { parsePgnToBoard, parsePgnToGame } from 'renderer/ChessLogic/pgn_export/pgn_parser';
import { useGameState } from 'renderer/context/gameState';
import {
    NextGameState,
    movePiece,
    possibleTargetSquares,
} from 'renderer/ChessLogic/chessLogic';
import {
    GameState,
    SquarePosition,
} from 'renderer/ChessLogic/gameState';

const pgnNote =
    '[Event: testevent]\n[White: testW]\n[Black: testB]\n\n1. e4 d5 2. exd5 Qxd5 3. Nc3 Qa5 4. d4 c6 5. Nf3 Bf5 6. Bd3 Bxd3 7. Qxd3 e6 8. O-O Nf6 9. Bg5 Nbd7 10. Ne5 Qc7 11. Ne2 Nxe5 12. dxe5 Qxe5 13. Bxf6 gxf6 14. Rfe1 Bd6 15. Ng3 Qd5 16. Rad1 Qxd3 17. Rxd3 O-O-O 18. Red1 Be7 19. Ne4 Rxd3 20. Rxd3 Rd8 21. Rh3 f5 0-1 /';

const pgnNote2 = '[Event: testevent]\n[White: testW]\n[Black: testB]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. c3 Nf6 5. d4 exd4 6. cxd4 Bb4+ 7. Nc3 Nxe4 8. O-O Bxc3 9. d5 Nce5 10. bxc3 Nxc4 11. Qd4 Ncd6 12. Qxg7 Qf6 13. Qxf6 Nxf6 14. Re1+ Kf8 15. Bh6+ Kg8 16. Re5 Ng4 17. Rg5+ Ng7 18. Rxg7+ Kf8 19. Rxg4+ Ke8 20. Ng5 Bd7 21. Re1+ Kd8 22. Nxf7+ 1-0';

const pgnNote3 = '[Event: testevent]\n[White: testW]\n[Black: testB]\n\n1. b4 c5 2. bxc5 d5 3. c6 Bf5 4. c7 d4 5. c8=Q d3 6. Qc3 e2 6.';

export function ButtonFWDBWD() {
    const [pointer, setPointer] = useState(0);
    const { gameState, setGameState } = useGameState();
    const PgnArray = parsePgnToGame(pgnNote3).pgnMovesArray;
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
            let promoPiece = updateBoard.newPiece;
            setGameState({
                type: 'no promotion',
                gameState: updateBoard.nextState[promoPiece],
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


export default ButtonFWDBWD;
