// Crypto & Text Utilities Tool
export default {
  id: 'crypto',
  name: 'Hashes & Text Case',
  icon: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
  placeholder: 'Type or paste plain text to generate hashes and convert case...',

  detect(input) {
    // Fallback default
    return 0.05;
  },

  render(input, container) {
    container.innerHTML = `
      <div class="tool-layout">
        <!-- Tabs -->
        <div class="tabs-header">
          <button class="tab-btn active" id="tab-hashes">Hashes & Case Converter</button>
          <button class="tab-btn" id="tab-passgen">Secure Password/Token Generator</button>
        </div>

        <!-- Hashes Content -->
        <div class="tab-content active" id="content-hashes">
          <div class="crypto-grid">
            <!-- Text Utilities -->
            <div class="output-panel">
              <div class="panel-header">Text Formatting & Stats</div>
              <div class="panel-body">
                <div class="text-stats-row">
                  <div class="stat-badge">Characters: <span id="text-stat-chars">0</span></div>
                  <div class="stat-badge">Words: <span id="text-stat-words">0</span></div>
                  <div class="stat-badge">Lines: <span id="text-stat-lines">0</span></div>
                </div>
                
                <div class="case-conversion-grid">
                  <button class="btn btn-secondary btn-sm" id="btn-case-upper">UPPERCASE</button>
                  <button class="btn btn-secondary btn-sm" id="btn-case-lower">lowercase</button>
                  <button class="btn btn-secondary btn-sm" id="btn-case-camel">camelCase</button>
                  <button class="btn btn-secondary btn-sm" id="btn-case-snake">snake_case</button>
                  <button class="btn btn-secondary btn-sm" id="btn-case-kebab">kebab-case</button>
                  <button class="btn btn-secondary btn-sm" id="btn-case-title">Title Case</button>
                </div>

                <div class="form-group" style="margin-top: 15px;">
                  <label for="crypto-raw-input">Modified Text</label>
                  <textarea id="crypto-raw-input" class="input-textarea input-small-height" placeholder="Your modified text will appear here..."></textarea>
                </div>
                <button class="btn btn-secondary" id="btn-crypto-copy-text" style="margin-top: 5px;">Copy Text</button>
              </div>
            </div>

            <!-- Hashes -->
            <div class="output-panel">
              <div class="panel-header">Cryptographic Hashes (Client-Side)</div>
              <div class="panel-body">
                <div class="epoch-results-table">
                  <div class="result-row">
                    <span class="result-label">MD5</span>
                    <div class="result-value-container">
                      <span class="result-val code-text text-ellipsis" id="hash-md5-val">-</span>
                      <button class="copy-small-btn" data-target="hash-md5-val">Copy</button>
                    </div>
                  </div>
                  <div class="result-row">
                    <span class="result-label">SHA-1</span>
                    <div class="result-value-container">
                      <span class="result-val code-text text-ellipsis" id="hash-sha1-val">-</span>
                      <button class="copy-small-btn" data-target="hash-sha1-val">Copy</button>
                    </div>
                  </div>
                  <div class="result-row">
                    <span class="result-label">SHA-256</span>
                    <div class="result-value-container">
                      <span class="result-val code-text text-ellipsis" id="hash-sha256-val">-</span>
                      <button class="copy-small-btn" data-target="hash-sha256-val">Copy</button>
                    </div>
                  </div>
                  <div class="result-row">
                    <span class="result-label">SHA-512</span>
                    <div class="result-value-container">
                      <span class="result-val code-text text-ellipsis" id="hash-sha512-val">-</span>
                      <button class="copy-small-btn" data-target="hash-sha512-val">Copy</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Password Generator Content -->
        <div class="tab-content" id="content-passgen">
          <div class="crypto-grid">
            <div class="output-panel">
              <div class="panel-header">Generator Settings</div>
              <div class="panel-body">
                <div class="form-group">
                  <label for="pass-length" style="display: flex; justify-content: space-between;">
                    <span>Password Length</span>
                    <strong id="pass-length-val">16</strong>
                  </label>
                  <input type="range" id="pass-length" min="8" max="128" value="16" class="input-text" style="padding: 0;">
                </div>

                <div class="form-group" style="margin-top: 10px; display: flex; flex-direction: column; gap: 10px;">
                  <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                    <input type="checkbox" id="pass-lower" checked> Include Lowercase Letters (a-z)
                  </label>
                  <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                    <input type="checkbox" id="pass-upper" checked> Include Uppercase Letters (A-Z)
                  </label>
                  <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                    <input type="checkbox" id="pass-num" checked> Include Numbers (0-9)
                  </label>
                  <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                    <input type="checkbox" id="pass-sym" checked> Include Symbols (!@#$...)
                  </label>
                  <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                    <input type="checkbox" id="pass-exclude"> Exclude Similar Characters (i, l, 1, L, o, 0, O)
                  </label>
                </div>
              </div>
            </div>

            <div class="output-panel">
              <div class="panel-header">Generated Secure Token</div>
              <div class="panel-body">
                <div class="form-group">
                  <label for="pass-output">Secure Token</label>
                  <input type="text" id="pass-output" class="input-text code-text font-lg" readonly placeholder="Secure token will appear here...">
                </div>

                <div class="form-group" style="margin-top: 10px;">
                  <label>Strength Level</label>
                  <div style="height: 8px; width: 100%; background: rgba(255, 255, 255, 0.05); border-radius: 4px; overflow: hidden; margin-top: 4px;">
                    <div id="pass-strength-bar" style="height: 100%; width: 0%; transition: width 0.3s ease, background 0.3s ease;"></div>
                  </div>
                  <span id="pass-strength-label" style="font-size: 12px; font-weight: 600; margin-top: 4px; display: inline-block;">-</span>
                </div>

                <div class="tool-controls" style="margin-top: 15px;">
                  <button class="btn btn-primary" id="btn-pass-generate">Generate</button>
                  <button class="btn btn-secondary" id="btn-pass-copy">Copy Token</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Elements
    const tabHashes = container.querySelector('#tab-hashes');
    const tabPassgen = container.querySelector('#tab-passgen');
    const contentHashes = container.querySelector('#content-hashes');
    const contentPassgen = container.querySelector('#content-passgen');

    const statChars = container.querySelector('#text-stat-chars');
    const statWords = container.querySelector('#text-stat-words');
    const statLines = container.querySelector('#text-stat-lines');

    const modTextInput = container.querySelector('#crypto-raw-input');
    const copyTextBtn = container.querySelector('#btn-crypto-copy-text');

    const btnUpper = container.querySelector('#btn-case-upper');
    const btnLower = container.querySelector('#btn-case-lower');
    const btnCamel = container.querySelector('#btn-case-camel');
    const btnSnake = container.querySelector('#btn-case-snake');
    const btnKebab = container.querySelector('#btn-case-kebab');
    const btnTitle = container.querySelector('#btn-case-title');

    const hashMd5 = container.querySelector('#hash-md5-val');
    const hashSha1 = container.querySelector('#hash-sha1-val');
    const hashSha256 = container.querySelector('#hash-sha256-val');
    const hashSha512 = container.querySelector('#hash-sha512-val');

    // Password Elements
    const passLength = container.querySelector('#pass-length');
    const passLengthVal = container.querySelector('#pass-length-val');
    const passLower = container.querySelector('#pass-lower');
    const passUpper = container.querySelector('#pass-upper');
    const passNum = container.querySelector('#pass-num');
    const passSym = container.querySelector('#pass-sym');
    const passExclude = container.querySelector('#pass-exclude');
    const passOutput = container.querySelector('#pass-output');
    const passStrengthBar = container.querySelector('#pass-strength-bar');
    const passStrengthLabel = container.querySelector('#pass-strength-label');
    const btnPassGenerate = container.querySelector('#btn-pass-generate');
    const btnPassCopy = container.querySelector('#btn-pass-copy');

    // Tab toggling
    tabHashes.addEventListener('click', () => {
      tabHashes.classList.add('active');
      tabPassgen.classList.remove('active');
      contentHashes.classList.add('active');
      contentPassgen.classList.remove('active');
    });

    tabPassgen.addEventListener('click', () => {
      tabPassgen.classList.add('active');
      tabHashes.classList.remove('active');
      contentPassgen.classList.add('active');
      contentHashes.classList.remove('active');
      generatePassword();
    });

    // Simple MD5 Implementation
    function calcMd5(str) {
      if (!str) return '';
      const k = [];
      for (let i = 0; i < 64; ) {
        k[i] = 0 | (Math.abs(Math.sin(++i)) * 4294967296);
      }
      const h = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476];
      const b = new TextEncoder().encode(str);
      const l = b.length;
      const n = ((l + 8) >> 6) + 1;
      const w = new Uint32Array(n << 4);
      let i = 0;
      for (i = 0; i < l; i++) {
        w[i >> 2] |= b[i] << ((i & 3) << 3);
      }
      w[i >> 2] |= 0x80 << ((i & 3) << 3);
      w[(n << 4) - 2] = l * 8;
      
      for (i = 0; i < w.length; i += 16) {
        const a = h.slice(0);
        for (let j = 0; j < 64; j++) {
          let f, g;
          if (j < 16) {
            f = (a[1] & a[2]) | (~a[1] & a[3]);
            g = j;
          } else if (j < 32) {
            f = (a[3] & a[1]) | (~a[3] & a[2]);
            g = (5 * j + 1) & 15;
          } else if (j < 48) {
            f = a[1] ^ a[2] ^ a[3];
            g = (3 * j + 5) & 15;
          } else {
            f = a[2] ^ (a[1] | ~a[3]);
            g = (7 * j) & 15;
          }
          const temp = a[3];
          a[3] = a[2];
          a[2] = a[1];
          const rot = [
            [7, 12, 17, 22],
            [5, 9, 14, 20],
            [4, 11, 16, 23],
            [6, 10, 15, 21]
          ][j >> 4][j & 3];
          const val = a[0] + f + k[j] + w[i + g];
          a[1] += (val << rot) | (val >>> (32 - rot));
          a[0] = temp;
        }
        for (let j = 0; j < 4; j++) {
          h[j] += a[j];
        }
      }
      
      let out = '';
      for (i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
          const bval = (h[i] >> (j * 8)) & 0xff;
          out += bval.toString(16).padStart(2, '0');
        }
      }
      return out;
    }

    async function calcHash(algo, message) {
      if (!message) return '';
      try {
        const msgUint8 = new TextEncoder().encode(message);
        const hashBuffer = await crypto.subtle.digest(algo, msgUint8);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
      } catch (e) {
        return 'Hashing error: ' + e.message;
      }
    }

    function processText(text) {
      statChars.innerText = text.length.toString();
      statWords.innerText = text.trim() ? text.trim().split(/\s+/).length.toString() : '0';
      statLines.innerText = text ? text.split('\n').length.toString() : '0';

      if (!text) {
        hashMd5.innerText = '-';
        hashSha1.innerText = '-';
        hashSha256.innerText = '-';
        hashSha512.innerText = '-';
        return;
      }

      hashMd5.innerText = calcMd5(text);
      calcHash('SHA-1', text).then(hash => hashSha1.innerText = hash);
      calcHash('SHA-256', text).then(hash => hashSha256.innerText = hash);
      calcHash('SHA-512', text).then(hash => hashSha512.innerText = hash);
    }

    function changeCase(type) {
      const text = modTextInput.value || input;
      let result = '';
      switch (type) {
        case 'upper': result = text.toUpperCase(); break;
        case 'lower': result = text.toLowerCase(); break;
        case 'camel':
          result = text
            .replace(/[^a-zA-Z0-9]+(.)/g, (m, chr) => chr.toUpperCase())
            .replace(/^[A-Z]/, c => c.toLowerCase());
          break;
        case 'snake':
          result = text
            .replace(/([a-z])([A-Z])/g, '$1_$2')
            .replace(/[^a-zA-Z0-9]+/g, '_')
            .toLowerCase();
          break;
        case 'kebab':
          result = text
            .replace(/([a-z])([A-Z])/g, '$1-$2')
            .replace(/[^a-zA-Z0-9]+/g, '-')
            .toLowerCase();
          break;
        case 'title':
          result = text.toLowerCase().split(' ').map(word => {
            return word.charAt(0).toUpperCase() + word.slice(1);
          }).join(' ');
          break;
      }
      modTextInput.value = result;
    }

    // Cryptographically Secure Password Generation
    function generatePassword() {
      const length = parseInt(passLength.value, 10);
      const lower = passLower.checked;
      const upper = passUpper.checked;
      const num = passNum.checked;
      const sym = passSym.checked;
      const exclude = passExclude.checked;

      let charset = '';
      if (lower) charset += 'abcdefghijklmnopqrstuvwxyz';
      if (upper) charset += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      if (num) charset += '0123456789';
      if (sym) charset += '!@#$%^&*()_+-=[]{}|;:,.<>?';

      if (exclude) {
        charset = charset.replace(/[il1Lo0OI|`~]/g, '');
      }

      if (!charset) {
        passOutput.value = '';
        passStrengthBar.style.width = '0%';
        passStrengthLabel.innerText = 'Select options';
        passStrengthLabel.style.color = '';
        return;
      }

      const randomValues = new Uint32Array(length);
      window.crypto.getRandomValues(randomValues);

      let result = '';
      for (let i = 0; i < length; i++) {
        result += charset[randomValues[i] % charset.length];
      }

      passOutput.value = result;
      checkStrength(result, length, lower, upper, num, sym);
    }

    function checkStrength(pwd, len, lower, upper, num, sym) {
      let score = 0;
      if (pwd.length >= 10) score++;
      if (pwd.length >= 14) score++;
      if (pwd.length >= 18) score++;
      
      let classes = 0;
      if (lower) classes++;
      if (upper) classes++;
      if (num) classes++;
      if (sym) classes++;

      score += classes;

      let label = 'Weak';
      let color = 'var(--color-crimson)';
      let width = '25%';

      if (score >= 6 && classes >= 3) {
        label = 'Very Strong';
        color = 'var(--color-cyan)';
        width = '100%';
      } else if (score >= 4 && classes >= 2) {
        label = 'Strong';
        color = 'var(--color-emerald)';
        width = '75%';
      } else if (score >= 3) {
        label = 'Medium';
        color = 'var(--color-amber)';
        width = '50%';
      }

      passStrengthBar.style.width = width;
      passStrengthBar.style.backgroundColor = color;
      passStrengthLabel.innerText = `${label} (${pwd.length} chars)`;
      passStrengthLabel.style.color = color;
    }

    // Initialize text utilities
    modTextInput.value = input;
    processText(input);

    // Event listeners
    btnUpper.addEventListener('click', () => changeCase('upper'));
    btnLower.addEventListener('click', () => changeCase('lower'));
    btnCamel.addEventListener('click', () => changeCase('camel'));
    btnSnake.addEventListener('click', () => changeCase('snake'));
    btnKebab.addEventListener('click', () => changeCase('kebab'));
    btnTitle.addEventListener('click', () => changeCase('title'));

    copyTextBtn.addEventListener('click', () => {
      if (!modTextInput.value) return;
      copyToClipboard(modTextInput.value, copyTextBtn);
    });

    // Password listeners
    passLength.addEventListener('input', () => {
      passLengthVal.innerText = passLength.value;
      generatePassword();
    });
    passLower.addEventListener('change', generatePassword);
    passUpper.addEventListener('change', generatePassword);
    passNum.addEventListener('change', generatePassword);
    passSym.addEventListener('change', generatePassword);
    passExclude.addEventListener('change', generatePassword);
    btnPassGenerate.addEventListener('click', generatePassword);
    btnPassCopy.addEventListener('click', () => {
      copyToClipboard(passOutput.value, btnPassCopy);
    });

    // Hash copies
    container.querySelectorAll('.copy-small-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-target');
        const targetVal = container.querySelector(`#${targetId}`).innerText;
        if (!targetVal || targetVal === '-') return;
        copyToClipboard(targetVal, btn);
      });
    });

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
      const origBg = btn.style.background;
      btn.style.background = 'var(--color-emerald)';
      setTimeout(() => {
        btn.innerText = origText;
        btn.style.background = origBg;
      }, 1200);
    }
  }
};
