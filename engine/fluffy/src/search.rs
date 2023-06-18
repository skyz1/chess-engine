// depthsearch with a-b pruning and ChessMove

use chess::{Board, ChessMove, MoveGen};

pub fn depthsearch(board: &Board, depth: u16) -> Option<ChessMove> {
    // generate all possible moves
    let mut moves = MoveGen::new_legal(board).next().unwrap();
    println!("moves: {:?}", moves);
    return Some(moves)
}





