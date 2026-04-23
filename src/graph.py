class Graph:
    """
    A graph, implemented using an array of lists (bags).
    """
    def __init__(self, V):
        if V < 0:
            raise ValueError("Number of vertices must be non-negative")
        self.V = V
        self.E = 0
        self.adj = [[] for _ in range(V)]

    def add_edge(self, v, w):
        self._validate_vertex(v)
        self._validate_vertex(w)
        self.adj[v].append(w)
        self.adj[w].append(v)
        self.E += 1

    def _validate_vertex(self, v):
        if v < 0 or v >= self.V:
            raise IndexError(f"Vertex {v} is not between 0 and {self.V-1}")

    def degree(self, v):
        self._validate_vertex(v)
        return len(self.adj[v])

    def __str__(self):
        s = f"{self.V} vertices, {self.E} edges\n"
        for v in range(self.V):
            s += f"{v}: {' '.join(map(str, sorted(self.adj[v])))}"
            if v < self.V - 1:
                s += "\n"
        return s
