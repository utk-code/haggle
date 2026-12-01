values = [3, 5, 6, 9, 1, 2, 0, -1]


def alpha_beta(depth, i, maximum, alpha, beta):
    if depth == 3:
        return values[i]
    if maximum:
        best = float("-inf")
        for j in range(2):
            val = alpha_beta(depth + 1, i * 2 + j, False, alpha, beta)
            best = max(best, val)
            alpha = max(alpha, best)
            if beta <= alpha:
                break
        return best
    else:
        best = float("inf")
        for j in range(2):
            val = alpha_beta(depth + 1, i * 2 + j, True, alpha, beta)
            best = min(best, val)
            beta = min(beta, best)
            if beta <= alpha:
                break
        return best


print("Optimal value:", alpha_beta(0, 0, True, float("-inf"), float("inf")))
