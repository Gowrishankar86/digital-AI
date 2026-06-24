// Unix Epoch Timestamp Converter Tool
export default {
  id: 'epoch',
  name: 'Epoch / Date Converter',
  icon: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  placeholder: 'Paste Epoch timestamp (seconds or ms) or click calendar to convert...',

  detect(input) {
    const trimmed = input.trim();
    if (!trimmed) return 0;
    
    // Check if it's a pure number between 8 and 20 digits
    const isNumeric = /^\d+$/.test(trimmed);
    if (!isNumeric) return 0;

    const num = parseInt(trimmed, 10);
    
    // Check bounds:
    // 100000000 (1973-03-03) to 10000000000000000
    // If it looks like a valid year range (between 1970 and 2100)
    // 10 digits represents seconds (approx 1970 to 2286)
    // 13 digits represents milliseconds (approx 1970 to 2286)
    if (trimmed.length >= 9 && trimmed.length <= 16) {
      return 0.95;
    }
    
    return 0.1;
  },

  render(input, container) {
    container.innerHTML = `
      <div class="tool-layout">
        <div class="epoch-grid">
          <!-- Convert Epoch to Date -->
          <div class="output-panel">
            <div class="panel-header">Epoch to Date</div>
            <div class="panel-body">
              <div class="form-group inline-group">
                <input type="text" id="epoch-input-val" class="input-text" placeholder="e.g. 1718873400">
                <button class="btn btn-primary" id="epoch-btn-now">Current Time</button>
              </div>
              <div class="detected-unit-badge" id="epoch-unit-badge">Unit: Seconds</div>
              
              <div class="epoch-results-table">
                <div class="result-row">
                  <span class="result-label">GMT / UTC</span>
                  <div class="result-value-container">
                    <span class="result-val code-text" id="epoch-utc-val">-</span>
                    <button class="copy-small-btn" data-target="epoch-utc-val">Copy</button>
                  </div>
                </div>
                <div class="result-row">
                  <span class="result-label">Your Local Time</span>
                  <div class="result-value-container">
                    <span class="result-val code-text" id="epoch-local-val">-</span>
                    <button class="copy-small-btn" data-target="epoch-local-val">Copy</button>
                  </div>
                </div>
                <div class="result-row">
                  <span class="result-label">ISO 8601</span>
                  <div class="result-value-container">
                    <span class="result-val code-text" id="epoch-iso-val">-</span>
                    <button class="copy-small-btn" data-target="epoch-iso-val">Copy</button>
                  </div>
                </div>
                <div class="result-row">
                  <span class="result-label">Relative Time</span>
                  <div class="result-value-container">
                    <span class="result-val highlight-text" id="epoch-relative-val">-</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Convert Date to Epoch -->
          <div class="output-panel">
            <div class="panel-header">Date to Epoch</div>
            <div class="panel-body">
              <div class="form-group">
                <label for="date-input-picker">Select Date & Time</label>
                <input type="datetime-local" id="date-input-picker" class="input-text">
              </div>
              
              <div class="epoch-results-table">
                <div class="result-row">
                  <span class="result-label">Seconds (10-digit)</span>
                  <div class="result-value-container">
                    <span class="result-val code-text" id="date-sec-val">-</span>
                    <button class="copy-small-btn" data-target="date-sec-val">Copy</button>
                  </div>
                </div>
                <div class="result-row">
                  <span class="result-label">Milliseconds (13-digit)</span>
                  <div class="result-value-container">
                    <span class="result-val code-text" id="date-ms-val">-</span>
                    <button class="copy-small-btn" data-target="date-ms-val">Copy</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    const epochInput = container.querySelector('#epoch-input-val');
    const nowBtn = container.querySelector('#epoch-btn-now');
    const unitBadge = container.querySelector('#epoch-unit-badge');

    const utcVal = container.querySelector('#epoch-utc-val');
    const localVal = container.querySelector('#epoch-local-val');
    const isoVal = container.querySelector('#epoch-iso-val');
    const relativeVal = container.querySelector('#epoch-relative-val');

    const datePicker = container.querySelector('#date-input-picker');
    const dateSecVal = container.querySelector('#date-sec-val');
    const dateMsVal = container.querySelector('#date-ms-val');

    // Setup initial date picker value
    const initDate = new Date();
    // Format to local ISO for datetime-local input (YYYY-MM-DDTHH:MM)
    const tzOffset = initDate.getTimezoneOffset() * 60000;
    const localISOTime = (new Date(initDate - tzOffset)).toISOString().slice(0, 16);
    datePicker.value = localISOTime;

    function getRelativeTime(timestampMs) {
      const now = Date.now();
      const diff = timestampMs - now;
      const absDiff = Math.abs(diff);

      const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

      if (absDiff < 60000) {
        return diff > 0 ? 'in a few seconds' : 'a few seconds ago';
      }
      
      const minutes = Math.floor(absDiff / 60000);
      if (minutes < 60) {
        return rtf.format(diff > 0 ? minutes : -minutes, 'minute');
      }

      const hours = Math.floor(minutes / 60);
      if (hours < 24) {
        return rtf.format(diff > 0 ? hours : -hours, 'hour');
      }

      const days = Math.floor(hours / 24);
      return rtf.format(diff > 0 ? days : -days, 'day');
    }

    function processEpoch() {
      const val = epochInput.value.trim();
      if (!val || isNaN(val)) {
        utcVal.innerText = '-';
        localVal.innerText = '-';
        isoVal.innerText = '-';
        relativeVal.innerText = '-';
        unitBadge.innerText = 'Unit: Unknown';
        unitBadge.className = 'detected-unit-badge badge-error';
        return;
      }

      const num = parseInt(val, 10);
      let date = null;
      let unit = '';

      // Determine units based on length
      if (val.length <= 10) {
        date = new Date(num * 1000);
        unit = 'Seconds (10 digits)';
      } else if (val.length <= 13) {
        date = new Date(num);
        unit = 'Milliseconds (13 digits)';
      } else if (val.length <= 16) {
        date = new Date(Math.floor(num / 1000));
        unit = 'Microseconds (16 digits)';
      } else {
        date = new Date(Math.floor(num / 1000000));
        unit = 'Nanoseconds (19 digits)';
      }

      unitBadge.innerText = `Unit: ${unit}`;
      unitBadge.className = 'detected-unit-badge badge-success';

      if (isNaN(date.getTime())) {
        utcVal.innerText = 'Invalid Date';
        localVal.innerText = 'Invalid Date';
        isoVal.innerText = 'Invalid Date';
        relativeVal.innerText = '-';
        return;
      }

      utcVal.innerText = date.toUTCString();
      localVal.innerText = date.toString();
      isoVal.innerText = date.toISOString();
      relativeVal.innerText = getRelativeTime(date.getTime());
    }

    function processDatePicker() {
      const val = datePicker.value;
      if (!val) {
        dateSecVal.innerText = '-';
        dateMsVal.innerText = '-';
        return;
      }

      const date = new Date(val);
      const ms = date.getTime();
      const sec = Math.floor(ms / 1000);

      dateSecVal.innerText = sec.toString();
      dateMsVal.innerText = ms.toString();
    }

    // Set initial input from navigation
    epochInput.value = input.trim() || Math.floor(Date.now() / 1000).toString();

    // Event Listeners
    epochInput.addEventListener('input', processEpoch);
    nowBtn.addEventListener('click', () => {
      epochInput.value = Math.floor(Date.now() / 1000).toString();
      processEpoch();
    });

    datePicker.addEventListener('input', processDatePicker);

    // Setup small copy buttons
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

    // Run initial renders
    processEpoch();
    processDatePicker();
  }
};
