use chess::{BitBoard, Board, BoardStatus, ChessMove, Color, MoveGen, Piece, Square, ALL_SQUARES};

pub const PST_W_PAWN: [i32; 64] = [
    0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5,
    10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20,
    -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0,
];

pub const PST_B_PAWN: [i32; 64] = [
    0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, -20, -20, 10, 10, 5, 5, -5, -10, 0, 0, -10, -5, 5, 0, 0, 0,
    20, 20, 0, 0, 0, 5, 5, 10, 25, 25, 10, 5, 5, 10, 10, 20, 30, 30, 20, 10, 10, 50, 50, 50, 50,
    50, 50, 50, 50, 0, 0, 0, 0, 0, 0, 0, 0,
];

pub const PST_W_KNIGHT: [i32; 64] = [
    -50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10,
    0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10,
    5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50,
];

pub const PST_B_KNIGHT: [i32; 64] = [
    -50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 5, 5, 0, -20, -40, -30, 5, 10, 15, 15, 10,
    5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 10, 15, 15, 10,
    0, -30, -40, -20, 0, 0, 0, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50,
];

pub const PST_W_BISHOP: [i32; 64] = [
    -20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0,
    -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10,
    -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20,
];

pub const PST_B_BISHOP: [i32; 64] = [
    -20, -10, -10, -10, -10, -10, -10, -20, -10, 5, 0, 0, 0, 0, 5, -10, -10, 10, 10, 10, 10, 10,
    10, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 5, 10, 10, 5, 0,
    -10, -10, 0, 0, 0, 0, 0, 0, -10, -20, -10, -10, -10, -10, -10, -10, -20,
];

pub const PST_W_ROOK: [i32; 64] = [
    0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0,
    0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0,
    0, 5, 5, 0, 0, 0,
];

pub const PST_B_ROOK: [i32; 64] = [
    0, 5, 5, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0,
    0, 0, -5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5,
    -5, 0, 0, 0, 0,
];

pub const PST_W_QUEEN: [i32; 64] = [
    -20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10,
    -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0,
    0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20,
];

pub const PST_B_QUEEN: [i32; 64] = [
    0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0,
    -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, -20, -10, -10, -5, -5, -10, -10, -20, -10, 0,
    0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10,
];

pub const PST_W_KING_MID: [i32; 64] = [
    -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40,
    -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30,
    -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0,
    10, 30, 20,
];

pub const PST_B_KING_MID: [i32; 64] = [
    10, 30, 20, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20,
    30, 10, 0, 0, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30,
    -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30,
    -30, -40, -40,
];

pub const PST_W_KING_LATE: [i32; 64] = [
    -50, -40, -30, -20, -20, -30, -40, -50, -30, -20, -10, 0, 0, -10, -20, -30, -30, -10, 20, 30,
    30, 20, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30,
    -10, 20, 30, 30, 20, -10, -30, -30, -30, 0, 0, 0, 0, -30, -30, -50, -30, -30, -30, -30, -30,
    -30, -50,
];

pub const PST_B_KING_LATE: [i32; 64] = [
    -30, -50, -10, 20, 30, 30, 20, -10, -30, -30, -30, 0, 0, 0, 0, -30, -30, -50, -30, -30, -30,
    -30, -30, 30, 20, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 30, 40, 40, 30, -10,
    -30, -30, -50, -40, -30, -20, -20, -30, -40, -50, -30, -20, -10, 0, 0, -10, -20, -30, -30, -10,
    20, 30,
];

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

    // return the difference between the two
    white_material as i16 - black_material as i16
}

pub fn get_piece_table_scores(board: &Board) -> i32 {
    let mut score: i32 = 0;

    // for square in all squares
    for square in ALL_SQUARES {
        // get the piece on that square
        let piece = board.piece_on(square);

        if piece.is_none() {
            continue;
        }

        // get the color of the piece
        let color = board.color_on(square);

        if color.is_none() {
            continue;
        }

        let piece: Piece = piece.unwrap();
        let color: Color = color.unwrap();

        score += get_piece_table_val(piece, square, color);
    }

    score
}

fn get_piece_table_val(piece: Piece, square: Square, color: Color) -> i32 {
    let index: usize = match square {
        Square::A1 => 0,
        Square::B1 => 1,
        Square::C1 => 2,
        Square::D1 => 3,
        Square::E1 => 4,
        Square::F1 => 5,
        Square::G1 => 6,
        Square::H1 => 7,
        Square::A2 => 8,
        Square::B2 => 9,
        Square::C2 => 10,
        Square::D2 => 11,
        Square::E2 => 12,
        Square::F2 => 13,
        Square::G2 => 14,
        Square::H2 => 15,
        Square::A3 => 16,
        Square::B3 => 17,
        Square::C3 => 18,
        Square::D3 => 19,
        Square::E3 => 20,
        Square::F3 => 21,
        Square::G3 => 22,
        Square::H3 => 23,
        Square::A4 => 24,
        Square::B4 => 25,
        Square::C4 => 26,
        Square::D4 => 27,
        Square::E4 => 28,
        Square::F4 => 29,
        Square::G4 => 30,
        Square::H4 => 31,
        Square::A5 => 32,
        Square::B5 => 33,
        Square::C5 => 34,
        Square::D5 => 35,
        Square::E5 => 36,
        Square::F5 => 37,
        Square::G5 => 38,
        Square::H5 => 39,
        Square::A6 => 40,
        Square::B6 => 41,
        Square::C6 => 42,
        Square::D6 => 43,
        Square::E6 => 44,
        Square::F6 => 45,
        Square::G6 => 46,
        Square::H6 => 47,
        Square::A7 => 48,
        Square::B7 => 49,
        Square::C7 => 50,
        Square::D7 => 51,
        Square::E7 => 52,
        Square::F7 => 53,
        Square::G7 => 54,
        Square::H7 => 55,
        Square::A8 => 56,
        Square::B8 => 57,
        Square::C8 => 58,
        Square::D8 => 59,
        Square::E8 => 60,
        Square::F8 => 61,
        Square::G8 => 62,
        Square::H8 => 63,
        _ => 0,
    };

    if color == Color::White {
        if piece == Piece::King {
            return PST_W_KING_LATE[index];
        } else if piece == Piece::Queen {
            return PST_W_QUEEN[index];
        } else if piece == Piece::Rook {
            return PST_W_ROOK[index];
        } else if piece == Piece::Bishop {
            return PST_W_BISHOP[index];
        } else if piece == Piece::Knight {
            return PST_W_KNIGHT[index];
        } else if piece == Piece::Pawn {
            return PST_W_PAWN[index];
        }
    } else {
        if piece == Piece::King {
            return PST_B_KING_LATE[index];
        } else if piece == Piece::Queen {
            return PST_B_QUEEN[index];
        } else if piece == Piece::Rook {
            return PST_B_ROOK[index];
        } else if piece == Piece::Bishop {
            return PST_B_BISHOP[index];
        } else if piece == Piece::Knight {
            return PST_B_KNIGHT[index];
        } else if piece == Piece::Pawn {
            return PST_B_PAWN[index];
        }
    }

    0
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

    // get material difference
    score += get_material(board) * 2;

    // get piece table scores
    score += get_piece_table_scores(board) as i16;

    //println!("material diff: {}", get_material(board));
    //println!("piece table score: {}", get_piece_table_scores(board));

    score
}
