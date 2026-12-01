import heapq
import math

grid = [
    [0, 0, 0, 0],
    [0, 1, 1, 0],
    [0, 0, 0, 0],
    [0, 1, 0, 0]
]
start, goal = (0, 0), (3, 3)


def manhattan(a, b):
    return abs(a[0] - b[0]) + abs(a[1] - b[1])


def euclidean(a, b):
    return math.dist(a, b)


def astar(h):
    queue = [(h(start, goal), 0, start, [start])]
    visited = set()
    while queue:
        f, g, node, path = heapq.heappop(queue)
        if node in visited:
            continue
        visited.add(node)
        if node == goal:
            return path, g, len(visited)
        x, y = node
        for dx, dy in [(0, 1), (1, 0), (0, -1), (-1, 0)]:
            a, b = x + dx, y + dy
            if 0 <= a < 4 and 0 <= b < 4 and grid[a][b] == 0:
                n = (a, b)
                if n not in visited:
                    heapq.heappush(
                        queue, (g + 1 + h(n, goal), g + 1, n, path + [n])
                    )
    return [], -1, len(visited)


print("Manhattan:", astar(manhattan))
print("Euclidean:", astar(euclidean))
