use std::mem;

use chess::ChessMove;

#[derive(Copy, Clone, PartialEq, Eq, Debug)]
pub enum EntryFlag {
    EXACT(Option<ChessMove>),
    LOWERBOUND,
    UPPERBOUND,
}

#[derive(Copy, Clone, PartialEq, Eq, Debug)]
pub struct Entry {
    pub score: i16,
    pub hash: u64,
    pub depth: usize,
    pub flag: EntryFlag,
}

pub struct TranspositionTable {
    table: Vec<Option<Entry>>,
}

// Based on Purple-Engine
impl TranspositionTable {
    pub fn new(mb: usize) -> TranspositionTable {
        let size = mb * 1024 * 1024 / mem::size_of::<Entry>();
        TranspositionTable {
            table: vec![None; size],
        }
    }

    pub fn save(&mut self, entry: Entry) -> bool {
        let index = entry.hash as usize % self.table.len();
        match self.table[index] {
            Some(current) if current.depth > entry.depth => false,
            _ => {
                self.table[index] = Some(entry);
                true
            }
        }
    }

    pub fn get(&self, hash: u64) -> Option<Entry> {
        let index = hash as usize % self.table.len();
        self.table[index]
    }
}
