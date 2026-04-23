# TECHNICAL GUIDE - DSatur Map Coloring

Este documento descreve o funcionamento técnico do projeto para três perfis distintos: o Desenvolvedor, o Analista de Algoritmos e o Apresentador.

---

## 1. Guia do Desenvolvedor (Backend & Estrutura)
*Foco: Organização do código, classes e manutenção.*

O projeto é dividido em três módulos Python interdependentes localizados na pasta `/src`:

- **`graph.py`**: Implementa a estrutura de dados central. Utilizamos uma representação de **Lista de Adjacência** para otimizar a busca por vizinhos. Cada vértice é um índice (0-26) e suas conexões são armazenadas em listas dinâmicas.
- **`dsatur.py`**: Contém a lógica pura do algoritmo. Ele foi desenhado para ser independente de interface, recebendo um objeto `Graph` e retornando um dicionário de cores e a ordem de execução.
- **`main.py`**: Atua como o *Orquestrador*. Ele gerencia a leitura do arquivo em `/dados`, instancia o grafo e invoca o algoritmo, além de realizar a **Validação de Coloração** (garantindo que `color[v] != color[w]` para toda aresta `v-w`).

---

## 2. Guia do Analista (Lógica do DSatur)
*Foco: Heurística, Saturação e Performance.*

O DSatur (Degree Saturation) é uma heurística gulosa superior à coloração simples por considerar a "pressão" combinatória de cada vértice em tempo real:

1.  **Grau de Saturação ($DS$):** Diferente do grau estático (número de vizinhos), o $DS$ conta quantos **cores distintas** já existem na vizinhança de um vértice.
2.  **Seleção:** A cada passo, escolhemos o vértice com maior $DS$. Isso garante que estamos colorindo primeiro os vértices que têm menos opções de cores disponíveis.
3.  **Desempate:** Caso dois vértices tenham o mesmo $DS$, o algoritmo escolhe o que tem o maior grau estático no grafo original.
4.  **Atribuição:** Atribui-se a menor cor inteira ($1, 2, 3...$) que não cause conflitos.

Esta abordagem garante que o mapa do Brasil seja colorido com o número cromático ideal ($\chi(G) = 4$) de forma rápida e eficiente.

---

## 3. Guia do Apresentador (Interface & Demo)
*Foco: Demonstração visual e experiência do usuário.*

A pasta `/web` contém uma aplicação *SPA (Single Page Application)* moderna para apresentações:

- **Visualização:** Utilizamos a biblioteca **D3.js** para criar um grafo de forças dinâmico. Os estados se repelem e se atraem para encontrar uma posição equilibrada automaticamente.
- **Controles Flutuantes:** O painel inferior permite carregar novos arquivos `.txt` (como o `data/brasil.txt`) e controlar a velocidade da animação.
- **Feedback em Tempo Real:** Durante a animação, o estado sendo processado ganha um brilho branco, e as estatísticas de saturação e o total de cores utilizadas são atualizados instantaneamente no visor.
- **Reset:** O botão de reset limpa as cores e reestabiliza o grafo para uma nova demonstração sem precisar recarregar a página.

---

*Desenvolvido como parte do trabalho prático de Resolução de Problemas com Grafos.*
