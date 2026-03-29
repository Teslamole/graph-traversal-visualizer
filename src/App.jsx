import "./App.css";
import { useState } from "react";
import { useEffect } from "react";
import Node from "./components/Node.jsx";

function App() {
  const [isDrawMode, setIsDrawMode] = useState(true);
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [selectedNode, setSelectedNode] = useState(null);
  const [pivotNode, setPivotNode] = useState(null); // The current yellow node
  const [visitedNodes, setVisitedNodes] = useState([]); // The green nodes
  const [animationQueue, setAnimationQueue] = useState([]); // Our list of instructions

  useEffect(() => {
    // 1. If the queue is empty, there is nothing to animate! Stop here.
    if (animationQueue.length === 0) return;

    // 2. Set a timer to process the next frame
    const timer = setTimeout(() => {
      // Grab the first instruction
      const currentFrame = animationQueue[0];

      // Execute the visual change
      if (currentFrame.type === "PIVOT") {
        setPivotNode(currentFrame.id);
      } else if (currentFrame.type === "VISIT") {
        setVisitedNodes((prev) => [...prev, currentFrame.id]);
      } else if (currentFrame.type === "CLEAR_PIVOT") {
        setPivotNode(null); // Turns off the yellow node when finished!
      }

      // 3. Remove the processed frame from the queue,
      // which updates the state and triggers this useEffect all over again!
      setAnimationQueue((prev) => prev.slice(1));
    }, 500); // 500ms delay

    // 4. THE CLEANUP FUNCTION
    return () => clearTimeout(timer);
  }, [animationQueue]); // This array tells React: "Run this effect every time animationQueue changes"

  const handleNodeClick = (nodeId) => {
    if (!isDrawMode) return;
    // If nothing is selected yet, make this node the selected one
    if (selectedNode === null) {
      setSelectedNode(nodeId);
    }
    // If we click the SAME node twice, maybe we want to unselect it
    else if (selectedNode === nodeId) {
      setSelectedNode(null);
    }
    // If a different node is already selected, we have a pair!
    else {
      const newEdge = {
        from: selectedNode,
        to: nodeId,
      };
      setEdges([...edges, newEdge]);
      setSelectedNode(null); // Reset selection after making the edge
    }
  };

  const handleBoardClick = (e) => {
    if (!isDrawMode) return;
    const rect = e.currentTarget.getBoundingClientRect();
    let xPos = e.clientX - rect.left - 20;
    let yPos = e.clientY - rect.top - 20;
    let nodeId = nodes.length;
    const newNode = {
      id: nodeId,
      x: xPos,
      y: yPos,
    };
    setNodes([...nodes, newNode]);
  };

  const handleClearBoard = (e) => {
    setNodes([]);
    setEdges([]);
    setSelectedNode(null);
    setPivotNode(null);
    setVisitedNodes([]);
    setAnimationQueue([]);
  };

  const runBFS = (e) => {
    setAnimationQueue([]);
    setPivotNode(null);
    setVisitedNodes([]);

    if (nodes.length === 0) return; // Safety check: don't run on an empty board

    const graph = buildAdjacencyList();
    const visited = new Set();
    const animations = [];
    // Outer loop: Check every node to ensure we catch disjoint graphs
    for (let i = 0; i < nodes.length; i++) {
      const startNodeId = nodes[i].id;

      // If we haven't seen this node yet, start a new BFS from here
      if (!visited.has(startNodeId)) {
        const que = [startNodeId];
        visited.add(startNodeId); // FIX 1: Mark visited immediately!
        animations.push({ type: "VISIT", id: startNodeId });

        while (que.length !== 0) {
          let temp = que.shift();
          animations.push({ type: "PIVOT", id: temp });

          for (let neighbor of graph[temp]) {
            if (!visited.has(neighbor)) {
              visited.add(neighbor); // FIX 1: Mark visited immediately before pushing!
              que.push(neighbor);
              animations.push({ type: "VISIT", id: neighbor });
            }
          }
        }
      }
    }
    animations.push({ type: "CLEAR_PIVOT" });
    setAnimationQueue(animations);
  };
  const runDFS = (e) => {
    setAnimationQueue([]);
    setPivotNode(null);
    setVisitedNodes([]);
    if (nodes.length === 0) return;

    const graph = buildAdjacencyList();
    const visited = new Set();
    const animations = [];
    for (let i = 0; i < nodes.length; i++) {
      const startNodeId = nodes[i].id;

      if (!visited.has(startNodeId)) {
        const stack = [startNodeId];
        visited.add(startNodeId);
        animations.push({ type: "VISIT", id: startNodeId });
        while (stack.length !== 0) {
          let temp = stack[stack.length - 1];
          animations.push({ type: "PIVOT", id: temp });
          let noNeighbor = true;
          for (let neighbor of graph[temp]) {
            if (!visited.has(neighbor)) {
              visited.add(neighbor);
              animations.push({ type: "VISIT", id: neighbor });
              stack.push(neighbor);
              noNeighbor = false;
              break;
            }
          }
          if (noNeighbor) stack.pop();
        }
      }
    }
    animations.push({ type: "CLEAR_PIVOT" });
    setAnimationQueue(animations);
  };

  const buildAdjacencyList = () => {
    const adjList = [];
    for (const node of nodes) {
      adjList[node.id] = [];
    }
    for (const edge of edges) {
      adjList[edge.from].push(edge.to);
      adjList[edge.to].push(edge.from);
    }
    return adjList;
  };
  const handleClearAnimation = () => {
    setPivotNode(null);
    setAnimationQueue([]);
    setVisitedNodes([]);
  };
  return (
    <div className="body">
      <h1 className="header">Graph Traversal Visualizer</h1>
      <div className="visualizer-board" onClick={handleBoardClick}>
        <svg
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            pointerEvents: "none",
          }}
        >
          {edges.map((edge) => {
            const startNode = nodes.find((node) => node.id === edge.from);
            const endNode = nodes.find((node) => node.id === edge.to);

            if (!startNode || !endNode) return null;

            return (
              <line
                key={`${edge.from}-${edge.to}`}
                x1={startNode.x + 20} // +20 centers the line on our 40px nodes!
                y1={startNode.y + 20}
                x2={endNode.x + 20}
                y2={endNode.y + 20}
                stroke="black"
                strokeWidth="3"
              />
            );
          })}
        </svg>
        {nodes.map((nodeData) => (
          <Node
            key={nodeData.id}
            id={nodeData.id}
            x={nodeData.x}
            y={nodeData.y}
            onClick={() => handleNodeClick(nodeData.id)}
            isSelected={selectedNode === nodeData.id}
            isPivot={pivotNode === nodeData.id}
            isVisited={visitedNodes.includes(nodeData.id)}
          />
        ))}
      </div>
      <div className="control-panel">
        <div className="tools-section">
          <button
            className={`tool-btn ${isDrawMode ? "active" : ""}`}
            onClick={() => setIsDrawMode(!isDrawMode)}
          >
            {isDrawMode ? "✏️ Draw Mode: ON" : "🔒 Draw Mode: OFF"}
          </button>
          <button className="danger-btn" onClick={handleClearBoard}>
            🗑️ Clear Graph
          </button>
        </div>

        <div className="algo-section">
          <button className="algo-btn" onClick={runBFS}>
            Run BFS
          </button>
          <button className="algo-btn" onClick={runDFS}>
            Run DFS
          </button>
          <button className="secondary-btn" onClick={handleClearAnimation}>
            Reset Colors
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
