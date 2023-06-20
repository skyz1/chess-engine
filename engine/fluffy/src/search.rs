use std::sync::{Arc, Mutex};

use chess::{Board, ChessMove, Color, MoveGen};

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
                println!("reported move in depth {}", current_depth);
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
    let alpha = std::i16::MIN;
    let beta = std::i16::MAX;

    let default_color: i16 = if board.side_to_move() == Color::White {
        1
    } else {
        -1
    };

    MoveGen::new_legal(board).max_by_key(|_move| {
        let mut board_after_move = Board::default();
        board.make_move(*_move, &mut board_after_move);
        negamax(
            &board_after_move,
            depth - 1,
            &mut -beta,
            &mut -alpha,
            -default_color,
        )
    })
}

// different version of search starts here that is not linked to the method above
pub fn negamax(board: &Board, depth: usize, alpha: &mut i16, beta: &mut i16, color: i16) -> i16 {
    if depth == 0 || board.status() != chess::BoardStatus::Ongoing {
        return color * evaluate_position(board);
    }

    let mut board_after_move = Board::default();
    let mut value = std::i16::MIN;
    for legal_move in MoveGen::new_legal(board) {
        board.make_move(legal_move, &mut board_after_move);
        value = i16::max(
            value,
            -negamax(
                &board_after_move,
                depth - 1,
                &mut (-(*beta)),
                &mut (-(*alpha)),
                -color,
            ),
        );

        *alpha = i16::max(*alpha, value);

        if *alpha >= *beta {
            break;
        }
    }

    value
}
