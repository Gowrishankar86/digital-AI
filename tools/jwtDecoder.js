// JWT Decoder Tool
let timerId = null;

export default {
  id: 'jwt',
  name: 'JWT Decoder',
  icon: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><circle cx="12" cy="11" r="3"/><line x1="12" y1="14" x2="12" y2="14.01"/></svg>`,
  placeholder: 'Paste your JWT (eyJhbGciOi...) here...',

  detect(input) {
    const trimmed = input.trim();
    // A JWT consists of 3 dot-separated Base64url parts (sometimes starts with "Bearer ")
    const token = trimmed.startsWith('Bearer ') ? trimmed.substring(7) : trimmed;
    const parts = token.split('.');
    
    if (parts.length === 3) {
      // Basic check if the parts look like valid base64url strings
      const base64UrlRegex = /^[a-zA-Z0-9_-]+$/;
      if (base64UrlRegex.test(parts[0]) && base64UrlRegex.test(parts[1])) {
        return 1.0;
      }
    }
    return 0;
  },

  render(input, container) {
    container.innerHTML = `
      <div class="tool-layout">
        <div class="tool-controls">
          <button class="btn btn-secondary" id="jwt-copy-header">Copy Header</button>
          <button class="btn btn-secondary" id="jwt-copy-payload">Copy Payload</button>
        </div>
        
        <div class="jwt-summary-badge" id="jwt-status-banner"></div>

        <div class="jwt-grid">
          <div class="output-panel">
            <div class="panel-header header-red">Header: Algorithm & Token Type</div>
            <pre class="code-view" id="jwt-header-out"></pre>
          </div>
          <div class="output-panel">
            <div class="panel-header header-blue">Payload: Data / Claims</div>
            <pre class="code-view" id="jwt-payload-out"></pre>
          </div>
        </div>

        <div class="output-panel style-signature">
          <div class="panel-header header-green">Signature Details</div>
          <div class="signature-info" id="jwt-sig-out"></div>
        </div>
      </div>
    `;

    const statusBanner = container.querySelector('#jwt-status-banner');
    const headerOut = container.querySelector('#jwt-header-out');
    const payloadOut = container.querySelector('#jwt-payload-out');
    const sigOut = container.querySelector('#jwt-sig-out');
    const copyHeaderBtn = container.querySelector('#jwt-copy-header');
    const copyPayloadBtn = container.querySelector('#jwt-copy-payload');

    let decodedHeader = '';
    let decodedPayload = '';

    function base64UrlDecode(str) {
      try {
        let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
        while (base64.length % 4) {
          base64 += '=';
        }
        const rawData = window.atob(base64);
        try {
          return decodeURIComponent(
            Array.prototype.map.call(rawData, (c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join('')
          );
        } catch (e) {
          // Fallback to raw string if UTF-8 decode fails (e.g. binary/non-UTF-8 bytes)
          return rawData;
        }
      } catch (err) {
        throw new Error('Base64 decode failed: ' + err.message);
      }
    }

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

    function updateTimeClaims(payload) {
      if (!payload) return;
      
      const now = Math.floor(Date.now() / 1000);
      const exp = payload.exp;
      const iat = payload.iat;
      const nbf = payload.nbf;

      let bannerHtml = '';

      if (exp) {
        const expDate = new Date(exp * 1000);
        const timeDiff = exp - now;

        if (timeDiff > 0) {
          const hours = Math.floor(timeDiff / 3600);
          const mins = Math.floor((timeDiff % 3600) / 60);
          const secs = timeDiff % 60;
          
          let durationStr = '';
          if (hours > 0) durationStr += `${hours}h `;
          if (mins > 0 || hours > 0) durationStr += `${mins}m `;
          durationStr += `${secs}s`;

          bannerHtml = `
            <div class="jwt-badge badge-active">
              <span class="badge-dot"></span>
              <strong>Active Token:</strong> Expires in ${durationStr} (${expDate.toLocaleString()})
            </div>
          `;
        } else {
          const absDiff = Math.abs(timeDiff);
          const days = Math.floor(absDiff / 86400);
          const hours = Math.floor((absDiff % 86400) / 3600);
          const mins = Math.floor((absDiff % 3600) / 60);
          
          let durationStr = '';
          if (days > 0) durationStr += `${days}d `;
          if (hours > 0 || days > 0) durationStr += `${hours}h `;
          durationStr += `${mins}m ago`;

          bannerHtml = `
            <div class="jwt-badge badge-expired">
              <span class="badge-dot"></span>
              <strong>Expired Token:</strong> Expired ${durationStr} (${expDate.toLocaleString()})
            </div>
          `;
        }
      } else {
        bannerHtml = `
          <div class="jwt-badge badge-neutral">
            <span class="badge-dot"></span>
            <strong>No Expiration:</strong> This token does not have an 'exp' claim.
          </div>
        `;
      }
      
      statusBanner.innerHTML = bannerHtml;
    }

    function processToken() {
      const text = input.trim();
      const token = text.startsWith('Bearer ') ? text.substring(7) : text;
      const parts = token.split('.');

      if (parts.length !== 3) {
        statusBanner.innerHTML = `<div class="jwt-badge badge-expired"><strong>Invalid JWT Format:</strong> Must contain header, payload, and signature separated by dots.</div>`;
        headerOut.innerHTML = 'N/A';
        payloadOut.innerHTML = 'N/A';
        sigOut.innerHTML = 'N/A';
        return;
      }

      try {
        // Decode Header
        const headerJson = base64UrlDecode(parts[0]);
        const headerObj = JSON.parse(headerJson);
        decodedHeader = JSON.stringify(headerObj, null, 2);
        headerOut.innerHTML = syntaxHighlight(decodedHeader);

        // Decode Payload
        const payloadJson = base64UrlDecode(parts[1]);
        const payloadObj = JSON.parse(payloadJson);
        decodedPayload = JSON.stringify(payloadObj, null, 2);
        payloadOut.innerHTML = syntaxHighlight(decodedPayload);

        // Signature section
        const alg = headerObj.alg || 'HS256';
        sigOut.innerHTML = `
          <div class="sig-details">
            <p><strong>Algorithm:</strong> ${alg}</p>
            <p class="sig-explanation">
              The signature is computed using the header, payload, and a secret/private key:
            </p>
            <pre class="sig-code">HMACSHA256(
  base64UrlEncode(header) + "." +
  base64UrlEncode(payload),
  <span class="sig-secret">your-256-bit-secret</span>
)</pre>
            <p class="sig-hash"><strong>Token Signature Hash (Base64Url):</strong> <code class="sig-hash-val">${parts[2]}</code></p>
          </div>
        `;

        // Start timer for exp countdown
        if (timerId) clearInterval(timerId);
        updateTimeClaims(payloadObj);
        timerId = setInterval(() => {
          // Self-cleaning if element was removed from the DOM (e.g. navigated away or input changed)
          if (!document.body.contains(statusBanner)) {
            clearInterval(timerId);
            timerId = null;
            return;
          }
          updateTimeClaims(payloadObj);
        }, 1000);

      } catch (err) {
        statusBanner.innerHTML = `<div class="jwt-badge badge-expired"><strong>Error Decoding:</strong> ${err.message}</div>`;
        headerOut.innerHTML = 'Error';
        payloadOut.innerHTML = 'Error';
        sigOut.innerHTML = 'Error';
      }
    }

    // Copy event listeners
    function setupCopyBtn(btn, textGetter) {
      btn.addEventListener('click', () => {
        const text = textGetter();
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
      });
    }

    setupCopyBtn(copyHeaderBtn, () => decodedHeader);
    setupCopyBtn(copyPayloadBtn, () => decodedPayload);

    // Initial run
    processToken();
  }
};
