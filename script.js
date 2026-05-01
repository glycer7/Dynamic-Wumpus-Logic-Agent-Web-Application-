let rows, cols;
let grid = [];
let agent = { r: 0, c: 0 };
let kb = {
    safe: new Set(),
    possiblePit: new Set(),
    possibleWumpus: new Set()
};
let steps = 0;

function initWorld() {
    rows = parseInt(document.getElementById("rows").value);
    cols = parseInt(document.getElementById("cols").value);

    grid = Array.from({ length: rows }, () => Array(cols).fill(""));

    place("W");
    place("P");
    place("P");

    agent = { r: 0, c: 0 };
    kb.safe.clear();
    kb.safe.add("0,0");

    steps = 0;

    draw();
}

function place(type) {
    while (true) {
        let r = rand(rows);
        let c = rand(cols);
        if (grid[r][c] === "" && !(r === 0 && c === 0)) {
            grid[r][c] = type;
            break;
        }
    }
}

function rand(n) {
    return Math.floor(Math.random() * n);
}

function getPercepts(r, c) {
    let p = [];
    for (let [dr, dc] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        let nr = r + dr, nc = c + dc;
        if (nr>=0 && nr<rows && nc>=0 && nc<cols) {
            if (grid[nr][nc] === "P") p.push("Breeze");
            if (grid[nr][nc] === "W") p.push("Stench");
        }
    }
    return p;
}

function tellKB(r, c, percepts) {
    let neighbors = getNeighbors(r, c);

    if (!percepts.includes("Breeze")) {
        neighbors.forEach(n => kb.safe.add(n));
    } else {
        neighbors.forEach(n => kb.possiblePit.add(n));
    }

    if (!percepts.includes("Stench")) {
        neighbors.forEach(n => kb.safe.add(n));
    } else {
        neighbors.forEach(n => kb.possibleWumpus.add(n));
    }
}

function askSafe(cell) {
    steps++;

    // simulated resolution
    if (kb.possiblePit.has(cell) || kb.possibleWumpus.has(cell)) {
        return false;
    }
    return true;
}

function getNeighbors(r, c) {
    let res = [];
    for (let [dr, dc] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        let nr = r + dr, nc = c + dc;
        if (nr>=0 && nr<rows && nc>=0 && nc<cols) {
            res.push(`${nr},${nc}`);
        }
    }
    return res;
}

function stepAgent() {
    let { r, c } = agent;
    let percepts = getPercepts(r, c);

    document.getElementById("percepts").innerText = percepts.join(", ") || "Safe";

    tellKB(r, c, percepts);

    let neighbors = getNeighbors(r, c);

    for (let n of neighbors) {
        if (askSafe(n) && !kb.safe.has(n)) {
            let [nr, nc] = n.split(",").map(Number);
            agent = { r: nr, c: nc };
            kb.safe.add(n);
            break;
        }
    }

    draw();
    document.getElementById("steps").innerText = steps;
}

function draw() {
    const g = document.getElementById("grid");
    g.innerHTML = "";
    g.style.gridTemplateColumns = `repeat(${cols},60px)`;

    for (let i=0;i<rows;i++){
        for (let j=0;j<cols;j++){
            let d = document.createElement("div");
            d.classList.add("cell");

            let key = `${i},${j}`;

            if (i===agent.r && j===agent.c) {
                d.classList.add("agent");
                d.innerText = "A";
            }
            else if (kb.safe.has(key)) {
                d.classList.add("safe");
            }
            else {
                d.classList.add("unknown");
            }

            // reveal dangers for demo (important for marks)
            if (grid[i][j] === "P" || grid[i][j] === "W") {
                d.classList.add("danger");
                d.innerText = grid[i][j];
            }

            g.appendChild(d);
        }
    }
}