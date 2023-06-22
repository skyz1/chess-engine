use crate::data::{get_piece_table_scores, PIECE_VALUES};
use chess::{BitBoard, Board, BoardStatus, Color, Piece};

pub fn get_material(board: &Board) -> (i16, i16, i16) {
    // get bitmaps for each piece type
    let pawns: &BitBoard = board.pieces(Piece::Pawn);
    let knights: &BitBoard = board.pieces(Piece::Knight);
    let bishops: &BitBoard = board.pieces(Piece::Bishop);
    let rooks: &BitBoard = board.pieces(Piece::Rook);
    let queens: &BitBoard = board.pieces(Piece::Queen);

    // get bitmaps for each color
    let white_pieces: &BitBoard = board.color_combined(Color::White);
    let black_pieces: &BitBoard = board.color_combined(Color::Black);

    // get bitmaps for each piece type for each color by ANDing the piece bitmaps with the color bitmaps
    let white_pawns: BitBoard = pawns & white_pieces;
    let white_knights: BitBoard = knights & white_pieces;
    let white_bishops: BitBoard = bishops & white_pieces;
    let white_rooks: BitBoard = rooks & white_pieces;
    let white_queens: BitBoard = queens & white_pieces;

    let black_pawns: BitBoard = pawns & black_pieces;
    let black_knights: BitBoard = knights & black_pieces;
    let black_bishops: BitBoard = bishops & black_pieces;
    let black_rooks: BitBoard = rooks & black_pieces;
    let black_queens: BitBoard = queens & black_pieces;

    // get material for each color by multiplying the number of pieces of each type by the value of that piece
    let white_material: u16 = white_pawns.popcnt() as u16 * PIECE_VALUES[Piece::Pawn as usize]
        + white_knights.popcnt() as u16 * PIECE_VALUES[Piece::Knight as usize]
        + white_bishops.popcnt() as u16 * PIECE_VALUES[Piece::Bishop as usize]
        + white_rooks.popcnt() as u16 * PIECE_VALUES[Piece::Rook as usize]
        + white_queens.popcnt() as u16 * PIECE_VALUES[Piece::Queen as usize];

    let black_material: u16 = black_pawns.popcnt() as u16 * PIECE_VALUES[Piece::Pawn as usize]
        + black_knights.popcnt() as u16 * PIECE_VALUES[Piece::Knight as usize]
        + black_bishops.popcnt() as u16 * PIECE_VALUES[Piece::Bishop as usize]
        + black_rooks.popcnt() as u16 * PIECE_VALUES[Piece::Rook as usize]
        + black_queens.popcnt() as u16 * PIECE_VALUES[Piece::Queen as usize];

    // return the difference between the two
    (
        white_material as i16,
        black_material as i16,
        white_material as i16 - black_material as i16,
    )
}

pub enum GameState {
    EarlyGame,
    MidGame,
    EndGame,
}

// decide whether game is in opening, middlegame, or endgame
pub fn get_game_state(_board: &Board, white_material: i16, black_material: i16) -> GameState {
    if white_material + black_material > 20000 {
        return GameState::EarlyGame;
    } else if white_material + black_material > 12000 {
        return GameState::MidGame;
    } else {
        return GameState::EndGame;
    }
}

pub fn evaluate_position(board: &Board) -> i16 {
    if board.status() == BoardStatus::Checkmate {
        if board.side_to_move() == Color::White {
            return i16::MIN + 1; // Avoid overflow when negating
        } else {
            return i16::MAX;
        }
    }

    if board.status() == BoardStatus::Stalemate {
        return 0;
    }

    let mut score: i16 = 0;

    let (white_material, black_material, material_diff) = get_material(board);
    let game_state = get_game_state(board, white_material, black_material);

    // get material difference
    score += material_diff;

    // get piece table scores
    score += get_piece_table_scores(board, &game_state) as i16;

    score
}

pub fn evaluate_position_maximizing(board: &Board) -> i16 {
    let value = evaluate_position(board);
    let side = board.side_to_move().to_index() as i16;
    ((1 - side) * value) - (side * value)
}
