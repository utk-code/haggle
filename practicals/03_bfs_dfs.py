graph = {
    'A': ['B', 'C'],
    'B': ['A', 'D', 'E'],
    'C': ['A', 'F'],
    'D': ['B'],
    'E': ['B'],
    'F': ['C']
}


def dfs(node, visited):
    visited.add(node)
    print(node, end=" ")
    for n in graph[node]:
        if n not in visited:
            dfs(n, visited)


def bfs(queue, visited):
    if not queue:
        return
    node = queue.pop(0)
    print(node, end=" ")
    for n in graph[node]:
        if n not in visited:
            visited.add(n)
            queue.append(n)
    bfs(queue, visited)


print("DFS:")
dfs('A', set())
print("\nBFS:")
bfs(['A'], {'A'})
