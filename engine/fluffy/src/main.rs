mod engine;
use std::io;

fn main() {
    let mut command_buffer = String::new();
    let stdin = io::stdin();
    let engine = engine::Engine

    loop {
        if let Err(e) = stdin.read_line(&mut command_buffer) {
            panic!("Error reading stdin: {}", e);
        }

        let mut command_iter = command_buffer.split_whitespace();
        let Some(command) = command_iter.next() else {
            continue;
        };
        let args = command_iter.collect::<Vec<&str>>();

        match command {
            "uci" => {
                println!("id name fluffy");
                println!("id author Noah Garkisch, Robby Kriegk, Noah Leu, Glenn Skrzypczak");
                // No options supported
                println!("uciok");
            },
            "debug" => unimplemented!(),
            "isready" => println!("readyok"),
            "setoption" => continue, // No options supported
            "register" => unimplemented!(),
            "ucinewgame" => continue, // Not necessary
            "position" => engine.load(),
            "go" => engine.go(),
            "stop" => engine.stop(),
            "ponderhit" => continue, // Not necessary
            "quit" => {
                engine.stop();
                break;
            },
            _ => continue,
        };
    }
}
