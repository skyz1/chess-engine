use std::io;
mod engine;
mod uci;
mod search;
use uci::execute_uci;

use crate::engine::Engine;

// fn main() {
// let mut command_buffer = String::new();
// let stdin = io::stdin();
// let mut engine = Engine::new();

// loop {
//     command_buffer.clear();
//     if let Err(e) = stdin.read_line(&mut command_buffer) {
//         panic!("Error reading stdin: {}", e);
//     }
//     if execute_uci(&mut engine, command_buffer.to_owned()) {
//         break;
//     }
// }
// }

use chess::{Board, ChessMove, MoveGen, Piece};
mod evaluation;

fn main() {
    let mut board = Board::default();

    println!("{}", evaluation::get_material(&board));
}
