from collections import Counter
from itertools import cycle
from multiprocessing.pool import ThreadPool
import matplotlib.pyplot as plt

import pandas as pd
from chess import Board, Move
from chess.engine import SimpleEngine, Limit


ENGINE_COMMAND = ["./benchmark/fluffy.exe"]
TIME_PER_MOVE_IN_SECONDS = 2
NUMBER_OF_THREADS = 50
BENCHMARK_FILE = "./benchmark/student_benchmark_1000_2000_3000_each_100.csv"

def run_puzzle(puzzle):
    board = Board(puzzle["FEN"])
    moves = puzzle["Moves"].split(" ")
    played_moves = []
    for (player, solution_move) in zip(cycle(["PUZZLE", "ENGINE"]), moves):
        if player == "ENGINE":
            engine = SimpleEngine.popen_uci(ENGINE_COMMAND, timeout=200)
            result = engine.play(board, Limit(time=TIME_PER_MOVE_IN_SECONDS))
            engine.quit()
            engine_move = result.move
            engine_move_str = engine_move.uci()
            played_moves.append(engine_move_str)
            if engine_move_str != solution_move:
                puzzle["PlayedMoves"] = " ".join(played_moves)
                puzzle["Failed"] = True
                return 0
            board.push(engine_move)
        else:
            puzzle_move = Move.from_uci(solution_move)
            board.push(puzzle_move)
            played_moves.append(solution_move)
    puzzle["PlayedMoves"] = " ".join(played_moves)
    puzzle["Failed"] = False
    return 1


puzzle_scores = {}
failed_categories = {}
failed_puzzles = {}

def run_test(time_per_move):
    global TIME_PER_MOVE_IN_SECONDS
    TIME_PER_MOVE_IN_SECONDS = time_per_move

    puzzle_df = pd.read_csv(BENCHMARK_FILE)
    puzzle_df["Failed"] = False
    puzzle_df["PlayedMoves"] = ""
    score = 0
    puzzles = [puzzle for (_, puzzle) in list(puzzle_df.iterrows())]
    with ThreadPool(NUMBER_OF_THREADS) as pool:
        results = pool.map(run_puzzle, puzzles)
        score = sum(results)
    # print(f"SCORE: {score}/{len(puzzle_df)}\n")

    global puzzle_scores
    puzzle_scores[time_per_move] = score

    failed_puzzles_local = [puzzle for puzzle in puzzles if puzzle["Failed"]]
    failed_categories_str = " ".join([puzzle["Themes"] for puzzle in failed_puzzles_local]).strip()
    if len(failed_puzzles_local) > 0:
        counted_failed_categories = Counter(failed_categories_str.split(" "))
        # print("Failed Categories:")
        # print(counted_failed_categories)
        global failed_categories
        failed_categories[time_per_move] = counted_failed_categories

    # print("Failed Puzzles:")
    # print(failed_puzzles)
    global failed_puzzles
    failed_puzzles[time_per_move] = failed_puzzles_local


def main():
    time_per_moves = [i/5 for i in range(1, 3)]

    for time_per_move in time_per_moves:
        run_test(time_per_move)
        print(f"Finished test for time per move: {time_per_move} seconds")

    print("Tests finished")

    # plt.plot(time_per_moves, list(puzzle_scores.values()))
    barWidth = 0.8
    # plt.bar(time_per_moves, list(puzzle_scores.values()), width=barWidth, color=['red', 'green', 'blue', 'cyan', 'yellow'])
    # show values on top of bars
    for i, v in enumerate(list(puzzle_scores.values())):
        plt.bar(i+1, v, width=barWidth)
        plt.text(i+1, v+1, str(v) + "/" + str(300), fontweight='bold', ha='center')

    plt.xticks(range(1, 6))
    plt.yticks(range(0, 320, 20))
    plt.xlabel("Time per move (seconds)")
    plt.xticks(time_per_moves)
    plt.ylabel("Correct puzzles out of 300")
    plt.title("Correct puzzles per time per move")
    plt.show()


    all_categories = set()
    for time_per_move in time_per_moves:
        all_categories.update(failed_categories[time_per_move].keys())

    # create a dictionary for each time per move with the counts for each category
    all_categories_dict = {}
    for time_per_move in time_per_moves:
        all_categories_dict[time_per_move] = {}
        for category in all_categories:
            all_categories_dict[time_per_move][category] = failed_categories[time_per_move][category]

    # create a dataframe from the dictionary
    all_categories_df = pd.DataFrame(all_categories_dict)

    # create a grouped bar chart from the dataframe
    all_categories_df.plot.bar(rot=0)
    plt.xlabel("Category")
    # write category name vertically
    plt.xticks(rotation=90)
    plt.ylabel("Number of failed puzzles")
    plt.title("Number of failed puzzles per category")
    plt.show()


if __name__ == '__main__':
    main()
