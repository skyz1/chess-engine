pub struct ChessEngine {}

pub trait Engine {
    fn load(&self);
    fn go(&self);
    fn stop(&self);
}

impl Engine for ChessEngine {
    fn load(&self) {
        todo!()
    }

    fn go(&self) {
        todo!()
    }

    fn stop(&self) {
        todo!()
    }
}
