use crate::{
    data::{DRAW, LOSE, NEG_INF, PIECE_VALUES, POS_INF, WIN},
    evaluation::{dist_to_pawn, evaluate_position_maximizing, is_past_square},
    opening_database::get_move,
    repetition_cache::{ChessGame, RepetitionCache},
    transposition_table::{Entry, EntryFlag, TranspositionTable},
};
use std::{
    mem,
    sync::{Arc, Mutex},
};

use chess::{Board, ChessMove, MoveGen, Piece, EMPTY};

use crate::engine::{SearchState, SearchStatus};

const MAX_PLY_FROM_ROOT: i16 = 64; // Prevent stack overflow
const MAX_DEPTH: usize = 64; // Prevent stack overflow

pub fn depthsearch(game: &mut ChessGame, depth: usize, search_state: Arc<Mutex<SearchState>>) {
    if let Some(opening_move) = get_move(&game.board) {
        let mut state = search_state.lock().unwrap();
        (*state).best_move = Some(opening_move);
        return;
    }

    let mut history_table = [[0; 64]; 64];

    let mut state = search_state.lock().unwrap();
    let search_id = state.search_id.clone();
    (*state).best_move = sort_moves(
        &game.board,
        MoveGen::new_legal(&game.board),
        None,
        &mut history_table,
    )
    .first()
    .map(|scored_move| scored_move.0);
    if state.best_move == None {
        return;
    }
    drop(state);

    let mut ttable = TranspositionTable::new(50);

    for current_depth in 1..=usize::min(MAX_DEPTH, depth) {
        if let Some(best_move) = start_search(
            &game.board,
            current_depth,
            &mut ttable,
            &mut game.repetition_cache,
            &mut history_table,
        ) {
            // println!("Depth {current_depth}: {best_move}");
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
    history_table: &mut [[i32; 64]; 64],
) -> Option<ChessMove> {
    let mut alpha = NEG_INF;
    let beta = POS_INF;

    let mut best_move = None;

    for (legal_move, _) in sort_moves(board, MoveGen::new_legal(board), best_move, history_table) {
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
                history_table,
            )
        };

        if score > alpha {
            history_table[legal_move.get_source().to_index()][legal_move.get_dest().to_index()] +=
                (depth * depth) as i32;
            alpha = score;
            best_move = Some(legal_move);
        }
    }

    best_move
}

// different version of search starts here that is not linked to the method above
pub fn cached_negamax(
    board: &Board,
    depth: usize,
    ply_from_root: i16,
    mut alpha: i16,
    mut beta: i16,
    ttable: &mut TranspositionTable,
    rcache: &mut RepetitionCache,
    history_table: &mut [[i32; 64]; 64],
) -> i16 {
    let initial_alpha = alpha;

    // Lookup in transposition table
    let hash = board.get_hash();
    let mut last_best_move = None;
    if let Some(entry) = ttable.get(hash) {
        if entry.hash == hash {
            if entry.depth >= depth {
                match entry.flag {
                    EntryFlag::EXACT(_) => {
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
            } else if let EntryFlag::EXACT(chess_move) = entry.flag {
                last_best_move = chess_move
            }
        }
    }

    // Draw by repetition
    let (score, best_move) = if rcache.is_draw_by_repetition(hash) {
        (0, None)
    } else {
        rcache.push(hash);
        let (score, best_move) = negamax(
            board,
            depth,
            ply_from_root,
            alpha,
            beta,
            last_best_move,
            ttable,
            rcache,
            history_table,
        );
        rcache.pop(hash);
        (score, best_move)
    };

    let flag = if score <= initial_alpha {
        EntryFlag::UPPERBOUND
    } else if score >= beta {
        EntryFlag::LOWERBOUND
    } else {
        EntryFlag::EXACT(best_move)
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
    last_best_move: Option<ChessMove>,
    ttable: &mut TranspositionTable,
    rcache: &mut RepetitionCache,
    history_table: &mut [[i32; 64]; 64],
) -> (i16, Option<ChessMove>) {
    // Return evaluation early
    let is_not_in_check = board.checkers().eq(&EMPTY);
    let moves = MoveGen::new_legal(board).collect::<Vec<ChessMove>>();
    if moves.is_empty() {
        if is_not_in_check {
            return (DRAW, None);
        } else {
            return (LOSE + ply_from_root, None); // Longer mates are worse than shorter ones
        }
    }

    // One-Reply-Extensions
    let depth = if moves.len() == 1 { depth + 1 } else { depth };

    // Do quiescence search or extend the search when in check
    let depth = if depth == 0 || ply_from_root >= MAX_PLY_FROM_ROOT {
        if is_not_in_check {
            return (
                quiescence_search(board, alpha, beta, 14, history_table),
                None,
            );
        }
        depth + 1
    } else {
        depth
    };

    // Find shortest mate
    let mut alpha = i16::max(alpha, LOSE + ply_from_root);
    let beta = i16::min(beta, WIN - ply_from_root);
    if alpha >= beta {
        return (alpha, None);
    }

    // Null Move Pruning
    let is_pawn_endgame =
        (!(board.pieces(Piece::Pawn) | board.pieces(Piece::King)) & board.combined()) == EMPTY;
    if depth >= 3 && is_not_in_check && !is_pawn_endgame {
        if let Some(board_after_null_move) = board.null_move() {
            let score = -cached_negamax(
                &board_after_null_move,
                depth - 3,
                ply_from_root + 1,
                -beta,
                -beta + 1,
                ttable,
                rcache,
                history_table,
            );
            if score >= beta {
                return (beta, None);
            }
        }
    }

    // Passed Pawn Extensions
    let get_passed_pawn_extension = |chess_move: &ChessMove| {
        if !is_pawn_endgame {
            return 0;
        }
        if chess_move.get_promotion() != None {
            return 1;
        }
        if board.piece_on(chess_move.get_source()) == Some(Piece::Pawn)
            && is_past_square(
                board,
                chess_move.get_dest(),
                board.color_on(chess_move.get_source()).unwrap(),
            )
        {
            return 1;
        }
        0
    };

    let moves = sort_moves(board, moves.into_iter(), last_best_move, history_table);
    // Principle variation
    let (mut best_score, mut best_move) = unsafe {
        let pv = moves.first().unwrap().0;
        let mut board_after_move = mem::MaybeUninit::<Board>::uninit();
        board.make_move(pv, &mut *board_after_move.as_mut_ptr());
        (
            -cached_negamax(
                &*board_after_move.as_ptr(),
                depth - 1 + get_passed_pawn_extension(&pv),
                ply_from_root + 1,
                -beta,
                -alpha,
                ttable,
                rcache,
                history_table,
            ),
            Some(pv),
        )
    };

    if best_score > alpha {
        history_table[best_move.unwrap().get_source().to_index()]
            [best_move.unwrap().get_dest().to_index()] += (depth * depth) as i32;
        if best_score >= beta {
            return (best_score, best_move);
        }
        alpha = best_score;
    }

    let mut evaluated_moves = 1;
    for (legal_move, relevance) in moves.iter().skip(1) {
        let mut reduction = 1;
        if *relevance <= 0 && evaluated_moves >= 3 {
            reduction += 1;
        };
        let color = board.color_on(legal_move.get_source()).unwrap();
        if is_pawn_endgame
            && board.piece_on(legal_move.get_source()) == Some(Piece::King)
            && dist_to_pawn(board, legal_move.get_source(), color)
                > dist_to_pawn(board, legal_move.get_dest(), color)
        {
            reduction += 1;
        }
        reduction = reduction.min(depth);

        let score = unsafe {
            let mut board_after_move = mem::MaybeUninit::<Board>::uninit();
            board.make_move(*legal_move, &mut *board_after_move.as_mut_ptr());

            // Zero Window Search
            let mut score = -cached_negamax(
                &*board_after_move.as_ptr(),
                depth - reduction + get_passed_pawn_extension(legal_move),
                ply_from_root + 1,
                -alpha - 1,
                -alpha,
                ttable,
                rcache,
                history_table,
            );

            if score > alpha && score < beta {
                // Result is outside of the window and a full search is required
                score = -cached_negamax(
                    &*board_after_move.as_ptr(),
                    depth - reduction + get_passed_pawn_extension(legal_move),
                    ply_from_root + 1,
                    -beta,
                    -alpha,
                    ttable,
                    rcache,
                    history_table,
                );

                if score > alpha {
                    history_table[legal_move.get_source().to_index()]
                        [legal_move.get_dest().to_index()] += (depth * depth) as i32;
                    alpha = score;
                }
            }
            score
        };

        if score > best_score {
            if score >= beta {
                return (score, Some(*legal_move));
            }
            best_score = score;
            best_move = Some(*legal_move)
        }

        evaluated_moves += 1;
    }

    (best_score, best_move)
}

pub fn quiescence_search(
    board: &Board,
    mut alpha: i16,
    beta: i16,
    depth: usize,
    history_table: &mut [[i32; 64]; 64],
) -> i16 {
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
    for (legal_move, relevance) in sort_moves(board, legal_moves, None, history_table) {
        let reduction = if relevance > 1001000 { 0 } else { 1 };
        let score = unsafe {
            let mut board_after_move = mem::MaybeUninit::<Board>::uninit();
            board.make_move(legal_move, &mut *board_after_move.as_mut_ptr());
            -quiescence_search(
                &*board_after_move.as_ptr(),
                -beta,
                -alpha,
                depth - reduction,
                history_table,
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

pub fn sort_moves<T>(
    board: &Board,
    moves: T,
    last_best_move: Option<ChessMove>,
    history_table: &mut [[i32; 64]; 64],
) -> Vec<(ChessMove, i32)>
where
    T: Iterator<Item = ChessMove>,
{
    let mut moves = moves
        .map(|chess_move| {
            // Adapted from the tscp Engine

            // Higher is better, but the vector is sorted in ascending order - therefore return negative scores
            let relevance = if Some(chess_move) == last_best_move {
                // Known best move
                2000000
            } else if let Some(promotion) = chess_move.get_promotion() {
                // Promotion
                1000000 + (PIECE_VALUES[promotion as usize] as i32 * 10)
            } else if board.piece_on(chess_move.get_source()) == Some(Piece::Pawn)
                && is_past_square(
                    board,
                    chess_move.get_dest(),
                    board.color_on(chess_move.get_source()).unwrap(),
                )
            {
                // Past Pawn
                1000000
            } else if let Some(captured) = board.piece_on(chess_move.get_dest()) {
                // Capture: Most Valuable Victim - Least Valuable Aggressor
                1000000 + (PIECE_VALUES[captured as usize] as i32 * 10)
                    - PIECE_VALUES[board.piece_on(chess_move.get_source()).unwrap() as usize] as i32
            } else {
                // Search normal move last
                history_table[chess_move.get_source().to_index()][chess_move.get_dest().to_index()]
            };
            (chess_move, relevance)
        })
        .collect::<Vec<(ChessMove, i32)>>();
    moves.sort_unstable_by_key(|(_, relevance)| -relevance);
    moves
}
