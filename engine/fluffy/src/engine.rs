use chess::{Board, ChessMove, MoveGen};

use crate::search::depthsearch;

pub struct Engine {
    board: Board,
}

#[derive(Clone)]
pub enum SearchLimit {
    MoveTime(u64), // search for exactly x msec
    Mate(u16),     // Search for a mate in x moves
    Depth(u16),    // Search only x plys
    Nodes(u64),    // Search only x nodes
    Infinite,      // infinite
}

impl SearchLimit {
    pub fn precedence(&self) -> u8 {
        match self {
            SearchLimit::MoveTime(_) => 5,
            SearchLimit::Mate(_) => 4,
            SearchLimit::Depth(_) => 3,
            SearchLimit::Nodes(_) => 2,
            SearchLimit::Infinite => 1,
        }
    }
}

pub struct SearchOptions {
    pub limit: SearchLimit,
    pub search_moves: Vec<ChessMove>,
}

impl SearchOptions {
    pub fn new() -> SearchOptions {
        SearchOptions {
            limit: SearchLimit::Infinite,
            search_moves: vec![],
        }
    }

    pub fn update_limit(&mut self, new_limit: SearchLimit) {
        if new_limit.precedence() >= self.limit.precedence() {
            self.limit = new_limit
        }
    }
}

impl Engine {
    pub fn new() -> Engine {
        Engine {
            board: Board::default(),
        }
    }

    pub fn load(&mut self, board: Board) {
        self.board = board;
    }

    pub fn go(&self, limit: SearchOptions) {
        //slet best_move = MoveGen::new_legal(&self.board).next().unwrap();
        let best_move = depthsearch( &self.board, 4).unwrap();
        
        // print all possible moves
        //let mut moves = MoveGen::new_legal(&self.board);
        // while let Some(m) = moves.next() {
        //     println!("{}", m);
        // }
        println!("bestmove {}", best_move)
    }

    pub fn stop(&self) {
        // Stop evaluation threads
    }
}
