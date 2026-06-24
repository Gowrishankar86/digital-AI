// Main Controller - DevOmni
import jsonFormatter from './tools/jsonFormatter.js';
import jwtDecoder from './tools/jwtDecoder.js';
import epochConverter from './tools/epochConverter.js';
import urlEncoder from './tools/urlEncoder.js';
import colorTool from './tools/colorTool.js';
import cronParser from './tools/cronParser.js';
import cryptoTool from './tools/cryptoTool.js';

const tools = [
  jsonFormatter,
  jwtDecoder,
  epochConverter,
  urlEncoder,
  colorTool,
  cronParser,
  cryptoTool
];

let activeTool = null;

// DOM Elements
const omniInput = document.getElementById('omni-input');
const omniClear = document.getElementById('omni-clear');
const sidebarSearch = document.getElementById('sidebar-search');
const sidebarList = document.getElementById('sidebar-list');
const toolContainer = document.getElementById('active-tool-container');
const autoDetectBadge = document.getElementById('auto-detect-badge');

// 1. Initialize Sidebar UI
function buildSidebar() {
  sidebarList.innerHTML = '';
  tools.forEach(tool => {
    const li = document.createElement('li');
    li.innerHTML = `
      <a href="#${tool.id}" class="sidebar-item" id="nav-${tool.id}">
        <span class="tool-icon">${tool.icon}</span>
        <span class="tool-name">${tool.name}</span>
      </a>
    `;
    sidebarList.appendChild(li);
  });
}

// 2. Auto-Detection Logic
function detectInputType(input) {
  if (!input.trim()) return null;

  let bestTool = null;
  let highestScore = 0.1; // Baseline threshold

  tools.forEach(tool => {
    const score = tool.detect(input);
    if (score > highestScore) {
      highestScore = score;
      bestTool = tool;
    }
  });

  return bestTool;
}

// 3. Render Active Tool
function loadTool(tool, inputData = '') {
  if (!tool) return;
  activeTool = tool;

  // Update URL hash without triggering double popstate
  const newHash = `#${tool.id}`;
  if (window.location.hash !== newHash) {
    history.pushState(null, '', newHash);
  }

  // Update active sidebar state
  document.querySelectorAll('.sidebar-item').forEach(item => {
    item.classList.remove('active');
  });
  const activeNav = document.getElementById(`nav-${tool.id}`);
  if (activeNav) activeNav.classList.add('active');

  // Set OmniBox placeholder
  omniInput.placeholder = tool.placeholder || 'Type or paste input here...';

  // Render Tool
  toolContainer.innerHTML = '';
  const wrapper = document.createElement('div');
  wrapper.className = 'tool-content-wrapper fade-in';
  toolContainer.appendChild(wrapper);

  tool.render(inputData, wrapper);
}

// 4. Input Handler
let autoDetectEnabled = true;

function handleInput() {
  const value = omniInput.value;

  if (value.trim()) {
    omniClear.classList.add('visible');
  } else {
    omniClear.classList.remove('visible');
  }

  if (!autoDetectEnabled) {
    // If auto-detect is manually turned off, just feed the data to the current tool
    if (activeTool) loadTool(activeTool, value);
    return;
  }

  const detected = detectInputType(value);
  
  if (detected) {
    autoDetectBadge.innerText = `Auto-Detected: ${detected.name}`;
    autoDetectBadge.className = 'status-badge badge-detected';
    loadTool(detected, value);
  } else {
    autoDetectBadge.innerText = 'No Format Detected (Hashes)';
    autoDetectBadge.className = 'status-badge badge-plain';
    // Fallback to crypto/hashes tool
    const crypto = tools.find(t => t.id === 'crypto');
    loadTool(crypto, value);
  }
}

// 5. Hash Router
function handleHashChange() {
  const hash = window.location.hash.substring(1);
  const matchedTool = tools.find(t => t.id === hash);
  const currentInput = omniInput.value;

  if (matchedTool) {
    autoDetectEnabled = false; // User manually clicked a tool, turn off instant hijacking
    autoDetectBadge.innerText = `Manual: ${matchedTool.name}`;
    autoDetectBadge.className = 'status-badge badge-manual';
    loadTool(matchedTool, currentInput);
  } else {
    // Default to first tool (or auto-detect state)
    autoDetectEnabled = true;
    const initialInput = omniInput.value;
    if (initialInput.trim()) {
      handleInput();
    } else {
      autoDetectBadge.innerText = 'Smart Detection Mode';
      autoDetectBadge.className = 'status-badge badge-plain';
      const crypto = tools.find(t => t.id === 'crypto');
      loadTool(crypto, '');
    }
  }
}

// 6. Bind Event Listeners
function setupEvents() {
  // Input changes
  omniInput.addEventListener('input', () => {
    // Reset to auto-detect if the input is cleared
    if (!omniInput.value.trim()) {
      autoDetectEnabled = true;
      autoDetectBadge.innerText = 'Smart Detection Mode';
      autoDetectBadge.className = 'status-badge badge-plain';
    }
    handleInput();
  });

  // Clear button
  omniClear.addEventListener('click', () => {
    omniInput.value = '';
    omniClear.classList.remove('visible');
    autoDetectEnabled = true;
    autoDetectBadge.innerText = 'Smart Detection Mode';
    autoDetectBadge.className = 'status-badge badge-plain';
    handleInput();
    omniInput.focus();
  });

  // Reset Auto-Detect button (badge click)
  autoDetectBadge.addEventListener('click', () => {
    autoDetectEnabled = true;
    omniInput.focus();
    handleInput();
  });

  // Sidebar Search
  sidebarSearch.addEventListener('input', () => {
    const query = sidebarSearch.value.toLowerCase().trim();
    tools.forEach(tool => {
      const navItem = document.getElementById(`nav-${tool.id}`);
      if (navItem) {
        const itemLi = navItem.parentElement;
        const matches = tool.name.toLowerCase().includes(query) || tool.id.includes(query);
        if (matches) {
          itemLi.style.display = 'block';
        } else {
          itemLi.style.display = 'none';
        }
      }
    });
  });

  // Routing
  window.addEventListener('hashchange', handleHashChange);
}

// Init
function init() {
  buildSidebar();
  setupEvents();
  handleHashChange(); // Run once for page load hash
}

document.addEventListener('DOMContentLoaded', init);
