// URL & Base64 Encoder/Decoder Tool
export default {
  id: 'urlencoder',
  name: 'Base64 & URL Tool',
  icon: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`,
  placeholder: 'Paste URL, Query string, Base64 text, or raw text to encode/decode...',

  detect(input) {
    const trimmed = input.trim();
    if (!trimmed) return 0;
    
    // Check if it is a URL
    if (/^https?:\/\/[^\s]+$/.test(trimmed)) {
      return 0.95;
    }
    
    // Check if it looks like query parameters (e.g. key1=val1&key2=val2)
    if (/^[a-zA-Z0-9_.-]+=[^&]*(&[a-zA-Z0-9_.-]+=[^&]*)*$/.test(trimmed)) {
      return 0.85;
    }

    // Check if it looks like a valid Base64 string ending with =
    if (/^[A-Za-z0-9+/]{40,}={1,2}$/.test(trimmed)) {
      return 0.9;
    }

    return 0;
  },

  render(input, container) {
    container.innerHTML = `
      <div class="tool-layout">
        <!-- Tabs -->
        <div class="tabs-header">
          <button class="tab-btn active" id="tab-url">URL Encoder/Decoder</button>
          <button class="tab-btn" id="tab-base64">Base64 Converter</button>
        </div>

        <!-- URL Content -->
        <div class="tab-content active" id="content-url">
          <div class="form-group">
            <label for="url-raw-input">Target URL or Query String</label>
            <textarea id="url-raw-input" class="input-textarea input-small-height" placeholder="Paste URL (e.g. https://example.com/search?q=hello&lang=en)"></textarea>
          </div>

          <div class="tool-controls">
            <button class="btn btn-primary" id="btn-url-decode">Decode URL</button>
            <button class="btn btn-secondary" id="btn-url-encode">Encode URL</button>
            <button class="btn btn-secondary" id="btn-url-copy">Copy URL</button>
          </div>

          <div class="output-panel">
            <div class="panel-header">Interactive Query Parameters</div>
            <div class="panel-body">
              <table class="params-table" id="url-params-table">
                <thead>
                  <tr>
                    <th>Key</th>
                    <th>Value</th>
                    <th style="width: 80px;">Action</th>
                  </tr>
                </thead>
                <tbody id="params-table-body">
                  <!-- JS generated rows -->
                </tbody>
              </table>
              <button class="btn btn-secondary btn-sm" id="btn-add-param" style="margin-top: 10px;">+ Add Parameter</button>
            </div>
          </div>
        </div>

        <!-- Base64 Content -->
        <div class="tab-content" id="content-base64">
          <div class="split-view">
            <div class="form-group flex-grow">
              <label for="base64-text-input">Raw Text / Decoded</label>
              <textarea id="base64-text-input" class="input-textarea" placeholder="Type or paste plain text here..."></textarea>
            </div>
            
            <div class="base64-actions-col">
              <button class="btn btn-primary" id="btn-b64-encode">Encode ➔</button>
              <button class="btn btn-secondary" id="btn-b64-decode">lt; Decode</button>
              <button class="btn btn-secondary" id="btn-b64-swap">Swap</button>
            </div>

            <div class="form-group flex-grow">
              <label for="base64-encoded-input">Base64 Encoded</label>
              <textarea id="base64-encoded-input" class="input-textarea" placeholder="Base64 code will appear or can be pasted here..."></textarea>
            </div>
          </div>
          <div class="tool-controls" style="margin-top: 15px;">
            <button class="btn btn-secondary" id="btn-b64-copy-raw">Copy Plain Text</button>
            <button class="btn btn-secondary" id="btn-b64-copy-enc">Copy Base64</button>
          </div>
        </div>
      </div>
    `;

    // Elements
    const tabUrl = container.querySelector('#tab-url');
    const tabBase64 = container.querySelector('#tab-base64');
    const contentUrl = container.querySelector('#content-url');
    const contentBase64 = container.querySelector('#content-base64');

    // URL elements
    const urlRawInput = container.querySelector('#url-raw-input');
    const btnUrlDecode = container.querySelector('#btn-url-decode');
    const btnUrlEncode = container.querySelector('#btn-url-encode');
    const btnUrlCopy = container.querySelector('#btn-url-copy');
    const paramsTableBody = container.querySelector('#params-table-body');
    const btnAddParam = container.querySelector('#btn-add-param');

    // Base64 elements
    const b64TextInput = container.querySelector('#base64-text-input');
    const b64EncodedInput = container.querySelector('#base64-encoded-input');
    const btnB64Encode = container.querySelector('#btn-b64-encode');
    const btnB64Decode = container.querySelector('#btn-b64-decode');
    const btnB64Swap = container.querySelector('#btn-b64-swap');
    const btnB64CopyRaw = container.querySelector('#btn-b64-copy-raw');
    const btnB64CopyEnc = container.querySelector('#btn-b64-copy-enc');

    // Tab Switching
    tabUrl.addEventListener('click', () => {
      tabUrl.classList.add('active');
      tabBase64.classList.remove('active');
      contentUrl.classList.add('active');
      contentBase64.classList.remove('active');
    });

    tabBase64.addEventListener('click', () => {
      tabBase64.classList.add('active');
      tabUrl.classList.remove('active');
      contentBase64.classList.add('active');
      contentUrl.classList.remove('active');
    });

    // Determine initial active tab based on input
    const isBase64Input = /^[A-Za-z0-9+/]{40,}={1,2}$/.test(input.trim());
    if (isBase64Input) {
      tabBase64.click();
      b64EncodedInput.value = input.trim();
      decodeB64();
    } else {
      urlRawInput.value = input.trim();
      parseUrlToParams();
    }

    // --- URL LOGIC ---
    function parseUrlToParams() {
      const val = urlRawInput.value.trim();
      paramsTableBody.innerHTML = '';
      if (!val) return;

      let queryString = '';
      let baseUrl = '';

      if (val.startsWith('http://') || val.startsWith('https://')) {
        try {
          const urlObj = new URL(val);
          queryString = urlObj.search.substring(1);
        } catch (e) {
          // If it fails standard URL parsing, see if it has a query separator
          const qIndex = val.indexOf('?');
          if (qIndex !== -1) {
            queryString = val.substring(qIndex + 1);
          }
        }
      } else {
        // Assume it is a raw query string
        queryString = val.startsWith('?') ? val.substring(1) : val;
      }

      if (!queryString) return;

      const pairs = queryString.split('&');
      for (const pair of pairs) {
        if (!pair) continue;
        const [key, value] = pair.split('=');
        const decodedKey = decodeURIComponent(key || '');
        const decodedVal = decodeURIComponent(value || '');
        addParamRow(decodedKey, decodedVal);
      }
    }

    function addParamRow(key = '', val = '') {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><input type="text" class="input-text param-key" value="${escapeHtml(key)}" placeholder="Key"></td>
        <td><input type="text" class="input-text param-value" value="${escapeHtml(val)}" placeholder="Value"></td>
        <td><button class="btn btn-danger btn-sm btn-delete-row">Remove</button></td>
      `;
      
      // Bind update listeners
      tr.querySelector('.param-key').addEventListener('input', rebuildUrlFromParams);
      tr.querySelector('.param-value').addEventListener('input', rebuildUrlFromParams);
      tr.querySelector('.btn-delete-row').addEventListener('click', () => {
        tr.remove();
        rebuildUrlFromParams();
      });

      paramsTableBody.appendChild(tr);
    }

    function rebuildUrlFromParams() {
      const rows = paramsTableBody.querySelectorAll('tr');
      const pairs = [];
      rows.forEach(tr => {
        const key = tr.querySelector('.param-key').value;
        const val = tr.querySelector('.param-value').value;
        if (key.trim()) {
          pairs.push(`${encodeURIComponent(key)}=${encodeURIComponent(val)}`);
        }
      });

      const queryString = pairs.join('&');
      const originalInput = urlRawInput.value.trim();

      if (originalInput.startsWith('http://') || originalInput.startsWith('https://')) {
        try {
          const urlObj = new URL(originalInput);
          urlObj.search = queryString ? `?${queryString}` : '';
          urlRawInput.value = urlObj.toString();
        } catch (e) {
          const qIndex = originalInput.indexOf('?');
          const baseUrl = qIndex !== -1 ? originalInput.substring(0, qIndex) : originalInput;
          urlRawInput.value = queryString ? `${baseUrl}?${queryString}` : baseUrl;
        }
      } else {
        urlRawInput.value = queryString;
      }
    }

    function escapeHtml(text) {
      return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
    }

    btnUrlDecode.addEventListener('click', () => {
      try {
        urlRawInput.value = decodeURIComponent(urlRawInput.value);
        parseUrlToParams();
      } catch (err) {
        alert('Invalid URL-encoded string: ' + err.message);
      }
    });

    btnUrlEncode.addEventListener('click', () => {
      try {
        // Only encode query param values if it is a full URL, or encode the whole string
        const val = urlRawInput.value.trim();
        if (val.startsWith('http://') || val.startsWith('https://')) {
          const urlObj = new URL(val);
          // Encode params
          const searchParams = new URLSearchParams(urlObj.search);
          urlRawInput.value = `${urlObj.origin}${urlObj.pathname}?${searchParams.toString()}`;
        } else {
          urlRawInput.value = encodeURIComponent(val);
        }
        parseUrlToParams();
      } catch (err) {
        alert('Encoding failed: ' + err.message);
      }
    });

    btnUrlCopy.addEventListener('click', () => {
      copyToClipboard(urlRawInput.value, btnUrlCopy);
    });

    urlRawInput.addEventListener('input', parseUrlToParams);
    btnAddParam.addEventListener('click', () => {
      addParamRow();
      rebuildUrlFromParams();
    });

    // --- BASE64 LOGIC ---
    function encodeB64() {
      try {
        const text = b64TextInput.value;
        // Robust UTF-8 Base64 encoding
        const base64 = window.btoa(encodeURIComponent(text).replace(/%([0-9A-F]{2})/g, (match, p1) => {
          return String.fromCharCode(parseInt(p1, 16));
        }));
        b64EncodedInput.value = base64;
      } catch (e) {
        b64EncodedInput.value = 'Error: ' + e.message;
      }
    }

    function decodeB64() {
      try {
        const base64 = b64EncodedInput.value.trim();
        if (!base64) {
          b64TextInput.value = '';
          return;
        }
        // Robust UTF-8 Base64 decoding
        const raw = window.atob(base64.replace(/-/g, '+').replace(/_/g, '/'));
        try {
          const decoded = decodeURIComponent(Array.prototype.map.call(raw, (c) => {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
          }).join(''));
          b64TextInput.value = decoded;
        } catch (err) {
          // Fallback to raw string if UTF-8 fails (e.g. binary data)
          b64TextInput.value = raw;
        }
      } catch (e) {
        b64TextInput.value = 'Error decoding Base64: ' + e.message;
      }
    }

    btnB64Encode.addEventListener('click', encodeB64);
    btnB64Decode.addEventListener('click', decodeB64);
    btnB64Swap.addEventListener('click', () => {
      const tmp = b64TextInput.value;
      b64TextInput.value = b64EncodedInput.value;
      b64EncodedInput.value = tmp;
    });

    btnB64CopyRaw.addEventListener('click', () => {
      copyToClipboard(b64TextInput.value, btnB64CopyRaw);
    });

    btnB64CopyEnc.addEventListener('click', () => {
      copyToClipboard(b64EncodedInput.value, btnB64CopyEnc);
    });

    // General Helper
    function copyToClipboard(text, btn) {
      if (!text) return;
      const tempElement = document.createElement('textarea');
      tempElement.value = text;
      document.body.appendChild(tempElement);
      tempElement.select();
      document.execCommand('copy');
      document.body.removeChild(tempElement);

      const origText = btn.innerText;
      btn.innerText = 'Copied!';
      btn.classList.add('btn-success');
      setTimeout(() => {
        btn.innerText = origText;
        btn.classList.remove('btn-success');
      }, 1500);
    }
  }
};
