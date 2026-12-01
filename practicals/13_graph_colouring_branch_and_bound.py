graph = {
    0: [1, 2],
    1: [0, 2, 3],
    2: [0, 1, 3],
    3: [1, 2]
}
n = len(graph)
colors = [-1] * n
best = n + 1
solution = []


def solve(node, used):
    global best, solution
    if used >= best:
        return
    if node == n:
        best = used
        solution = colors.copy()
        return
    for c in range(used + 1):
        if all(colors[i] != c for i in graph[node]):
            colors[node] = c
            solve(node + 1, max(used, c + 1))
            colors[node] = -1


solve(0, 0)
print("Minimum colors:", best)
print("Color assignment:", solution)
