use crate::data::{get_piece_table_scores, DRAW, LOSE, PIECE_VALUES, WIN, PAWNS_KS_BIT_BOARD_WHITE_1, PAWNS_KS_BIT_BOARD_WHITE_2, PAWNS_KS_BIT_BOARD_BLACK_6};
use chess::{BitBoard, Board, BoardStatus, Color, MoveGen, Piece};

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

pub fn shift_bitboard(bitboard: &BitBoard, shift: i8) -> BitBoard {
    // keep in mind that bitboard is defined as pub struct BitBoard(pub u64);
    if shift > 0 {
        return BitBoard(bitboard.0 << shift);
    } else {
        return BitBoard(bitboard.0 >> -shift);
    }
}

pub fn pawn_structure_score(board: &Board) -> i16 {
    let mut score: i16 = 0;

    let white_pawns: BitBoard = board.pieces(Piece::Pawn) & board.color_combined(Color::White);
    let black_pawns: BitBoard = board.pieces(Piece::Pawn) & board.color_combined(Color::Black);

    // get isolated pawns
    let white_isolated_pawns: BitBoard =
        white_pawns & !shift_bitboard(&white_pawns, 1) & !shift_bitboard(&white_pawns, -1);
    let black_isolated_pawns: BitBoard =
        black_pawns & !shift_bitboard(&black_pawns, 1) & !shift_bitboard(&black_pawns, -1);

    // get doubled pawns
    let white_doubled_pawns: BitBoard = white_pawns & shift_bitboard(&white_pawns, 1);
    let black_doubled_pawns: BitBoard = black_pawns & shift_bitboard(&black_pawns, 1);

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

pub fn king_safety_score(board: &Board) -> i16 {
    let mut score: i16 = 0;

    let white_king: BitBoard = board.pieces(Piece::King) & board.color_combined(Color::White);
    let black_king: BitBoard = board.pieces(Piece::King) & board.color_combined(Color::Black);

    // get number of pawns in front of king
    let white_pawns: BitBoard = board.pieces(Piece::Pawn) & board.color_combined(Color::White);
    let black_pawns: BitBoard = board.pieces(Piece::Pawn) & board.color_combined(Color::Black);

    let white_pawns_in_front: BitBoard = white_pawns & shift_bitboard(&white_king, 8);
    let black_pawns_in_front: BitBoard = black_pawns & shift_bitboard(&black_king, -8);

    score += white_pawns_in_front.popcnt() as i16 * -10;
    score += black_pawns_in_front.popcnt() as i16 * -10;

    // get number of pawns on adjacent files
    let white_pawns_adjacent: BitBoard =
        white_pawns & shift_bitboard(&white_king, 7) | white_pawns & shift_bitboard(&white_king, 9);

    let black_pawns_adjacent: BitBoard = black_pawns & shift_bitboard(&black_king, -7)
        | black_pawns & shift_bitboard(&black_king, -9);

    score += white_pawns_adjacent.popcnt() as i16 * -5;
    score += black_pawns_adjacent.popcnt() as i16 * -5;

    score
}

pub fn pawn_shield(board: &Board) -> i16 {
    let mut score: i16 = 0;
    let white_pawns: BitBoard = board.pieces(Piece::Pawn) & board.color_combined(Color::White);
    let black_pawns: BitBoard = board.pieces(Piece::Pawn) & board.color_combined(Color::Black);

    let white_shield: BitBoard = BitBoard::new(PAWNS_KS_BIT_BOARD_WHITE_1);
    let black_shield: BitBoard = BitBoard::new(PAWNS_KS_BIT_BOARD_BLACK_6);

    score += (white_pawns & white_shield).popcnt() as i16 * 10;
    score
}

pub fn mobility_score(_board: &Board) -> i16 {
    let mut score: i16 = 0;

    let board: Board = Board::default();

    let movegen = MoveGen::new_legal(&board);

    let color_to_move: Color = board.side_to_move();

    if color_to_move == Color::White {
        score += movegen.len() as i16;
    } else {
        score -= movegen.len() as i16;
    }

    score
}

pub enum GameState {
    EarlyGame,
    MidGame,
    EndGame,
}

pub fn evaluate_position(board: &Board) -> i16 {
    if board.status() == BoardStatus::Checkmate {
        if board.side_to_move() == Color::White {
            return LOSE;
        } else {
            return WIN;
        }
    }

    if board.status() == BoardStatus::Stalemate {
        return DRAW;
    }

    let mut score: i16 = DRAW;

    let (white_material, black_material, material_diff) = get_material(board);
    let game_state = get_game_state(board, white_material, black_material);
    let pawn_structure_score = pawn_structure_score(board);
    let king_safety_score = king_safety_score(board);
    let mobility_score = mobility_score(board);

    // get material difference
    score += material_diff;

    // get piece table scores
    let mg_pst_score = get_piece_table_scores(board, &GameState::MidGame);
    let eg_pst_score = get_piece_table_scores(board, &GameState::EndGame);
    let max_material = 7980;
    let total_material = i32::min((white_material + black_material) as i32, max_material);
    score += (((total_material * mg_pst_score) + (max_material - total_material) * eg_pst_score)
        / max_material) as i16;

    // get pawn structure score
    score += pawn_structure_score;

    // get king safety score
    score += king_safety_score;

    // get mobility score
    score += mobility_score;

    score
}

pub fn evaluate_position_maximizing(board: &Board) -> i16 {
    let value = evaluate_position(board);
    let side = board.side_to_move().to_index() as i16;
    ((1 - side) * value) - (side * value)
}
