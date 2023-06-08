use std::{io, str::FromStr};
mod engine;
use chess::Board;

use crate::engine::{ChessEngine, Engine};

fn main() {
    let mut command_buffer = String::new();
    let stdin = io::stdin();
    let mut engine = Engine::new();

    loop {
        command_buffer.clear();
        if let Err(e) = stdin.read_line(&mut command_buffer) {
            panic!("Error reading stdin: {}", e);
        }

        let mut command_iter = command_buffer.split_whitespace();
        let Some(command) = command_iter.next() else {
            continue;
        };

        match command {
            "uci" => {
                println!("id name fluffy");
                println!("id author Noah Garkisch, Robby Kriegk, Noah Leu, Glenn Skrzypczak");
                // No options supported
                println!("uciok");
            }
            "debug" => unimplemented!(),
            "isready" => println!("readyok"),
            "setoption" => continue, // No options supported
            "register" => unimplemented!(),
            "ucinewgame" => engine.load(Board::default()), // Not necessary, maybe clear cache if necessary
            "position" => {
                match command_iter.next() {
                    Some("startpos") => engine.load(Board::default()),
                    Some("fen") => {
                        let fen = command_iter
                            .take_while(|arg| arg.to_string() != "moves")
                            .collect::<Vec<&str>>()
                            .join(" ");

                        if fen.is_empty() {
                            panic!("No fen specified")
                        };
                        match Board::from_str(&fen) {
                            Ok(board) => engine.load(board),
                            Err(e) => panic!("Invalid fen: {}", e),
                        }
                    }
                    None => panic!("No position specified"),
                    Some(arg) => panic!("Unknown position arg: {}", arg),
                }
                // TODO: Support moves
            }
            "go" => engine.go(),
            "stop" => engine.stop(),
            "ponderhit" => continue, // Not necessary
            "quit" => {
                engine.stop();
                break;
            }
            _ => continue,
        };
    }
}
