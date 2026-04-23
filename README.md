# Trabalho Prático 5 - Coloração de Grafos (DSatur)

Este projeto implementa o algoritmo **DSatur** (Degree Saturation) para colorir o mapa político do Brasil, modelado como um grafo não direcionado onde cada estado é um vértice e cada fronteira terrestre é uma aresta.

## Objetivo
Colorir o mapa do Brasil com o menor número de cores possível (ou um número baixo), garantindo que estados vizinhos não compartilhem a mesma cor.

## Requisitos cumpridos
- Modelagem do mapa do Brasil como grafo não direcionado.
- Construção manual da lista de arestas (51 fronteiras terrestres).
- Implementação da classe `Graph` em Python (compatível com `algs4`).
- Implementação do algoritmo `DSatur`.
- Validação da coloração produzida.

## Estrutura do Projeto
```text
T5/
├── README.md
├── TECHNICAL_GUIDE.md
├── T5.md
├── dados/
│   └── brasil.txt
├── src/
│   ├── main.py
│   ├── graph.py
│   └── dsatur.py
└── web/
    ├── index.html
    ├── style.css
    └── script.js
```

## Como Executar
Certifique-se de ter o Python instalado. Rode o comando abaixo a partir da raiz do projeto:

```bash
python src/main.py dados/brasil.txt
```

## Interface Visual
Abra `web/index.html` em qualquer navegador moderno.

## Vídeo Explicativo
Link do vídeo: [](https://youtu.be/Nr0vV-bEJp4?si=9M7g7ij2nFgG5q_c)


Grupo I, Cauan Gomes, João Victor e Isadora Ferreira
