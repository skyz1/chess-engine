use std::{
    iter::Peekable,
    str::{FromStr, SplitWhitespace},
};

use crate::engine::{ChessEngine, Engine, SearchLimit, SearchOptions};
use chess::{Board, ChessMove};

pub fn execute_uci(engine: &mut Engine, command: String) -> bool {
    let mut command_iter = command.split_whitespace().peekable();
    let Some(command) = command_iter.next() else {
        return false;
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
        "setoption" => unimplemented!(), // No options supported
        "register" => unimplemented!(),
        "ucinewgame" => engine.load(Board::default()), // Clear cache if necessary
        "position" => engine.load(parse_position(command_iter)),
        "go" => {
            engine.go(parse_search_options(command_iter));
        }
        "stop" => engine.stop(),
        "ponderhit" => unimplemented!(), // Not necessary
        "quit" => {
            engine.stop();
            return true;
        }
        command => panic!("Command not supported: {}", command),
    };
    false
}

fn parse_position(mut command_iter: Peekable<SplitWhitespace>) -> Board {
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
        let chess_move =
            ChessMove::from_str(chess_move).unwrap_or_else(|e| panic!("Invalid move: {}", e));
        if board.legal(chess_move) {
            board = board.make_move_new(chess_move);
        } else {
            break;
        }
    }
    board
}

fn parse_search_options(mut command_iter: Peekable<SplitWhitespace>) -> SearchOptions {
    let mut limit = SearchOptions::new();
    while let Some(option) = command_iter.next() {
        match option {
            "searchmoves" => {
                while let Some(chess_move) = command_iter
                    .peek()
                    .and_then(|chess_move| ChessMove::from_str(&chess_move).ok())
                {
                    limit.search_moves.push(chess_move);
                    command_iter.next();
                }
            }
            "depth" => {
                match command_iter
                    .peek()
                    .ok_or("no depth specified".to_string())
                    .and_then(|depth| {
                        depth
                            .to_owned()
                            .parse::<u16>()
                            .map_err(|err| err.to_string())
                    }) {
                    Err(e) => panic!("Invalid depth command: {}", e),
                    Ok(depth) => {
                        limit.update_limit(SearchLimit::Depth(depth));
                        command_iter.next();
                    }
                }
            }
            "nodes" => {
                match command_iter
                    .peek()
                    .ok_or("no node count specified".to_string())
                    .and_then(|nodes| {
                        nodes
                            .to_owned()
                            .parse::<u64>()
                            .map_err(|err| err.to_string())
                    }) {
                    Err(e) => panic!("Invalid nodes command: {}", e),
                    Ok(nodes) => {
                        limit.update_limit(SearchLimit::Nodes(nodes));
                        command_iter.next();
                    }
                }
            }
            "mate" => {
                match command_iter
                    .peek()
                    .ok_or("no move count specified".to_string())
                    .and_then(|mate| {
                        mate.to_owned()
                            .parse::<u16>()
                            .map_err(|err| err.to_string())
                    }) {
                    Err(e) => panic!("Invalid mate command: {}", e),
                    Ok(mate) => {
                        limit.update_limit(SearchLimit::Mate(mate));
                        command_iter.next();
                    }
                }
            }
            "movetime" => {
                match command_iter
                    .peek()
                    .ok_or("no time specified".to_string())
                    .and_then(|time| {
                        time.to_owned()
                            .parse::<u64>()
                            .map_err(|err| err.to_string())
                    }) {
                    Err(e) => panic!("Invalid movetime command: {}", e),
                    Ok(time) => {
                        limit.update_limit(SearchLimit::MoveTime(time));
                        command_iter.next();
                    }
                }
            }
            "infinite" => {
                limit.update_limit(SearchLimit::Infinite);
            }
            _ => panic!("Option not supported: {}", option),
        }
    }
    limit
}
