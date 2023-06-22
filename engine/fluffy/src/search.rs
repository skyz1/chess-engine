use crate::{data::PIECE_VALUES, evaluation::evaluate_position_maximizing};
use std::{
    mem,
    sync::{Arc, Mutex},
};

use chess::{Board, BoardStatus, ChessMove, MoveGen, EMPTY};

use crate::engine::{SearchState, SearchStatus};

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
        } else {
            return;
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

    let mut best_score = std::i16::MIN;
    let mut best_move = None;

    // TODO: Search best move from last iteration first
    for legal_move in sort_moves(board, MoveGen::new_legal(board)) {
        let score = unsafe {
            let mut board_after_move = mem::MaybeUninit::<Board>::uninit();
            board.make_move(legal_move, &mut *board_after_move.as_mut_ptr());
            -negamax(&*board_after_move.as_ptr(), depth - 1, -beta, -alpha)
        };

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
// Inspiration: Walleye Engine
pub fn negamax(board: &Board, depth: usize, mut alpha: i16, beta: i16) -> i16 {
    // Do quiescence search or extend the search when in check
    let depth = if depth == 0 {
        if board.checkers().eq(&EMPTY) {
            return quiescence_search(board, alpha, beta);
        }
        depth + 1
    } else {
        depth
    };

    // TODO: Principle variation search?

    // TODO: Null Move Pruning?

    let moves = sort_moves(board, MoveGen::new_legal(board));
    if moves.is_empty() {
        if board.status() == BoardStatus::Checkmate {
            return std::i16::MIN + 1; // Avoid overflow when negating
        } else {
            return 0;
        }
    }

    let mut best_score = std::i16::MIN;
    for legal_move in moves {
        let score = unsafe {
            let mut board_after_move = mem::MaybeUninit::<Board>::uninit();
            board.make_move(legal_move, &mut *board_after_move.as_mut_ptr());
            // TODO: Zero Window Search?
            -negamax(&*board_after_move.as_ptr(), depth - 1, -beta, -alpha)
        };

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
    let static_value = evaluate_position_maximizing(board);
    if static_value >= beta {
        return beta;
    }
    if alpha < static_value {
        alpha = static_value;
    }

    let mut legal_moves = MoveGen::new_legal(board);
    let targets = board.color_combined(!board.side_to_move());
    legal_moves.set_iterator_mask(*targets);
    for legal_move in sort_moves(board, legal_moves) {
        let score = unsafe {
            let mut board_after_move = mem::MaybeUninit::<Board>::uninit();
            board.make_move(legal_move, &mut *board_after_move.as_mut_ptr());
            -quiescence_search(&*board_after_move.as_ptr(), -beta, -alpha)
        };

        if score >= beta {
            return beta;
        }
        if score > alpha {
            alpha = score;
        }
    }

    alpha
}

pub fn sort_moves(board: &Board, moves: MoveGen) -> Vec<ChessMove> {
    let mut moves = moves.collect::<Vec<ChessMove>>();
    moves.sort_unstable_by_key(|chess_move| {
        // Adapted from the tscp Engine

        // Higher is better, but the vector is sorted in ascending order - therefore return negative scores
        if let Some(promotion) = chess_move.get_promotion() {
            // Promotion
            let score = 1000000 + (PIECE_VALUES[promotion as usize] as i32 * 10);
            return -score;
        } else if let Some(captured) = board.piece_on(chess_move.get_dest()) {
            // Capture: Most Valuable Victim - Least Valuable Aggressor
            let score = 1000000 + (PIECE_VALUES[captured as usize] as i32 * 10)
                - PIECE_VALUES[board.piece_on(chess_move.get_source()).unwrap() as usize] as i32;
            return -score;
        } else {
            // Search normal move last
            // TODO: History Table - Search Moves that caused cutoff in the past first
            return 0;
        }
    });
    moves
}
