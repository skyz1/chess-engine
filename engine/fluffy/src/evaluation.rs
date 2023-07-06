use crate::data::{DRAW, EG_B_BISHOP_TABLE, EG_B_KING_TABLE, EG_B_KNIGHT_TABLE, EG_B_PAWN_TABLE, EG_B_QUEEN_TABLE, EG_B_ROOK_TABLE, EG_W_BISHOP_TABLE, EG_W_KING_TABLE, EG_W_KNIGHT_TABLE, EG_W_PAWN_TABLE, EG_W_QUEEN_TABLE, EG_W_ROOK_TABLE, MG_B_BISHOP_TABLE, MG_B_KING_TABLE, MG_B_KNIGHT_TABLE, MG_B_PAWN_TABLE, MG_B_QUEEN_TABLE, MG_B_ROOK_TABLE, MG_W_BISHOP_TABLE, MG_W_KING_TABLE, MG_W_KNIGHT_TABLE, MG_W_PAWN_TABLE, MG_W_QUEEN_TABLE, MG_W_ROOK_TABLE, PIECE_VALUES};
use chess::{BitBoard, Board, Color, MoveGen, Piece, Square};

fn get_material(board: &Board) -> (i16, i16, i16) {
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

fn shift_bitboard(bitboard: &BitBoard, shift: i8) -> BitBoard {
    // keep in mind that bitboard is defined as pub struct BitBoard(pub u64);
    if shift > 0 {
        BitBoard(bitboard.0 << shift)
    } else {
        BitBoard(bitboard.0 >> -shift)
    }
}

fn pawn_structure_score(board: &Board) -> i16 {
    let mut score: i16 = 0;

    let white_pawns: BitBoard = board.pieces(Piece::Pawn) & board.color_combined(Color::White);
    let black_pawns: BitBoard = board.pieces(Piece::Pawn) & board.color_combined(Color::Black);

    // get isolated pawns
    let white_isolated_pawns: BitBoard =
        white_pawns & !shift_bitboard(&white_pawns, 1) & !shift_bitboard(&white_pawns, -1);
    let black_isolated_pawns: BitBoard =
        black_pawns & !shift_bitboard(&black_pawns, 1) & !shift_bitboard(&black_pawns, -1);

    // get doubled pawns
    let white_doubled_pawns: BitBoard = white_pawns & shift_bitboard(&white_pawns, 8);
    let black_doubled_pawns: BitBoard = black_pawns & shift_bitboard(&black_pawns, -8);

    // get passed pawns
    let white_passed_pawns: BitBoard =
        white_pawns & !shift_bitboard(&black_pawns, 1) & !shift_bitboard(&black_pawns, -1);
    let black_passed_pawns: BitBoard =
        black_pawns & !shift_bitboard(&white_pawns, 1) & !shift_bitboard(&white_pawns, -1);

    score += white_isolated_pawns.popcnt() as i16 * -20;
    score += black_isolated_pawns.popcnt() as i16 * -20;

    score += white_doubled_pawns.popcnt() as i16 * -10;
    score += black_doubled_pawns.popcnt() as i16 * -10;

    score += white_passed_pawns.popcnt() as i16 * 20;
    score += black_passed_pawns.popcnt() as i16 * 20;

    score
}

fn king_safety_score(board: &Board) -> i16 {
    // king in center is bad
    // king in corner is better
    // king in corner with pawns in front is best

    let mut score: i16 = 0;
    score += pawn_shield_score(board);
    score += castle_score(board);

    score
}

fn pawn_shield_score(board: &Board) -> i16 {
    let mut score: i16 = 0;

    let white_king: BitBoard = board.pieces(Piece::King) & board.color_combined(Color::White);
    let black_king: BitBoard = board.pieces(Piece::King) & board.color_combined(Color::Black);

    // get number of pawns in front of king
    let white_pawns: BitBoard = board.pieces(Piece::Pawn) & board.color_combined(Color::White);
    let black_pawns: BitBoard = board.pieces(Piece::Pawn) & board.color_combined(Color::Black);

    let white_pawns_in_front: BitBoard = white_pawns & shift_bitboard(&white_king, 8);
    let black_pawns_in_front: BitBoard = black_pawns & shift_bitboard(&black_king, -8);

    score += white_pawns_in_front.popcnt() as i16 * 10;
    score += black_pawns_in_front.popcnt() as i16 * 10;

    // get number of pawns on adjacent files
    let white_pawns_adjacent: BitBoard =
        white_pawns & shift_bitboard(&white_king, 7)
            | white_pawns & shift_bitboard(&white_king, 9);

    let black_pawns_adjacent: BitBoard =
        black_pawns & shift_bitboard(&black_king, -7)
            | black_pawns & shift_bitboard(&black_king, -9);

    score += white_pawns_adjacent.popcnt() as i16 * 5;
    score += black_pawns_adjacent.popcnt() as i16 * 5;

    score
}

fn mobility_score(board: &Board) -> i16 {
    let mut score: i16 = 0;

    let movegen = MoveGen::new_legal(&board);

    score += movegen.len() as i16;

    score
}

fn castle_score(board: &Board) -> i16 {
    let mut score: i16 = 0;

    let white_king: BitBoard = board.pieces(Piece::King) & board.color_combined(Color::White);
    let black_king: BitBoard = board.pieces(Piece::King) & board.color_combined(Color::Black);

    // check if position is castled or not --> king needs to be either on g1/g8 or c1/c8
    if (white_king & BitBoard::from_square(Square::G1)
        | white_king & BitBoard::from_square(Square::C1)).popcnt() == 1
    {
        score += 10;
    }

    if (black_king & BitBoard::from_square(Square::G8)
        | black_king & BitBoard::from_square(Square::C8)).popcnt() == 1
    {
        score += 10;
    }

    score
}

fn piece_table_scores(squares: BitBoard, piecetable: &[i32; 64]) -> i32 {
    squares
        .into_iter()
        .map(|square| piecetable[square.to_index()])
        .sum()
}

fn get_piece_table_scores_mg(board: &Board) -> i32 {
    let white_pieces = board.color_combined(Color::White);
    let black_pieces = board.color_combined(Color::Black);

    piece_table_scores(white_pieces & board.pieces(Piece::King), &MG_W_KING_TABLE)
        + piece_table_scores(white_pieces & board.pieces(Piece::Queen), &MG_W_QUEEN_TABLE)
        + piece_table_scores(white_pieces & board.pieces(Piece::Rook), &MG_W_ROOK_TABLE)
        + piece_table_scores(
            white_pieces & board.pieces(Piece::Bishop),
            &MG_W_BISHOP_TABLE,
        )
        + piece_table_scores(
            white_pieces & board.pieces(Piece::Knight),
            &MG_W_KNIGHT_TABLE,
        )
        + piece_table_scores(white_pieces & board.pieces(Piece::Pawn), &MG_W_PAWN_TABLE)
        - piece_table_scores(black_pieces & board.pieces(Piece::King), &MG_B_KING_TABLE)
        - piece_table_scores(black_pieces & board.pieces(Piece::Queen), &MG_B_QUEEN_TABLE)
        - piece_table_scores(black_pieces & board.pieces(Piece::Rook), &MG_B_ROOK_TABLE)
        - piece_table_scores(
            black_pieces & board.pieces(Piece::Bishop),
            &MG_B_BISHOP_TABLE,
        )
        - piece_table_scores(
            black_pieces & board.pieces(Piece::Knight),
            &MG_B_KNIGHT_TABLE,
        )
        - piece_table_scores(black_pieces & board.pieces(Piece::Pawn), &MG_B_PAWN_TABLE)
}

fn get_piece_table_scores_eg(board: &Board) -> i32 {
    let white_pieces = board.color_combined(Color::White);
    let black_pieces = board.color_combined(Color::Black);

    piece_table_scores(white_pieces & board.pieces(Piece::King), &EG_W_KING_TABLE)
        + piece_table_scores(white_pieces & board.pieces(Piece::Queen), &EG_W_QUEEN_TABLE)
        + piece_table_scores(white_pieces & board.pieces(Piece::Rook), &EG_W_ROOK_TABLE)
        + piece_table_scores(
            white_pieces & board.pieces(Piece::Bishop),
            &EG_W_BISHOP_TABLE,
        )
        + piece_table_scores(
            white_pieces & board.pieces(Piece::Knight),
            &EG_W_KNIGHT_TABLE,
        )
        + piece_table_scores(white_pieces & board.pieces(Piece::Pawn), &EG_W_PAWN_TABLE)
        - piece_table_scores(black_pieces & board.pieces(Piece::King), &EG_B_KING_TABLE)
        - piece_table_scores(black_pieces & board.pieces(Piece::Queen), &EG_B_QUEEN_TABLE)
        - piece_table_scores(black_pieces & board.pieces(Piece::Rook), &EG_B_ROOK_TABLE)
        - piece_table_scores(
            black_pieces & board.pieces(Piece::Bishop),
            &EG_B_BISHOP_TABLE,
        )
        - piece_table_scores(
            black_pieces & board.pieces(Piece::Knight),
            &EG_B_KNIGHT_TABLE,
        )
        - piece_table_scores(black_pieces & board.pieces(Piece::Pawn), &EG_B_PAWN_TABLE)
}

pub fn evaluate_position(board: &Board) -> i16 {
    let mut score: i16 = DRAW;

    let (white_material, black_material, material_diff) = get_material(board);

    // get material difference
    score += material_diff;

    // get piece table scores
    let mg_pst_score = get_piece_table_scores_mg(board);
    let eg_pst_score = get_piece_table_scores_eg(board);
    let max_material = 7980;
    let total_material = i32::min((white_material + black_material) as i32, max_material);
    score += (((total_material * mg_pst_score) + (max_material - total_material) * eg_pst_score)
        / max_material) as i16;

    let pawn_endgame_factor = non_pawns(board) as usize + 1;
    if pawn_endgame_factor <= 3 {
        for square in board.pieces(Piece::Pawn).into_iter() {
            // get the piece on that square
            let piece = board.piece_on(square);

            if piece == Some(Piece::Pawn) {
                let color = board.color_on(square).unwrap();
                let additional_score = if is_past_square(board, square, color) {
                    let dist = square
                        .get_rank()
                        .to_index()
                        .abs_diff(color.to_their_backrank().to_index());
                    if is_free_past_square(board, square, color) {
                        (7 - dist) * 25 / pawn_endgame_factor
                    } else {
                        (7 - dist) * 80 / pawn_endgame_factor
                    }
                } else {
                    0
                } as i16;
                match color {
                    Color::White => score += additional_score,
                    Color::Black => score -= additional_score,
                }
            }
        }
    }

    // get pawn structure score
    score += pawn_structure_score(board);

    // get king safety score
    score += king_safety_score(board);

    // get mobility score
    // score += mobility_score(board);

    score
}

pub fn evaluate_position_maximizing(board: &Board) -> i16 {
    let value = evaluate_position(board);
    let side = board.side_to_move().to_index() as i16;
    ((1 - side) * value) - (side * value)
}

pub fn non_pawns(board: &Board) -> u32 {
    (!(board.pieces(Piece::Pawn) | board.pieces(Piece::King)) & board.combined()).popcnt()
}

pub fn is_past_square(board: &Board, square: Square, color: Color) -> bool {
    // TODO: Use Bitboards
    let mut square = square.forward(color);
    while let Some(current_square) = square {
        if board.piece_on(current_square).is_some() {
            return false;
        }
        square = current_square.forward(color);
    }
    true
}

pub fn is_free_past_square(board: &Board, square: Square, color: Color) -> bool {
    let their_backrank = color.to_their_backrank().to_index();
    let distance_to_backrank = their_backrank.abs_diff(square.get_rank().to_index());
    let king_pos = board.king_square(!color);
    let king_distance = usize::max(
        their_backrank.abs_diff(king_pos.get_rank().to_index()),
        square
            .get_file()
            .to_index()
            .abs_diff(king_pos.get_file().to_index()),
    );
    king_distance > distance_to_backrank
}

pub fn dist_to_pawn(board: &Board, square: Square, color: Color) -> usize {
    (board.pieces(Piece::Pawn) & board.color_combined(color))
        .into_iter()
        .map(|pawn_square| {
            pawn_square
                .get_rank()
                .to_index()
                .abs_diff(square.get_rank().to_index())
                .max(
                    pawn_square
                        .get_file()
                        .to_index()
                        .abs_diff(square.get_file().to_index()),
                )
        })
        .min()
        .unwrap_or(8)
}
