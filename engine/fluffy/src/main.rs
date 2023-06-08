use std::io;

fn main() {
    let mut command_buffer = String::new();
    let stdin = io::stdin();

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
            _ => continue,
        };
    }
}
