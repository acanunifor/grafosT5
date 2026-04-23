const ST_NAMES = {
    0: "AC", 1: "AL", 2: "AM", 3: "AP", 4: "BA", 5: "CE", 6: "DF",
    7: "ES", 8: "GO", 9: "MA", 10: "MG", 11: "MS", 12: "MT", 13: "PA",
    14: "PB", 15: "PE", 16: "PI", 17: "PR", 18: "RJ", 19: "RN", 20: "RO",
    21: "RR", 22: "RS", 23: "SC", 24: "SE", 25: "SP", 26: "TO"
};

const BRAZIL_DATA = `27
51
0 2
0 20
1 4
1 15
1 24
2 12
2 13
2 20
2 21
3 13
4 7
4 8
4 10
4 15
4 16
4 24
4 26
5 14
5 15
5 16
5 19
6 8
6 10
7 10
7 18
8 10
8 11
8 12
8 26
9 13
9 16
9 26
10 11
10 18
10 25
11 12
11 17
11 25
12 13
12 20
12 26
13 21
13 26
14 15
14 19
15 16
16 26
17 23
17 25
18 25
22 23`;

class Graph {
    constructor(v) {
        this.V = v;
        this.adj = Array.from({ length: v }, () => []);
        this.E = 0;
    }
    addEdge(v, w) {
        this.adj[v].push(w);
        this.adj[w].push(v);
        this.E++;
    }
}

let currentGraph = null;
let simulation = null;
let animationSteps = [];
let currentStepIdx = 0;
let isAnimating = false;
let timer = null;

// UI Elements
const fileSelector = document.getElementById('file-selector');
const fileNameLabel = document.getElementById('file-name');
const loadBrazilBtn = document.getElementById('load-brazil');
const startBtn = document.getElementById('start-btn');
const resetBtn = document.getElementById('reset-btn');
const speedInput = document.getElementById('speed');
const resultsPanel = document.getElementById('results');

// Parse graph from text
function parseGraph(text) {
    const lines = text.trim().split(/\s+/);
    if (lines.length < 2) return null;
    const vCount = parseInt(lines[0]);
    const eCount = parseInt(lines[1]);
    const graph = new Graph(vCount);
    for (let i = 0; i < eCount; i++) {
        const v = parseInt(lines[2 + i * 2]);
        const w = parseInt(lines[3 + i * 2]);
        if (!isNaN(v) && !isNaN(w) && v < vCount && w < vCount) {
            graph.addEdge(v, w);
        }
    }
    return graph;
}

// D3 Visualization
function visualizeGraph(graph) {
    const container = document.getElementById('canvas-container');
    container.innerHTML = '';
    const width = container.clientWidth;
    const height = container.clientHeight;

    const svg = d3.select('#canvas-container')
        .append('svg')
        .attr('width', '100%')
        .attr('height', '100%')
        .attr('viewBox', `0 0 ${width} ${height}`)
        .append('g');

    const nodes = Array.from({ length: graph.V }, (_, i) => ({ id: i, name: ST_NAMES[i] || i }));
    const links = [];
    for (let v = 0; v < graph.V; v++) {
        graph.adj[v].forEach(w => {
            if (v < w) links.push({ source: v, target: w });
        });
    }

    // Dynamic repulsive force based on number of nodes
    const chargeStrength = graph.V > 20 ? -150 : -300;

    simulation = d3.forceSimulation(nodes)
        .force('link', d3.forceLink(links).id(d => d.id).distance(50))
        .force('charge', d3.forceManyBody().strength(chargeStrength))
        .force('center', d3.forceCenter(width / 2, height / 2))
        .force('collision', d3.forceCollide().radius(25))
        .force('x', d3.forceX(width / 2).strength(0.05))
        .force('y', d3.forceY(height / 2).strength(0.05));

    const link = svg.append('g')
        .selectAll('line')
        .data(links)
        .enter()
        .append('line')
        .attr('class', 'link');

    const node = svg.append('g')
        .selectAll('.node')
        .data(nodes)
        .enter()
        .append('g')
        .attr('class', 'node color-0')
        .attr('id', d => `node-${d.id}`)
        .call(d3.drag()
            .on('start', dragstarted)
            .on('drag', dragged)
            .on('end', dragended));

    node.append('circle').attr('r', 16);
    node.append('text')
        .attr('text-anchor', 'middle')
        .attr('dy', '.35em')
        .text(d => d.name);

    simulation.on('tick', () => {
        // Constrain nodes within bounds
        nodes.forEach(d => {
            const r = 20;
            d.x = Math.max(r, Math.min(width - r, d.x));
            d.y = Math.max(r, Math.min(height - r, d.y));
        });

        link
            .attr('x1', d => d.source.x)
            .attr('y1', d => d.source.y)
            .attr('x2', d => d.target.x)
            .attr('y2', d => d.target.y);

        node.attr('transform', d => `translate(${d.x},${d.y})`);
    });

    function dragstarted(event) {
        if (!event.active) simulation.alphaTarget(0.3).restart();
        event.subject.fx = event.subject.x;
        event.subject.fy = event.subject.y;
    }
    function dragged(event) {
        event.subject.fx = event.x;
        event.subject.fy = event.y;
    }
    function dragended(event) {
        if (!event.active) simulation.alphaTarget(0);
        event.subject.fx = null;
        event.subject.fy = null;
    }
}

// DSatur Algorithm (yielding steps)
function calculateDSaturSteps(graph) {
    const V = graph.V;
    const colors = Array(V).fill(0);
    const steps = [];
    const uncolored = new Set(Array.from({ length: V }, (_, i) => i));
    const staticDegrees = Array.from({ length: V }, (_, v) => graph.adj[v].length);
    const saturationDegrees = Array(V).fill(0);

    // Initial first vertex
    let firstV = 0;
    let maxDeg = -1;
    for(let i=0; i<V; i++) {
        if(staticDegrees[i] > maxDeg) {
            maxDeg = staticDegrees[i];
            firstV = i;
        }
    }

    while (uncolored.size > 0) {
        let vToColor;
        if (steps.length === 0) {
            vToColor = firstV;
        } else {
            let maxDS = -1;
            let maxDeg = -1;
            let candidates = [];
            
            for (let v of uncolored) {
                if (saturationDegrees[v] > maxDS) {
                    maxDS = saturationDegrees[v];
                    maxDeg = staticDegrees[v];
                    candidates = [v];
                } else if (saturationDegrees[v] === maxDS) {
                    if (staticDegrees[v] > maxDeg) {
                        maxDeg = staticDegrees[v];
                        candidates = [v];
                    } else if (staticDegrees[v] === maxDeg) {
                        candidates.push(v);
                    }
                }
            }
            vToColor = candidates[0]; // Tie-break arbitrary
        }

        const neighborColors = new Set();
        graph.adj[vToColor].forEach(w => {
            if (colors[w] !== 0) neighborColors.add(colors[w]);
        });

        let color = 1;
        while (neighborColors.has(color)) color++;

        colors[vToColor] = color;
        uncolored.delete(vToColor);

        // Update saturation degrees
        for (let w of uncolored) {
            const wNeighborsColors = new Set();
            graph.adj[w].forEach(u => {
                if (colors[u] !== 0) wNeighborsColors.add(colors[u]);
            });
            saturationDegrees[w] = wNeighborsColors.size;
        }

        steps.push({
            v: vToColor,
            ds: saturationDegrees[vToColor],
            deg: staticDegrees[vToColor],
            color: color,
            allColors: [...colors]
        });
    }
    return steps;
}

function updateStatus(step) {
    if (!step) return;
    
    // Minimalist displays
    const vDisplay = document.getElementById('current-v');
    if (vDisplay) vDisplay.innerText = ST_NAMES[step.v] || step.v;
    
    const dsDisplay = document.getElementById('current-ds');
    if (dsDisplay) dsDisplay.innerText = step.ds;
    
    const totalColorsDisplay = document.getElementById('total-colors');
    if (totalColorsDisplay) {
        const currentMax = Math.max(...step.allColors);
        totalColorsDisplay.innerText = currentMax;
    }

    // Update node color and highlight
    d3.selectAll('.node').classed('active', false);
    const node = d3.select(`#node-${step.v}`);
    node.classed('active', true);
    
    // Set colors for all nodes
    step.allColors.forEach((c, i) => {
        if (c !== 0) {
            d3.select(`#node-${i}`).attr('class', `node color-${c % 9}`);
        }
    });
}

function runAnimation() {
    if (currentStepIdx >= animationSteps.length) {
        stopAnimation();
        showResults();
        return;
    }
    updateStatus(animationSteps[currentStepIdx]);
    currentStepIdx++;
    timer = setTimeout(runAnimation, 2500 - speedInput.value);
}

function stopAnimation() {
    isAnimating = false;
    clearTimeout(timer);
    startBtn.innerText = 'Retomar';
}

function showResults() {
    const lastStep = animationSteps[animationSteps.length - 1];
    const maxColor = Math.max(...lastStep.allColors);
    const totalColorsDisplay = document.getElementById('total-colors');
    if (totalColorsDisplay) totalColorsDisplay.innerText = maxColor;
    
    startBtn.innerText = 'Concluído';
    startBtn.disabled = true;
}
function handleGraphLoad(text) {
    const graph = parseGraph(text);
    if (!graph) return alert('Formato de grafo inválido');
    currentGraph = graph;
    currentStepIdx = 0;
    animationSteps = calculateDSaturSteps(graph);
    visualizeGraph(graph);
    startBtn.disabled = false;
    startBtn.innerText = 'Iniciar Coloração';
    resultsPanel.classList.add('hidden');
}

// Event Listeners
fileSelector.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    fileNameLabel.innerText = file.name;
    const reader = new FileReader();
    reader.onload = (event) => handleGraphLoad(event.target.result);
    reader.readAsText(file);
});

loadBrazilBtn.addEventListener('click', () => {
    fileNameLabel.innerText = 'Mapa do Brasil (Interno)';
    handleGraphLoad(BRAZIL_DATA);
});

startBtn.addEventListener('click', () => {
    if (isAnimating) {
        stopAnimation();
    } else {
        isAnimating = true;
        startBtn.innerText = 'Pausar';
        runAnimation();
    }
});

resetBtn.addEventListener('click', () => {
    stopAnimation();
    if (currentGraph) {
        currentStepIdx = 0;
        visualizeGraph(currentGraph);
        startBtn.innerText = 'Iniciar';
        startBtn.disabled = false;
        
        const currentV = document.getElementById('current-v');
        if (currentV) currentV.innerText = '-';
        
        const currentDS = document.getElementById('current-ds');
        if (currentDS) currentDS.innerText = '-';
        
        const totalColors = document.getElementById('total-colors');
        if (totalColors) totalColors.innerText = '-';
    }
});

// Init with Brazil data
loadBrazilBtn.click();
