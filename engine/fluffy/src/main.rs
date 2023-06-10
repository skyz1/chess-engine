use std::{io, str::FromStr};
mod engine;
use chess::{Board, ChessMove};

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

        let mut command_iter = command_buffer.split_whitespace().peekable();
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
            "ucinewgame" => engine.load(Board::default()), // Clear cache if necessary
            "position" => {
                let mut board = match command_iter.next() {
                    Some("startpos") => {
                        command_iter
                            .by_ref()
                            .take_while(|arg| arg.to_string() != "moves")
                            .for_each(drop);
                        Board::default()
                    }
                    Some("fen") => {
                        let fen = command_iter
                            .by_ref()
                            .take_while(|arg| arg.to_string() != "moves")
                            .collect::<Vec<&str>>()
                            .join(" ");

                        if fen.is_empty() {
                            panic!("No fen specified")
                        };
                        Board::from_str(&fen).unwrap_or_else(|e| panic!("Invalid move: {}", e))
                    }
                    None => panic!("No position specified"),
                    Some(arg) => panic!("Unknown position arg: {}", arg),
                };

                for chess_move in command_iter {
                    let chess_move = ChessMove::from_str(chess_move)
                        .unwrap_or_else(|e| panic!("Invalid move: {}", e));
                    if board.legal(chess_move) {
                        board = board.make_move_new(chess_move);
                    } else {
                        break;
                    }
                }

                engine.load(board)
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
