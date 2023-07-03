use std::sync::{Arc, Mutex};

use chess::{Board, ChessMove, MoveGen};

use crate::{
    engine::{SearchState, SearchStatus},
    evaluation::evaluate_position,
    opening_database::get_move,
};

pub fn depthsearch(board: &Board, depth: usize, search_state: Arc<Mutex<SearchState>>) {
    if let Some(opening_move) = get_move(board) {
        let mut state = search_state.lock().unwrap();
        (*state).best_move = Some(opening_move);
        return;
    }

    let search_id = search_state.lock().unwrap().search_id.clone();

    for current_depth in 1..=depth {
        if let Some(best_move) = start_search(board, current_depth) {
            let mut state = search_state.lock().unwrap();
            if state.search_id == search_id
                && (state.status == SearchStatus::Running || state.best_move == None)
            {
                (*state).best_move = Some(best_move);
            }
        }

        let state = search_state.lock().unwrap();
        if (state.search_id == search_id && state.status != SearchStatus::Running)
            || state.search_id != search_id
        {
            return;
        }
    }
}

pub fn start_search(board: &Board, depth: usize) -> Option<ChessMove> {
    let mut alpha = std::i16::MIN + 1; // Avoid overflow when negating
    let beta = std::i16::MAX;

    let mut board_after_move = Board::default();
    let mut best_move = None;
    for legal_move in MoveGen::new_legal(board) {
        board.make_move(legal_move, &mut board_after_move);
        let evaluation = -negamax(&board_after_move, depth - 1, -beta, -alpha, -1);

        if evaluation >= alpha {
            best_move = Some(legal_move);
            if evaluation >= beta {
                return Some(legal_move);
            }
            alpha = evaluation;
        }
    }

    best_move
}

// different version of search starts here that is not linked to the method above
pub fn negamax(board: &Board, depth: usize, mut alpha: i16, beta: i16, color: i16) -> i16 {
    if depth == 0 || board.status() != chess::BoardStatus::Ongoing {
        return color * evaluate_position(board);
    }

    let mut board_after_move = Board::default();
    for legal_move in MoveGen::new_legal(board) {
        board.make_move(legal_move, &mut board_after_move);
        let evaluation = -negamax(&board_after_move, depth - 1, -beta, -alpha, -color);

        if evaluation >= alpha {
            if evaluation >= beta {
                alpha = beta;
                break;
            }
            alpha = evaluation;
        }
    }

    alpha
}
