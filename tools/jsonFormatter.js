// JSON Formatter and Filter Tool
export default {
  id: 'json',
  name: 'JSON Formatter & Filter',
  icon: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14c-.5 0-1-.5-1-1v-2c0-.5.5-1 1-1a1.5 1.5 0 0 0 0-3C4 5.5 3 4 1 4"/><path d="M20 14c.5 0 1-.5 1-1v-2c0-.5-.5-1-1-1a1.5 1.5 0 0 0 0-3c0-1.5 1-3 3-3"/><path d="M14 4h-2a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h2"/><path d="M10 18H8a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/></svg>`,
  placeholder: 'Paste your JSON here...',

  detect(input) {
    const trimmed = input.trim();
    if (!trimmed) return 0;
    
    // Check if it starts/ends like JSON
    const isBraced = (trimmed.startsWith('{') && trimmed.endsWith('}')) || 
                     (trimmed.startsWith('[') && trimmed.endsWith(']'));
    
    if (!isBraced) return 0;
    
    try {
      JSON.parse(trimmed);
      return 1.0; // Perfect match
    } catch (e) {
      return 0.8; // Malformed JSON (user likely wants to fix/format it)
    }
  },

  render(input, container) {
    container.innerHTML = `
      <div class="tool-layout">
        <div class="tool-controls">
          <button class="btn btn-primary" id="json-prettify-2">Prettify (2 Spaces)</button>
          <button class="btn btn-secondary" id="json-prettify-4">Prettify (4 Spaces)</button>
          <button class="btn btn-secondary" id="json-minify">Minify</button>
          <button class="btn btn-secondary" id="json-copy">Copy Result</button>
        </div>
        <div class="tool-options-panel">
          <div class="form-group flex-grow">
            <label for="json-filter">Filter Path (e.g. <code>store.books[0].title</code>)</label>
            <input type="text" id="json-filter" placeholder="Type dot-notation path to filter..." class="input-text">
          </div>
        </div>
        <div class="tool-output-split">
          <div class="output-panel">
            <div class="panel-header">Parsed Output</div>
            <pre class="code-view" id="json-output"></pre>
          </div>
        </div>
      </div>
    `;

    const prettify2Btn = container.querySelector('#json-prettify-2');
    const prettify4Btn = container.querySelector('#json-prettify-4');
    const minifyBtn = container.querySelector('#json-minify');
    const copyBtn = container.querySelector('#json-copy');
    const filterInput = container.querySelector('#json-filter');
    const outputView = container.querySelector('#json-output');

    let currentParsed = null;
    let formatSpace = 2;

    // Helper for syntax highlighting
    function syntaxHighlight(jsonStr) {
      if (!jsonStr) return '';
      jsonStr = jsonStr.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      return jsonStr.replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g, function (match) {
        let cls = 'json-number';
        if (/^"/.test(match)) {
          if (/:$/.test(match)) {
            cls = 'json-key';
          } else {
            cls = 'json-string';
          }
        } else if (/true|false/.test(match)) {
          cls = 'json-boolean';
        } else if (/null/.test(match)) {
          cls = 'json-null';
        }
        return `<span class="${cls}">${match}</span>`;
      });
    }

    // Helper to evaluate simple dot/bracket path
    function getValueByPath(obj, path) {
      if (!path.trim()) return obj;
      // Convert brackets to dot notation, remove leading dot
      const cleanPath = path
        .replace(/\[['"]?([^'"]+)['"]?\]/g, '.$1')
        .replace(/^\./, '');
      const parts = cleanPath.split('.');
      let current = obj;
      
      for (const part of parts) {
        if (current === null || current === undefined) return undefined;
        // Check if it's an array index
        if (Array.isArray(current)) {
          const index = parseInt(part, 10);
          if (!isNaN(index)) {
            current = current[index];
            continue;
          }
        }
        current = current[part];
      }
      return current;
    }

    function processJSON() {
      const text = input.trim();
      if (!text) {
        outputView.innerHTML = `<span class="json-error">No input provided</span>`;
        return;
      }

      try {
        currentParsed = JSON.parse(text);
        renderOutput();
      } catch (err) {
        outputView.innerHTML = `<span class="json-error">Invalid JSON: ${err.message}</span>`;
        currentParsed = null;
      }
    }

    function renderOutput(minifyMode = false) {
      if (currentParsed === null) return;

      const path = filterInput.value;
      let targetData = currentParsed;
      
      if (path.trim()) {
        targetData = getValueByPath(currentParsed, path);
        if (targetData === undefined) {
          outputView.innerHTML = `<span class="json-error">Path not found</span>`;
          return;
        }
      }

      try {
        const resultString = minifyMode 
          ? JSON.stringify(targetData) 
          : JSON.stringify(targetData, null, formatSpace);
        
        outputView.innerHTML = syntaxHighlight(resultString);
      } catch (err) {
        outputView.innerHTML = `<span class="json-error">Error formatting: ${err.message}</span>`;
      }
    }

    // Event Listeners
    prettify2Btn.addEventListener('click', () => {
      formatSpace = 2;
      renderOutput(false);
      prettify2Btn.classList.add('btn-primary');
      prettify2Btn.classList.remove('btn-secondary');
      prettify4Btn.classList.add('btn-secondary');
      prettify4Btn.classList.remove('btn-primary');
    });

    prettify4Btn.addEventListener('click', () => {
      formatSpace = 4;
      renderOutput(false);
      prettify4Btn.classList.add('btn-primary');
      prettify4Btn.classList.remove('btn-secondary');
      prettify2Btn.classList.add('btn-secondary');
      prettify2Btn.classList.remove('btn-primary');
    });

    minifyBtn.addEventListener('click', () => {
      renderOutput(true);
      prettify2Btn.classList.add('btn-secondary');
      prettify2Btn.classList.remove('btn-primary');
      prettify4Btn.classList.add('btn-secondary');
      prettify4Btn.classList.remove('btn-primary');
    });

    filterInput.addEventListener('input', () => {
      renderOutput();
    });

    copyBtn.addEventListener('click', () => {
      const tempElement = document.createElement('textarea');
      tempElement.value = outputView.innerText;
      document.body.appendChild(tempElement);
      tempElement.select();
      document.execCommand('copy');
      document.body.removeChild(tempElement);

      const origText = copyBtn.innerText;
      copyBtn.innerText = 'Copied!';
      copyBtn.classList.add('btn-success');
      setTimeout(() => {
        copyBtn.innerText = origText;
        copyBtn.classList.remove('btn-success');
      }, 1500);
    });

    // Run initial process
    processJSON();
  }
};
