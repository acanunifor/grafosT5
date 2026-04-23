def dsatur(graph):
    """
    Applies the DSatur algorithm to color the graph.
    Returns:
        colors: list where colors[v] is the color assigned to vertex v (1-indexed).
        order: list of vertices in the order they were colored.
    """
    V = graph.V
    colors = [0] * V
    order = []

    # Initialize saturation degree and static degree
    saturation_degree = [0] * V
    static_degree = [graph.degree(v) for v in range(V)]
    
    # Set of uncolored vertices
    uncolored = set(range(V))

    # 1. Color the vertex of largest degree
    first_v = max(range(V), key=lambda v: (static_degree[v], v))
    
    # The actual algorithm loop
    while uncolored:
        if not order:
            # First vertex
            v_to_color = first_v
        else:
            # Choose vertex v with max saturation degree
            # Tie-break with max static degree
            v_to_color = max(uncolored, key=lambda v: (saturation_degree[v], static_degree[v], -v))

        # Assign the smallest available color
        neighbor_colors = {colors[w] for w in graph.adj[v_to_color] if colors[w] != 0}
        color = 1
        while color in neighbor_colors:
            color += 1
        
        colors[v_to_color] = color
        order.append(v_to_color)
        uncolored.remove(v_to_color)

        # Update saturation degrees of neighbors
        for w in graph.adj[v_to_color]:
            if colors[w] == 0:
                # Saturation degree is the number of distinct colors in neighbors
                # Recalculate or update
                w_neighbors_colors = {colors[u] for u in graph.adj[w] if colors[u] != 0}
                saturation_degree[w] = len(w_neighbors_colors)

    return colors, order
