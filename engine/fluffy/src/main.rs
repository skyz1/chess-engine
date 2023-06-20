use std::{io, str::FromStr};
mod engine;
mod search;
mod uci;
use search::depthsearch;
use uci::execute_uci;

use crate::engine::Engine;

use chess::{Board, ChessMove, MoveGen, Piece};
mod evaluation;

fn main() {
    let mut command_buffer = String::new();
    let stdin = io::stdin();
    let mut engine = Engine::new();

    loop {
        command_buffer.clear();
        if let Err(e) = stdin.read_line(&mut command_buffer) {
            panic!("Error reading stdin: {}", e);
        }
        if execute_uci(&mut engine, command_buffer.to_owned()) {
            break;
        }
    }
}

// EVALUATION TEST
// fn main() {
//     let mut board = Board::from_str("8/8/8/4p1K1/2k1P3/8/8/8 b - - 0 1");

//     if board.is_err() {
//         panic!("Error parsing board");
//     }

//     let board = board.unwrap();

//     println!("{}", evaluation::evaluate_position(&board));
// }

// SEARCH TEST
//  fn main() {
//     let mut board = Board::default();
//     depthsearch(&board, 2);
//  }
