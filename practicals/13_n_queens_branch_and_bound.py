# N-Queens using Backtracking and Branch and Bound

N = 4

board = [-1] * N
cols = [False] * N
diag1 = [False] * (2 * N - 1)  # row + col
diag2 = [False] * (2 * N - 1)  # row - col + N - 1


# Solve N-Queens using Backtracking with Branch and Bound pruning
def solve(row):
    if row == N:
        return True

    for col in range(N):
        # Bound check: prune branches where column or diagonals are already attacked
        if not cols[col] and not diag1[row + col] and not diag2[row - col + N - 1]:
            board[row] = col
            cols[col] = diag1[row + col] = diag2[row - col + N - 1] = True

            if solve(row + 1):
                return True

            # Backtrack
            board[row] = -1
            cols[col] = diag1[row + col] = diag2[row - col + N - 1] = False

    return False


# Display solution
if solve(0):
    print("Solution:")
    for i in range(N):
        for j in range(N):
            if board[i] == j:
                print("Q", end=" ")
            else:
                print(".", end=" ")
        print()
else:
    print("No solution exists")
