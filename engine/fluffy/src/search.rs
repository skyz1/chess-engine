use std::sync::{Arc, Mutex};

use chess::{Board, ChessMove, MoveGen};

use crate::{
    engine::{SearchState, SearchStatus},
    evaluation::evaluate_position,
};

pub fn depthsearch(board: &Board, depth: usize, search_state: Arc<Mutex<SearchState>>) {
    for current_depth in 1..=depth {
        let mut alpha = std::i16::MIN;
        let mut beta = std::i16::MAX;

        if let Some((best_move, _)) =
            depth_limited_search(board, current_depth, &mut alpha, &mut beta)
        {
            let mut state = search_state.lock().unwrap();
            (*state).best_move = Some(best_move);
        }

        if search_state.lock().unwrap().status != SearchStatus::Running {
            return;
        }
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

    let mut board_after_move = Board::default();
    for legal_move in MoveGen::new_legal(board) {
        board.make_move(legal_move, &mut board_after_move);

        let value = -depth_limited_search(&board, depth - 1, beta, alpha)
            .map_or_else(|| evaluate_position(&board_after_move), |(_, value)| value);

        println!("{}: {}", &board.to_string(), evaluate_position(&board));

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
