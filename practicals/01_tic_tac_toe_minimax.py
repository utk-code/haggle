# Assignment 1: Tic-Tac-Toe using Minimax

# Create empty board
board = [' '] * 9

# Display board
def display():
    for i in range(0, 9, 3):
        print(board[i], '|', board[i+1], '|', board[i+2])
        if i < 6:
            print("---------")

# Check winner
def winner(b):
    wins = [
        [0,1,2], [3,4,5], [6,7,8],
        [0,3,6], [1,4,7], [2,5,8],
        [0,4,8], [2,4,6]
    ]

    for a, b1, c in wins:
        if b[a] == b[b1] == b[c] != ' ':
            return b[a]
    return None

# Minimax algorithm
def minimax(is_max):
    w = winner(board)

    if w == 'O':
        return 1
    if w == 'X':
        return -1
    if ' ' not in board:
        return 0

    if is_max:
        best = -100
        for i in range(9):
            if board[i] == ' ':
                board[i] = 'O'
                best = max(best, minimax(False))
                board[i] = ' '
        return best

    else:
        best = 100
        for i in range(9):
            if board[i] == ' ':
                board[i] = 'X'
                best = min(best, minimax(True))
                board[i] = ' '
        return best

# Find best move for computer
def best_move():
    best = -100
    move = -1

    for i in range(9):
        if board[i] == ' ':
            board[i] = 'O'
            score = minimax(False)
            board[i] = ' '

            if score > best:
                best = score
                move = i

    return move

# Play game
while True:
    display()

    # Human move
    pos = int(input("Enter position (1-9): ")) - 1

    if pos < 0 or pos > 8 or board[pos] != ' ':
        print("Invalid position! Try again.")
        continue

    board[pos] = 'X'

    if winner(board) == 'X':
        display()
        print("You win!")
        break

    if ' ' not in board:
        display()
        print("Match Draw!")
        break

    # Computer move
    move = best_move()
    board[move] = 'O'
    print("Computer chooses position:", move + 1)

    if winner(board) == 'O':
        display()
        print("Computer wins!")
        break

    if ' ' not in board:
        display()
        print("Match Draw!")
        break
