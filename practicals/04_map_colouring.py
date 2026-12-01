graph = {
    'A': ['B', 'C'],
    'B': ['A', 'C', 'D'],
    'C': ['A', 'B', 'D'],
    'D': ['B', 'C']
}
colors = ['Red', 'Green', 'Blue']
result = {}


def available(node):
    return [c for c in colors
            if all(result.get(n) != c for n in graph[node])]


def solve():
    if len(result) == len(graph):
        return True
    nodes = [n for n in graph if n not in result]
    node = min(nodes, key=lambda n: len(available(n)))
    for color in available(node):
        result[node] = color
        if solve():
            return True
        del result[node]
    return False


if solve():
    print(result)
else:
    print("No solution")
