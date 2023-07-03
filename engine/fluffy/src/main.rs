use std::io;
mod engine;
mod opening_database;
mod piece_tables;
mod search;
mod uci;
use uci::execute_uci;

use crate::engine::Engine;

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
