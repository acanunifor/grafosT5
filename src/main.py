import sys
import os
from graph import Graph
from dsatur import dsatur

ST_NAME = {
    0: "AC", 1: "AL", 2: "AM", 3: "AP", 4: "BA", 5: "CE", 6: "DF",
    7: "ES", 8: "GO", 9: "MA", 10: "MG", 11: "MS", 12: "MT", 13: "PA",
    14: "PB", 15: "PE", 16: "PI", 17: "PR", 18: "RJ", 19: "RN", 20: "RO",
    21: "RR", 22: "RS", 23: "SC", 24: "SE", 25: "SP", 26: "TO"
}

def main():
    if len(sys.argv) < 2:
        print("Uso: python main.py <caminho_do_arquivo>")
        sys.exit(1)

    file_path = sys.argv[1]
    
    # Abrir interface visual automaticamente
    os.system("start web/index.html")
    
    try:
        with open(file_path, 'r') as f:
            v_count = int(f.readline().strip())
            e_count = int(f.readline().strip())
            graph = Graph(v_count)
            for _ in range(e_count):
                line = f.readline().split()
                if line:
                    v, w = map(int, line)
                    graph.add_edge(v, w)
    except FileNotFoundError:
        print(f"Erro: Arquivo '{file_path}' não encontrado.")
        sys.exit(1)
    except Exception as e:
        print(f"Erro ao ler o arquivo: {e}")
        sys.exit(1)

    # 3. Exibir a lista de adjacência do grafo
    print("--- Lista de Adjacência ---")
    # For a better view, let's print with state names
    for v in range(graph.V):
        neighbors = [ST_NAME[w] for w in sorted(graph.adj[v])]
        print(f"{ST_NAME[v]} ({v}): {' '.join(neighbors)}")
    print()

    # 4. Executar o algoritmo DSatur
    colors, order = dsatur(graph)

    # 5. Informar a ordem em que os estados foram coloridos
    print("--- Ordem de Coloração ---")
    print(" -> ".join([ST_NAME[v] for v in order]))
    print()

    # 6. Informar a cor atribuída a cada estado
    print("--- Cores Atribuídas ---")
    for v in range(graph.V):
        print(f"{ST_NAME[v]}: Cor {colors[v]}")
    print()

    # 7. Informar o total de cores utilizadas
    total_colors = max(colors)
    print(f"Total de cores utilizadas: {total_colors}")
    print()

    # 8. Verificar e informar se a coloração produzida é válida
    is_valid = True
    for v in range(graph.V):
        for w in graph.adj[v]:
            if colors[v] == colors[w]:
                is_valid = False
                print(f"Conflito detectado entre {ST_NAME[v]} e {ST_NAME[w]} (ambos cor {colors[v]})")
                break
        if not is_valid:
            break

    if is_valid:
        print("A coloração é VÁLIDA.")
    else:
        print("A coloração é INVÁLIDA.")

if __name__ == "__main__":
    main()
