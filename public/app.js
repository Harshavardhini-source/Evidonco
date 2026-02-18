const graphContainer = document.getElementById('graph-container');
const chatDisplay = document.getElementById('chat-display');
const chatInput = document.getElementById('chat-input');
const sendButton = document.getElementById('send-button');

const nodeClasses = {
  CancerType: 'node-cancer',
  Biomarker: 'node-biomarker',
  Drug: 'node-drug'
};

let graphDataCache = null;

function appendMessage(text, type, isHtml = false) {
  const msg = document.createElement('div');
  msg.className = `message ${type}`;
  if (isHtml) {
    msg.innerHTML = text;
  } else {
    msg.textContent = text;
  }
  chatDisplay.appendChild(msg);
  chatDisplay.scrollTop = chatDisplay.scrollHeight;
  return msg;
}

async function sendMessage() {
  const text = chatInput.value.trim();
  if (!text) return;

  appendMessage(text, 'user');
  chatInput.value = '';

  const hero = document.getElementById('hero-section');
  if (hero) hero.remove();

  const loadingMsg = appendMessage('Generating response...', 'ai');

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text })
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Request failed.');
    }

    loadingMsg.remove();
    const html = marked.parse(data.reply || '');
    appendMessage(html, 'ai', true);
  } catch (err) {
    loadingMsg.remove();
    appendMessage(`Error: ${err.message}`, 'ai');
  }
}

sendButton.addEventListener('click', sendMessage);
chatInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    sendMessage();
  }
});

async function loadGraph() {
  try {
    const response = await fetch('/api/graph');
    if (!response.ok) {
      throw new Error('Failed to load graph data.');
    }
    const data = await response.json();
    graphDataCache = data;
    renderGraph(data);
  } catch (err) {
    graphContainer.innerHTML = `<div class="graph-error">${err.message}</div>`;
  }
}

function renderGraph(data) {
  graphContainer.innerHTML = '';
  const width = graphContainer.clientWidth;
  const height = graphContainer.clientHeight;

  const svg = d3
    .select(graphContainer)
    .append('svg')
    .attr('width', width)
    .attr('height', height);

  const zoomLayer = svg.append('g');

  svg.call(
    d3.zoom().scaleExtent([0.4, 2.5]).on('zoom', (event) => {
      zoomLayer.attr('transform', event.transform);
    })
  );

  const link = zoomLayer
    .append('g')
    .attr('stroke', '#7c8ca6')
    .attr('stroke-opacity', 0.6)
    .selectAll('line')
    .data(data.relationships || [])
    .join('line')
    .attr('stroke-width', 1.2);

  const node = zoomLayer
    .append('g')
    .selectAll('circle')
    .data(data.nodes || [])
    .join('circle')
    .attr('r', 10)
    .attr('class', (d) => nodeClasses[d.label] || '')
    .attr('stroke', '#22314a')
    .attr('stroke-width', 1)
    .on('click', (event, d) => {
      chatInput.value = d.id;
      chatInput.focus();
    })
    .call(
      d3
        .drag()
        .on('start', dragStarted)
        .on('drag', dragged)
        .on('end', dragEnded)
    );

  const labels = zoomLayer
    .append('g')
    .selectAll('text')
    .data(data.nodes || [])
    .join('text')
    .text((d) => d.id)
    .attr('fill', '#1f2937')
    .attr('font-size', 11)
    .attr('dx', 12)
    .attr('dy', 4);

  const simulation = d3
    .forceSimulation(data.nodes || [])
    .force('link', d3.forceLink(data.relationships || []).id((d) => d.id).distance(90))
    .force('charge', d3.forceManyBody().strength(-240))
    .force('center', d3.forceCenter(width / 2, height / 2));

  simulation.on('tick', () => {
    link
      .attr('x1', (d) => d.source.x)
      .attr('y1', (d) => d.source.y)
      .attr('x2', (d) => d.target.x)
      .attr('y2', (d) => d.target.y);

    node.attr('cx', (d) => d.x).attr('cy', (d) => d.y);
    labels.attr('x', (d) => d.x).attr('y', (d) => d.y);
  });

  function dragStarted(event, d) {
    if (!event.active) simulation.alphaTarget(0.3).restart();
    d.fx = d.x;
    d.fy = d.y;
  }

  function dragged(event, d) {
    d.fx = event.x;
    d.fy = event.y;
  }

  function dragEnded(event, d) {
    if (!event.active) simulation.alphaTarget(0);
    d.fx = null;
    d.fy = null;
  }
}

window.addEventListener('resize', () => {
  if (graphDataCache) {
    renderGraph(graphDataCache);
  }
});

// loadGraph();
