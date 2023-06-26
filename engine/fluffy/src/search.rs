use crate::{
    data::{DRAW, LOSE, NEG_INF, PIECE_VALUES, POS_INF, WIN},
    evaluation::evaluate_position_maximizing,
    repetition_cache::{ChessGame, RepetitionCache},
    transposition_table::{Entry, EntryFlag, TranspositionTable},
};
use std::{
    mem,
    sync::{Arc, Mutex},
};

use chess::{Board, BoardStatus, ChessMove, MoveGen, EMPTY};

use crate::engine::{SearchState, SearchStatus};

const MAX_PLY_FROM_ROOT: i16 = 64; // Prevent stack overflow

pub fn depthsearch(game: &mut ChessGame, depth: usize, search_state: Arc<Mutex<SearchState>>) {
    let mut state = search_state.lock().unwrap();
    let search_id = state.search_id.clone();
    (*state).best_move = sort_moves(&game.board, MoveGen::new_legal(&game.board))
        .first()
        .map(|scored_move| scored_move.0);
    if state.best_move == None {
        return;
    }
    drop(state);

    let mut ttable = TranspositionTable::new(50);

    for current_depth in 1..=depth {
        if let Some(best_move) = start_search(
            &game.board,
            current_depth,
            &mut ttable,
            &mut game.repetition_cache,
        ) {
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

pub fn start_search(
    board: &Board,
    depth: usize,
    ttable: &mut TranspositionTable,
    rcache: &mut RepetitionCache,
) -> Option<ChessMove> {
    let mut alpha = NEG_INF;
    let beta = POS_INF;

    // TODO: Use move score to get instant guess
    let mut best_move = None;

    // TODO: Search best move from last iteration first
    for (legal_move, _) in sort_moves(board, MoveGen::new_legal(board)) {
        let score = unsafe {
            let mut board_after_move = mem::MaybeUninit::<Board>::uninit();
            board.make_move(legal_move, &mut *board_after_move.as_mut_ptr());
            -cached_negamax(
                &*board_after_move.as_ptr(),
                depth - 1,
                1,
                -beta,
                -alpha,
                ttable,
                rcache,
            )
        };

        if score > alpha {
            alpha = score;
            best_move = Some(legal_move);
        }
    }

    best_move
}

// different version of search starts here that is not linked to the method above
// Inspiration: Walleye Engine
pub fn cached_negamax(
    board: &Board,
    depth: usize,
    ply_from_root: i16,
    mut alpha: i16,
    mut beta: i16,
    ttable: &mut TranspositionTable,
    rcache: &mut RepetitionCache,
) -> i16 {
    let initial_alpha = alpha;

    // Lookup in transposition table
    let hash = board.get_hash();
    if let Some(entry) = ttable.get(hash) {
        if entry.hash == hash && entry.depth >= depth {
            match entry.flag {
                EntryFlag::EXACT => {
                    return i16::clamp(entry.score, LOSE + ply_from_root, WIN - ply_from_root);
                    // Correct for cached shorter mates
                }
                EntryFlag::LOWERBOUND => alpha = i16::max(alpha, entry.score),
                EntryFlag::UPPERBOUND => beta = i16::min(beta, entry.score),
            }

            if alpha >= beta {
                return i16::clamp(entry.score, LOSE + ply_from_root, WIN - ply_from_root);
                // Correct for cached shorter mates
            }
        }
    }

    // Draw by repetition
    let score = if rcache.is_draw_by_repetition(hash) {
        0
    } else {
        rcache.push(hash);
        let score = negamax(board, depth, ply_from_root, alpha, beta, ttable, rcache);
        rcache.pop(hash);
        score
    };

    let flag = if score <= initial_alpha {
        EntryFlag::UPPERBOUND
    } else if score >= beta {
        EntryFlag::LOWERBOUND
    } else {
        EntryFlag::EXACT
    };
    ttable.save(Entry {
        score,
        depth,
        hash,
        flag,
    });

    score
}

// different version of search starts here that is not linked to the method above
// Inspiration: Walleye Engine
pub fn negamax(
    board: &Board,
    depth: usize,
    ply_from_root: i16,
    alpha: i16,
    beta: i16,
    ttable: &mut TranspositionTable,
    rcache: &mut RepetitionCache,
) -> i16 {
    // Do quiescence search or extend the search when in check
    let is_not_in_check = board.checkers().eq(&EMPTY);
    let depth = if depth == 0 || ply_from_root >= MAX_PLY_FROM_ROOT {
        if is_not_in_check {
            // NODES_EVALUATED.set(NODES_EVALUATED.take() + 1);
            return quiescence_search(board, alpha, beta, 14);
        }
        depth + 1
    } else {
        depth
    };

    // Find shortest mate
    let mut alpha = i16::max(alpha, LOSE + ply_from_root);
    let beta = i16::min(beta, WIN - ply_from_root);
    if alpha >= beta {
        return alpha;
    }

    // Null Move Pruning
    if depth >= 3 && is_not_in_check {
        if let Some(board_after_null_move) = board.null_move() {
            let score = -cached_negamax(
                &board_after_null_move,
                depth - 3,
                ply_from_root + 1,
                -beta,
                -beta + 1,
                ttable,
                rcache,
            );
            if score >= beta {
                return beta;
            }
        }
    }

    // Return evaluation early
    let moves = sort_moves(board, MoveGen::new_legal(board));
    if moves.is_empty() {
        if board.status() == BoardStatus::Checkmate {
            return LOSE + ply_from_root; // Longer mates are worse than shorter ones
        } else {
            return DRAW;
        }
    }

    // One-Reply-Extensions
    let depth = if moves.len() == 1 { depth + 1 } else { depth };

    // Principle variation
    let mut best_score = unsafe {
        let mut board_after_move = mem::MaybeUninit::<Board>::uninit();
        board.make_move(
            moves.first().unwrap().0,
            &mut *board_after_move.as_mut_ptr(),
        );
        -cached_negamax(
            &*board_after_move.as_ptr(),
            depth - 1,
            ply_from_root + 1,
            -beta,
            -alpha,
            ttable,
            rcache,
        )
    };

    if best_score > alpha {
        if best_score >= beta {
            return best_score;
        }
        alpha = best_score;
    }

    let mut evaluated_moves = 1;
    for (legal_move, relevance) in moves.iter().skip(1) {
        let reduction = if *relevance > 0 || evaluated_moves < 3 || depth < 2 {
            0
        } else {
            1
        };

        let score = unsafe {
            let mut board_after_move = mem::MaybeUninit::<Board>::uninit();
            board.make_move(*legal_move, &mut *board_after_move.as_mut_ptr());

            // Zero Window Search
            let mut score = -cached_negamax(
                &*board_after_move.as_ptr(),
                depth - 1 - reduction,
                ply_from_root + 1,
                -alpha - 1,
                -alpha,
                ttable,
                rcache,
            );

            if score > alpha && score < beta {
                // Result is outside of the window and a full search is required
                score = -cached_negamax(
                    &*board_after_move.as_ptr(),
                    depth - 1 - reduction,
                    ply_from_root + 1,
                    -beta,
                    -alpha,
                    ttable,
                    rcache,
                );

                if score > alpha {
                    alpha = score;
                }
            }
            score
        };

        if score > best_score {
            if score >= beta {
                return score;
            }
            best_score = score;
        }

        evaluated_moves += 1;
    }

    best_score
}

pub fn quiescence_search(board: &Board, mut alpha: i16, beta: i16, depth: usize) -> i16 {
    let static_value = evaluate_position_maximizing(board);
    if depth == 0 {
        return static_value;
    }
    if static_value >= beta {
        return beta;
    }
    if alpha < static_value {
        alpha = static_value;
    }

    let mut legal_moves = MoveGen::new_legal(board);
    let targets = board.color_combined(!board.side_to_move());
    legal_moves.set_iterator_mask(*targets);
    for (legal_move, relevance) in sort_moves(board, legal_moves) {
        let reduction = if relevance > 1001000 { 0 } else { 1 };
        let score = unsafe {
            let mut board_after_move = mem::MaybeUninit::<Board>::uninit();
            board.make_move(legal_move, &mut *board_after_move.as_mut_ptr());
            -quiescence_search(
                &*board_after_move.as_ptr(),
                -beta,
                -alpha,
                depth - reduction,
            )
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

pub fn sort_moves(board: &Board, moves: MoveGen) -> Vec<(ChessMove, i32)> {
    let mut moves = moves
        .map(|chess_move| {
            // Adapted from the tscp Engine

            // Higher is better, but the vector is sorted in ascending order - therefore return negative scores
            let relevance = if let Some(promotion) = chess_move.get_promotion() {
                // Promotion
                1000000 + (PIECE_VALUES[promotion as usize] as i32 * 10)
            } else if let Some(captured) = board.piece_on(chess_move.get_dest()) {
                // Capture: Most Valuable Victim - Least Valuable Aggressor
                1000000 + (PIECE_VALUES[captured as usize] as i32 * 10)
                    - PIECE_VALUES[board.piece_on(chess_move.get_source()).unwrap() as usize] as i32
            } else {
                // Search normal move last
                // TODO: History Table - Search Moves that caused cutoff in the past first
                0
            };
            (chess_move, relevance)
        })
        .collect::<Vec<(ChessMove, i32)>>();
    moves.sort_unstable_by_key(|(_, relevance)| relevance.to_owned());
    moves
}
