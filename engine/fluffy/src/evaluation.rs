use chess::{BitBoard, Board, ChessMove, Color, MoveGen, Piece, Square, ALL_SQUARES};

pub const PST_W_PAWN: [i32; 64] = [
    0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5,
    10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20,
    -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0,
];

pub const PST_W_KNIGHT: [i32; 64] = [
    -50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10,
    0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10,
    5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50,
];

pub const PST_W_BISHOP: [i32; 64] = [
    -20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0,
    -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10,
    -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20,
];

pub const PST_W_ROOK: [i32; 64] = [
    0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0,
    0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0,
    0, 5, 5, 0, 0, 0,
];

pub const PST_W_QUEEN: [i32; 64] = [
    -20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10,
    -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0,
    0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20,
];

pub const PST_W_KING_MID: [i32; 64] = [
    -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40,
    -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30,
    -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0,
    10, 30, 20,
];

pub const PST_W_KING_LATE: [i32; 64] = [
    -50, -40, -30, -20, -20, -30, -40, -50, -30, -20, -10, 0, 0, -10, -20, -30, -30, -10, 20, 30,
    30, 20, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30,
    -10, 20, 30, 30, 20, -10, -30, -30, -30, 0, 0, 0, 0, -30, -30, -50, -30, -30, -30, -30, -30,
    -30, -50,
];

// invert everything for black

pub const PIECE_VALUES: [u16; 6] = [100, 310, 320, 475, 980, 20000];

pub fn get_material(board: &Board) -> i16 {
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

    println!("white material: {}", white_material);
    println!("black material: {}", black_material);

    // return the difference between the two
    white_material as i16 - black_material as i16
}

pub fn evaluate_position(board: &Board) -> i16 {
    let mut score: i16 = 0;

    // get material difference
    score += get_material(board);

    score
}