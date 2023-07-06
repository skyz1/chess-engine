use std::collections::HashMap;

use chess::{Board, ChessMove};

#[derive(Clone)]
pub struct RepetitionCache {
    table: HashMap<u64, u8>,
}

// Based on Walleye-Engine
impl RepetitionCache {
    pub fn new() -> RepetitionCache {
        RepetitionCache {
            table: HashMap::new(),
        }
    }

    pub fn push(&mut self, hash: u64) {
        let count = *self.table.get(&hash).unwrap_or(&0);
        self.table.insert(hash, count + 1);
    }

    pub fn pop(&mut self, hash: u64) {
        if let Some(&val) = self.table.get(&hash) {
            self.table.insert(hash, val - 1);
        }
    }

    pub fn is_draw_by_repetition(&mut self, hash: u64) -> bool {
        let count = *self.table.get(&hash).unwrap_or(&0);
        count >= 2
    }
}

#[derive(Clone)]
pub struct ChessGame {
    pub board: Board,
    pub repetition_cache: RepetitionCache,
}

impl ChessGame {
    pub fn default() -> ChessGame {
        let mut game = ChessGame {
            board: Board::default(),
            repetition_cache: RepetitionCache::new(),
        };
        game.repetition_cache.push(game.board.get_hash());
        game
    }
    pub fn new(board: Board) -> ChessGame {
        let mut game = ChessGame {
            board,
            repetition_cache: RepetitionCache::new(),
        };
        game.repetition_cache.push(game.board.get_hash());
        game
    }
    pub fn make_move(&mut self, chess_move: ChessMove) {
        self.board = self.board.make_move_new(chess_move);
        self.repetition_cache.push(self.board.get_hash());
    }
}
