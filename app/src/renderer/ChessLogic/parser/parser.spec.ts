import { initialGameState } from '../chessLogic';
import parseFen from './fen_parser';

describe('FEN parser', () => {
  // profile('fenparser');
  test('tests initial position', () => {
    expect(
      parseFen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')
    ).toEqual(initialGameState);
  });
  // TODO: Add more tests
});
