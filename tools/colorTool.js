// Color Converter & Contrast Checker Tool
export default {
  id: 'color',
  name: 'Color Converter & Contrast',
  icon: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 14.7255 3.09032 17.1962 4.85857 19C5.02984 19.1713 5.28427 19.268 5.54924 19.268C6.10153 19.268 6.54924 18.8203 6.54924 18.268C6.54924 18.003 6.45252 17.7486 6.28125 17.5773C5.48512 16.7812 5 15.698 5 14.5C5 12.0147 7.01472 10 9.5 10H14.5C15.8807 10 17 8.88071 17 7.5C17 6.11929 15.8807 5 14.5 5C11.1863 5 8.5 7.68629 8.5 11C8.5 11.5523 8.05228 12 7.5 12C6.94772 12 6.5 11.5523 6.5 11C6.5 6.58172 10.0817 3 14.5 3C17.2614 3 19.5 5.23858 19.5 8.5C19.5 11.2614 17.2614 13.5 14.5 13.5H9.5C8.94772 13.5 8.5 13.9477 8.5 14.5C8.5 15.0523 8.94772 15.5 9.5 15.5H11.5C12.0523 15.5 12.5 15.9477 12.5 16.5C12.5 17.0523 12.0523 17.5 11.5 17.5C9.01472 17.5 7 19.5147 7 22C7 22 12 22 12 22Z"/></svg>`,
  placeholder: 'Paste hex, rgb, or hsl color (e.g. #6366f1 or rgb(99, 102, 241))...',

  detect(input) {
    const trimmed = input.trim();
    if (!trimmed) return 0;
    
    // Hex match
    if (/^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(trimmed)) {
      return 0.95;
    }
    
    // RGB match
    if (/^rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(,\s*[0-9.]+\s*)?\)$/i.test(trimmed)) {
      return 0.95;
    }

    // HSL match
    if (/^hsla?\(\s*\d+\s*,\s*\d+%\s*,\s*\d+%\s*(,\s*[0-9.]+\s*)?\)$/i.test(trimmed)) {
      return 0.95;
    }

    return 0;
  },

  render(input, container) {
    container.innerHTML = `
      <div class="tool-layout">
        <div class="color-grid">
          <!-- Inputs & Swatches -->
          <div class="output-panel">
            <div class="panel-header">Color Converter</div>
            <div class="panel-body">
              <div class="color-swatch-picker-container">
                <div class="color-swatch" id="color-preview-swatch"></div>
                <div class="color-picker-input-wrapper">
                  <input type="color" id="color-picker-input" class="color-native-picker">
                  <span class="picker-label">Choose color</span>
                </div>
              </div>

              <div class="form-group" style="margin-top: 15px;">
                <label for="color-input-val">Color Input</label>
                <input type="text" id="color-input-val" class="input-text" placeholder="e.g. #6366f1">
              </div>

              <div class="epoch-results-table">
                <div class="result-row">
                  <span class="result-label">Hex Code</span>
                  <div class="result-value-container">
                    <span class="result-val code-text" id="color-hex-val">-</span>
                    <button class="copy-small-btn" data-target="color-hex-val">Copy</button>
                  </div>
                </div>
                <div class="result-row">
                  <span class="result-label">RGB Format</span>
                  <div class="result-value-container">
                    <span class="result-val code-text" id="color-rgb-val">-</span>
                    <button class="copy-small-btn" data-target="color-rgb-val">Copy</button>
                  </div>
                </div>
                <div class="result-row">
                  <span class="result-label">HSL Format</span>
                  <div class="result-value-container">
                    <span class="result-val code-text" id="color-hsl-val">-</span>
                    <button class="copy-small-btn" data-target="color-hsl-val">Copy</button>
                  </div>
                </div>
                <div class="result-row">
                  <span class="result-label">Tailwind Utility</span>
                  <div class="result-value-container">
                    <span class="result-val code-text" id="color-tailwind-val">-</span>
                    <button class="copy-small-btn" data-target="color-tailwind-val">Copy</button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- WCAG Contrast Ratios -->
          <div class="output-panel">
            <div class="panel-header">Accessibility & Contrast (WCAG 2.1)</div>
            <div class="panel-body">
              <div class="contrast-previews">
                <div class="contrast-box" id="contrast-box-light">
                  <span class="contrast-sample-text">Aa</span>
                  <span class="contrast-box-label">Black Text</span>
                  <span class="contrast-box-ratio" id="contrast-ratio-black">-</span>
                  <div class="contrast-badges" id="contrast-badges-black"></div>
                </div>
                <div class="contrast-box" id="contrast-box-dark">
                  <span class="contrast-sample-text">Aa</span>
                  <span class="contrast-box-label">White Text</span>
                  <span class="contrast-box-ratio" id="contrast-ratio-white">-</span>
                  <div class="contrast-badges" id="contrast-badges-white"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    const colorInput = container.querySelector('#color-input-val');
    const colorNativePicker = container.querySelector('#color-picker-input');
    const previewSwatch = container.querySelector('#color-preview-swatch');

    const hexVal = container.querySelector('#color-hex-val');
    const rgbVal = container.querySelector('#color-rgb-val');
    const hslVal = container.querySelector('#color-hsl-val');
    const tailwindVal = container.querySelector('#color-tailwind-val');

    const boxLight = container.querySelector('#contrast-box-light');
    const boxDark = container.querySelector('#contrast-box-dark');
    const ratioBlack = container.querySelector('#contrast-ratio-black');
    const ratioWhite = container.querySelector('#contrast-ratio-white');
    const badgesBlack = container.querySelector('#contrast-badges-black');
    const badgesWhite = container.querySelector('#contrast-badges-white');

    // Color conversion logic
    function parseToRgb(str) {
      let r, g, b;
      str = str.trim().toLowerCase();

      // Hex format (#fff, #ffffff, fff, ffffff)
      let hexMatch = str.match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/);
      if (hexMatch) {
        let hex = hexMatch[1];
        if (hex.length === 3) {
          hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
        }
        r = parseInt(hex.substring(0, 2), 16);
        g = parseInt(hex.substring(2, 4), 16);
        b = parseInt(hex.substring(4, 6), 16);
        return { r, g, b };
      }

      // RGB format
      let rgbMatch = str.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*[0-9.]+\s*)?\)$/);
      if (rgbMatch) {
        r = Math.min(255, parseInt(rgbMatch[1], 10));
        g = Math.min(255, parseInt(rgbMatch[2], 10));
        b = Math.min(255, parseInt(rgbMatch[3], 10));
        return { r, g, b };
      }

      // HSL format
      let hslMatch = str.match(/^hsla?\(\s*(\d+)\s*,\s*(\d+)%\s*,\s*(\d+)%\s*(?:,\s*[0-9.]+\s*)?\)$/);
      if (hslMatch) {
        let h = parseInt(hslMatch[1], 10) / 360;
        let s = parseInt(hslMatch[2], 10) / 100;
        let l = parseInt(hslMatch[3], 10) / 100;

        if (s === 0) {
          r = g = b = l; // achromatic
        } else {
          const hue2rgb = (p, q, t) => {
            if (t < 0) t += 1;
            if (t > 1) t -= 1;
            if (t < 1/6) return p + (q - p) * 6 * t;
            if (t < 1/2) return q;
            if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
            return p;
          };
          let q = l < 0.5 ? l * (1 + s) : l + s - l * s;
          let p = 2 * l - q;
          r = hue2rgb(p, q, h + 1/3);
          g = hue2rgb(p, q, h);
          b = hue2rgb(p, q, h - 1/3);
        }
        return {
          r: Math.round(r * 255),
          g: Math.round(g * 255),
          b: Math.round(b * 255)
        };
      }

      return null;
    }

    function rgbToHex({ r, g, b }) {
      const toHex = (c) => {
        const hex = c.toString(16);
        return hex.length === 1 ? '0' + hex : hex;
      };
      return '#' + toHex(r) + toHex(g) + toHex(b);
    }

    function rgbToHsl({ r, g, b }) {
      r /= 255;
      g /= 255;
      b /= 255;
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      let h, s, l = (max + min) / 2;

      if (max === min) {
        h = s = 0; // achromatic
      } else {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
          case r: h = (g - b) / d + (g < b ? 6 : 0); break;
          case g: h = (b - r) / d + 2; break;
          case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
      }

      return {
        h: Math.round(h * 360),
        s: Math.round(s * 100),
        l: Math.round(l * 100)
      };
    }

    // Relative luminance calculation for WCAG contrast
    // Formula: L = 0.2126 * R + 0.7152 * G + 0.0722 * B
    function getLuminance({ r, g, b }) {
      const a = [r, g, b].map((v) => {
        v /= 255;
        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
      });
      return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
    }

    function getContrastRatio(lum1, lum2) {
      const bright = Math.max(lum1, lum2);
      const dark = Math.min(lum1, lum2);
      return (bright + 0.05) / (dark + 0.05);
    }

    function updateUI(rgb) {
      if (!rgb) {
        previewSwatch.style.background = 'transparent';
        hexVal.innerText = '-';
        rgbVal.innerText = '-';
        hslVal.innerText = '-';
        tailwindVal.innerText = '-';
        
        boxLight.style.backgroundColor = 'transparent';
        boxLight.style.color = 'inherit';
        boxDark.style.backgroundColor = 'transparent';
        boxDark.style.color = 'inherit';
        ratioBlack.innerText = '-';
        ratioWhite.innerText = '-';
        badgesBlack.innerHTML = '';
        badgesWhite.innerHTML = '';
        return;
      }

      const hex = rgbToHex(rgb);
      const hsl = rgbToHsl(rgb);

      // Update Swatches & native input
      previewSwatch.style.background = hex;
      colorNativePicker.value = hex;

      // Update output fields
      hexVal.innerText = hex.toUpperCase();
      rgbVal.innerText = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
      hslVal.innerText = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
      tailwindVal.innerText = `bg-[${hex}]`;

      // Update contrast cards background
      boxLight.style.backgroundColor = hex;
      boxLight.style.color = '#000000';
      boxDark.style.backgroundColor = hex;
      boxDark.style.color = '#ffffff';

      // Contrast ratios
      const bgLuminance = getLuminance(rgb);
      const blackLuminance = 0; // Black text luminance
      const whiteLuminance = 1; // White text luminance

      const contrastBlack = getContrastRatio(bgLuminance, blackLuminance);
      const contrastWhite = getContrastRatio(bgLuminance, whiteLuminance);

      ratioBlack.innerText = `${contrastBlack.toFixed(2)}:1`;
      ratioWhite.innerText = `${contrastWhite.toFixed(2)}:1`;

      // Render WCAG badges
      renderWcagBadges(contrastBlack, badgesBlack);
      renderWcagBadges(contrastWhite, badgesWhite);
    }

    function renderWcagBadges(ratio, container) {
      // normal text AA = 4.5, AAA = 7.0
      // large text AA = 3.0, AAA = 4.5
      const normalAA = ratio >= 4.5;
      const normalAAA = ratio >= 7.0;
      const largeAA = ratio >= 3.0;
      const largeAAA = ratio >= 4.5;

      container.innerHTML = `
        <div class="badge-status ${normalAA ? 'pass' : 'fail'}">
          Normal AA: ${normalAA ? 'PASS' : 'FAIL'}
        </div>
        <div class="badge-status ${normalAAA ? 'pass' : 'fail'}">
          Normal AAA: ${normalAAA ? 'PASS' : 'FAIL'}
        </div>
        <div class="badge-status ${largeAA ? 'pass' : 'fail'}">
          Large AA: ${largeAA ? 'PASS' : 'FAIL'}
        </div>
        <div class="badge-status ${largeAAA ? 'pass' : 'fail'}">
          Large AAA: ${largeAAA ? 'PASS' : 'FAIL'}
        </div>
      `;
    }

    function handleTextInput() {
      const rgb = parseToRgb(colorInput.value);
      updateUI(rgb);
    }

    function handlePickerInput() {
      const val = colorNativePicker.value;
      colorInput.value = val;
      const rgb = parseToRgb(val);
      updateUI(rgb);
    }

    // Set initial color values
    colorInput.value = input.trim() || '#6366f1';
    handleTextInput();

    // Event Listeners
    colorInput.addEventListener('input', handleTextInput);
    colorNativePicker.addEventListener('input', handlePickerInput);

    // Copy handlers
    container.querySelectorAll('.copy-small-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-target');
        const targetVal = container.querySelector(`#${targetId}`).innerText;
        if (!targetVal || targetVal === '-') return;

        const tempElement = document.createElement('textarea');
        tempElement.value = targetVal;
        document.body.appendChild(tempElement);
        tempElement.select();
        document.execCommand('copy');
        document.body.removeChild(tempElement);

        const origText = btn.innerText;
        btn.innerText = 'Copied!';
        btn.style.background = 'var(--color-emerald)';
        setTimeout(() => {
          btn.innerText = origText;
          btn.style.background = '';
        }, 1200);
      });
    });
  }
};
