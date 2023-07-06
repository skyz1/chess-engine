use std::{
    fmt::Debug,
    sync::{Arc, Mutex},
    thread,
    time::Duration,
};

use chess::ChessMove;

use crate::{repetition_cache::ChessGame, search::depthsearch};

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
#[derive(PartialEq, Debug)]

pub enum SearchStatus {
    Running,
    Stopped,
    Finished,
}

#[derive(Debug)]
pub struct SearchState {
    pub search_id: u32,
    pub status: SearchStatus,
    pub best_move: Option<ChessMove>,
}

impl SearchState {
    pub fn new() -> SearchState {
        SearchState {
            search_id: 1,
            status: SearchStatus::Finished,
            best_move: None,
        }
    }
}

pub struct Engine {
    game: ChessGame,
    search_state: Arc<Mutex<SearchState>>,
}

impl Engine {
    pub fn new() -> Engine {
        Engine {
            game: ChessGame::default(),
            search_state: Arc::from(Mutex::from(SearchState::new())),
        }
    }

    pub fn load(&mut self, game: ChessGame) {
        self.game = game;
    }

    pub fn go(&self, search_options: SearchOptions) {
        let mut state = self.search_state.lock().unwrap();
        if state.status != SearchStatus::Finished {
            return;
        }
        (*state).search_id += 1;
        let search_id = state.search_id.clone();
        (*state).status = SearchStatus::Running;
        (*state).best_move = None;
        drop(state);

        if let SearchLimit::MoveTime(time) = search_options.limit {
            let time = Duration::from_millis(u64::max(time-20, (0.9 * (time as f64)) as u64));
            let search_state = self.search_state.clone();
            thread::spawn(move || {
                thread::sleep(time);
                if search_state.lock().unwrap().search_id == search_id {
                    Self::stop_search(search_state);
                }
            });
        }

        let mut game = self.game.clone();
        let depth = if let SearchLimit::Depth(depth) = search_options.limit {
            usize::from(depth)
        } else {
            usize::MAX
        };
        let search_state = self.search_state.clone();

        thread::spawn(move || {
            depthsearch(&mut game, depth, search_state.clone());

            let mut state = search_state.lock().unwrap();
            if state.status == SearchStatus::Running {
                (*state).status = SearchStatus::Finished;
                println!(
                    "bestmove {}",
                    state
                        .best_move
                        .map_or("(none)".to_string(), |best_move| best_move.to_string())
                );
            }
        });
    }

    pub fn stop(&self) {
        Self::stop_search(self.search_state.clone());
    }

    fn stop_search(search_state: Arc<Mutex<SearchState>>) {
        let mut state = search_state.lock().unwrap();
        if state.status == SearchStatus::Running {
            (*state).status = SearchStatus::Stopped;
            let search_id = state.search_id.clone();
            drop(state);

            loop {
                let mut state = search_state.lock().unwrap();
                if state.search_id != search_id || state.status == SearchStatus::Finished {
                    break;
                } else if let Some(best_move) = state.best_move {
                    println!("bestmove {}", best_move);
                    (*state).status = SearchStatus::Finished;
                    break;
                }
                drop(state);
                thread::sleep(Duration::from_millis(5));
            }
        }
    }
}
