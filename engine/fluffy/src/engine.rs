use chess::Board;

pub struct Engine {
    board: Board,
}

pub trait ChessEngine {
    fn load(&mut self, board: Board);
    fn go(&self);
    fn stop(&self);
}

impl ChessEngine for Engine {
    fn load(&mut self, board: Board) {
        self.board = board;
    }

    fn go(&self) {
        todo!()
    }

    fn stop(&self) {
        todo!()
    }
}

impl Engine {
    pub fn new() -> Engine {
        Engine {
            board: Board::default(),
        }
    }
}
