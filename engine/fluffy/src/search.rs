

use chess::{Board, ChessMove, MoveGen};

use crate::evaluation::evaluate_position;

pub fn depthsearch(board: &Board, depth: usize) -> Option<ChessMove> {
    let mut best_move = None;

    for current_depth in 1..=depth {
        let mut alpha = std::i16::MIN;
        let mut beta = std::i16::MAX;

        if let Some((move_, _)) = depth_limited_search(board, current_depth, &mut alpha, &mut beta) {
            best_move = Some(move_);
        }
    }

    if best_move.is_some() {
        println!("Best move found: {}", best_move.unwrap());
        return best_move;
    } else {
        println!("No move found within depth {}", depth);
        return None;
    }
}

fn depth_limited_search(
    board: &Board,
    depth: usize,
    alpha: &mut i16,
    beta: &mut i16,
) -> Option<(ChessMove, i16)> {
    if depth == 0 {
        return None;
    }

    let mut best_move = None;

    for legal_move in MoveGen::new_legal(&board) {
        let cloned_board = board.clone();
        let mut board_result = Board::default();
        cloned_board.make_move(legal_move, &mut board_result);

        let value = -depth_limited_search(&cloned_board, depth - 1, beta, alpha)
            .map_or_else(|| evaluate_position(&board_result), |(_, value)| value);

        if value > *alpha {
            *alpha = value;
            best_move = Some((legal_move, value));
            if value >= *beta {
                break;
            }
        }
    }

    best_move
}
