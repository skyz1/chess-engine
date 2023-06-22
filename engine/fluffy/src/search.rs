use std::sync::{Arc, Mutex};

use chess::{Board, ChessMove, MoveGen};

use crate::{
    engine::{SearchState, SearchStatus},
    evaluation::evaluate_position,
};

pub fn depthsearch(board: &Board, depth: usize, search_state: Arc<Mutex<SearchState>>) {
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

    let mut best_score = std::i16::MIN + 1; // Avoid overflow when negating
    let mut best_move = None;
    let mut board_after_move = Board::default();
    for legal_move in MoveGen::new_legal(board) {
        board.make_move(legal_move, &mut board_after_move);
        let score = -negamax(&board_after_move, depth - 1, -beta, -alpha);

        if score >= beta {
            return Some(legal_move);
        }

        if score > best_score {
            best_score = score;
            best_move = Some(legal_move);
            if score > alpha {
                alpha = score;
            }
        }
    }

    best_move
}

// different version of search starts here that is not linked to the method above
pub fn negamax(board: &Board, depth: usize, mut alpha: i16, beta: i16) -> i16 {
    if depth == 0 {
        return quiescence_search(board, alpha, beta);
    }

    let mut best_score = std::i16::MIN + 1; // Avoid overflow when negating
    let mut board_after_move = Board::default();
    for legal_move in MoveGen::new_legal(board) {
        board.make_move(legal_move, &mut board_after_move);
        let score = -negamax(&board_after_move, depth - 1, -beta, -alpha);

        if score >= beta {
            return score;
        }

        if score > best_score {
            best_score = score;
            if score > alpha {
                alpha = score;
            }
        }
    }

    best_score
}

pub fn quiescence_search(board: &Board, mut alpha: i16, beta: i16) -> i16 {
    let standing_pat = evaluate_position(board);
    if standing_pat >= beta {
        return beta;
    }
    if alpha < standing_pat {
        alpha = standing_pat;
    }

    let mut board_after_move = Board::default();
    let mut legal_moves = MoveGen::new_legal(board);
    let targets = board.color_combined(!board.side_to_move());
    legal_moves.set_iterator_mask(*targets);
    for legal_move in legal_moves {
        board.make_move(legal_move, &mut board_after_move);
        let score = -quiescence_search(&board_after_move, -beta, -alpha);

        if score >= beta {
            return beta;
        }
        if score > alpha {
            alpha = score;
        }
    }

    alpha
}
