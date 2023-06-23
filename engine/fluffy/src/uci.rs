use std::{
    fmt::Display,
    iter::Peekable,
    str::{FromStr, SplitWhitespace},
};

use crate::{
    engine::{Engine, SearchLimit, SearchOptions},
    repetition_cache::ChessGame,
};
use chess::{Board, ChessMove};

pub fn execute_uci(engine: &mut Engine, command_buffer: String) -> bool {
    let mut command_iter = command_buffer.split_whitespace().peekable();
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
        "debug" => return false, // Not supported
        "isready" => println!("readyok"),
        "setoption" => return false, // No options supported
        "register" => return false,  // No registration needed
        "ucinewgame" => engine.load(ChessGame::default()), // Clear cache if necessary
        "position" => {
            if let Some(game) = parse_position(command_iter) {
                engine.load(game)
            }
        }
        "go" => {
            engine.go(parse_search_options(command_iter));
        }
        "stop" => engine.stop(),
        "ponderhit" => return false, // Not supported
        "quit" => {
            engine.stop();
            return true;
        }
        _ => println!("Unknown command: '{}'.", command_buffer.trim()),
    };
    false
}

fn parse_position(mut command_iter: Peekable<SplitWhitespace>) -> Option<ChessGame> {
    let mut game = match command_iter.next() {
        Some("startpos") => {
            command_iter
                .by_ref()
                .take_while(|arg| arg.to_string() != "moves")
                .for_each(drop);
            ChessGame::default()
        }
        Some("fen") => {
            let fen = command_iter
                .by_ref()
                .take_while(|arg| arg.to_string() != "moves")
                .collect::<Vec<&str>>()
                .join(" ");

            if fen.is_empty() {
                eprintln!("No fen specified")
            };
            let board = Board::from_str(&fen);
            match board {
                Ok(board) => ChessGame::new(board),
                Err(e) => {
                    eprintln!("Invalid fen: {}", e);
                    return None;
                }
            }
        }
        None => {
            eprintln!("No position specified");
            return None;
        }
        Some(arg) => {
            eprintln!("Unknown option for position: {}", arg);
            return None;
        }
    };

    for chess_move in command_iter {
        let Ok(chess_move) = ChessMove::from_str(chess_move) else {
            break;
        };
        if !game.board.legal(chess_move) {
            break;
        }
        game.make_move(chess_move);
    }
    Some(game)
}

fn parse_value<TVal: FromStr>(
    command_iter: &mut Peekable<SplitWhitespace>,
    option: &str,
) -> Option<TVal>
where
    TVal::Err: Display,
{
    match command_iter
        .peek()
        .ok_or(format!("no {} specified", option))
        .and_then(|value| TVal::from_str(&value).map_err(|err| err.to_string()))
    {
        Err(e) => {
            eprintln!("Invalid {} command: {}", option, e);
            None
        }
        Ok(value) => {
            command_iter.next();
            Some(value)
        }
    }
}

fn parse_search_options(mut command_iter: Peekable<SplitWhitespace>) -> SearchOptions {
    let mut limit = SearchOptions::new();
    while let Some(option) = command_iter.next() {
        match option {
            /*"searchmoves" => {
                while let Some(chess_move) = command_iter
                    .peek()
                    .and_then(|chess_move| ChessMove::from_str(&chess_move).ok())
                {
                    limit.search_moves.push(chess_move);
                    command_iter.next();
                }
            }*/
            "depth" => {
                if let Some(value) = parse_value::<u16>(command_iter.by_ref(), "depth") {
                    if value > 0 {
                        limit.update_limit(SearchLimit::Depth(value));
                    }
                }
            }
            /*"nodes" => {
                if let Some(value) = parse_value::<u64>(command_iter.by_ref(), "nodes") {
                    limit.update_limit(SearchLimit::Nodes(value));
                }
            }
            "mate" => {
                if let Some(value) = parse_value::<u16>(command_iter.by_ref(), "mate") {
                    limit.update_limit(SearchLimit::Mate(value));
                }
            }*/
            "movetime" => {
                if let Some(value) = parse_value::<u64>(command_iter.by_ref(), "movetime") {
                    limit.update_limit(SearchLimit::MoveTime(value));
                }
            }
            "infinite" => {
                limit.update_limit(SearchLimit::Infinite);
            }
            _ => eprintln!("Unknown option for go: {}", option),
        }
    }
    limit
}
