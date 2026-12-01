board = [" "] * 9
wins = [
    (0, 1, 2), (3, 4, 5), (6, 7, 8),
    (0, 3, 6), (1, 4, 7), (2, 5, 8),
    (0, 4, 8), (2, 4, 6)
]


def win(p):
    return any(board[a] == board[b] == board[c] == p for a, b, c in wins)


def minimax(turn):
    if win("O"):
        return 1
    if win("X"):
        return -1
    if " " not in board:
        return 0
    scores = []
    for i in range(9):
        if board[i] == " ":
            board[i] = turn
            scores.append(minimax("X" if turn == "O" else "O"))
            board[i] = " "
    return max(scores) if turn == "O" else min(scores)


def best_move():
    best = -2
    for i in range(9):
        if board[i] == " ":
            board[i] = "O"
            score = minimax("X")
            board[i] = " "
            if score > best:
                best, move = score, i
    return move


while True:
    for i in range(0, 9, 3):
        print(board[i:i + 3])
    if win("X") or win("O") or " " not in board:
        break
    pos = int(input("Enter position (0-8): "))
    if not 0 <= pos < 9 or board[pos] != " ":
        continue
    board[pos] = "X"
    if not win("X") and " " in board:
        move = best_move()
        board[move] = "O"
        print("AI best move:", move)
print("AI wins" if win("O") else "You win" if win("X") else "Draw")
