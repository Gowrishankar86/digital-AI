// Cron Expression Parser & Explainer Tool
export default {
  id: 'cron',
  name: 'Cron Parser & Explainer',
  icon: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
  placeholder: 'Paste a Cron expression (e.g., */15 9-17 * * 1-5)...',

  detect(input) {
    const trimmed = input.trim();
    if (!trimmed) return 0;
    
    // A standard cron has 5 fields separated by spaces
    const parts = trimmed.split(/\s+/);
    if (parts.length === 5) {
      // Basic check if they look like cron tokens
      const cronTokenRegex = /^([0-9*,/\-]+|JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC|SUN|MON|TUE|WED|THU|FRI|SAT)+$/i;
      const allMatch = parts.every(part => cronTokenRegex.test(part));
      if (allMatch) return 0.95;
    }
    return 0;
  },

  render(input, container) {
    container.innerHTML = `
      <div class="tool-layout">
        <div class="cron-grid">
          <!-- Parser Input & Visual breakdown -->
          <div class="output-panel">
            <div class="panel-header">Cron Expression Explainer</div>
            <div class="panel-body">
              <div class="form-group inline-group">
                <input type="text" id="cron-input-val" class="input-text code-text font-lg" placeholder="* * * * *">
                <button class="btn btn-primary" id="cron-btn-parse">Parse</button>
              </div>

              <!-- Cron Description -->
              <div class="cron-description-card" id="cron-summary-desc">
                Please enter a valid cron expression.
              </div>

              <!-- Cron Table -->
              <div class="cron-table-container">
                <table class="cron-table">
                  <thead>
                    <tr>
                      <th>Field</th>
                      <th>Syntax</th>
                      <th>Explanation</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>Minute</strong> (0-59)</td>
                      <td class="code-text" id="cron-syntax-min">-</td>
                      <td id="cron-desc-min">-</td>
                    </tr>
                    <tr>
                      <td><strong>Hour</strong> (0-23)</td>
                      <td class="code-text" id="cron-syntax-hour">-</td>
                      <td id="cron-desc-hour">-</td>
                    </tr>
                    <tr>
                      <td><strong>Day of Month</strong> (1-31)</td>
                      <td class="code-text" id="cron-syntax-dom">-</td>
                      <td id="cron-desc-dom">-</td>
                    </tr>
                    <tr>
                      <td><strong>Month</strong> (1-12)</td>
                      <td class="code-text" id="cron-syntax-month">-</td>
                      <td id="cron-desc-month">-</td>
                    </tr>
                    <tr>
                      <td><strong>Day of Week</strong> (0-6)</td>
                      <td class="code-text" id="cron-syntax-dow">-</td>
                      <td id="cron-desc-dow">-</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <!-- Execution Schedule -->
          <div class="output-panel">
            <div class="panel-header">Next 5 Scheduled Runs</div>
            <div class="panel-body">
              <ul class="schedule-list" id="cron-schedule-list">
                <li class="empty-schedule">Enter a valid cron to compute dates.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    `;

    const cronInput = container.querySelector('#cron-input-val');
    const parseBtn = container.querySelector('#cron-btn-parse');
    const summaryDesc = container.querySelector('#cron-summary-desc');

    const syntaxMin = container.querySelector('#cron-syntax-min');
    const syntaxHour = container.querySelector('#cron-syntax-hour');
    const syntaxDom = container.querySelector('#cron-syntax-dom');
    const syntaxMonth = container.querySelector('#cron-syntax-month');
    const syntaxDow = container.querySelector('#cron-syntax-dow');

    const descMin = container.querySelector('#cron-desc-min');
    const descHour = container.querySelector('#cron-desc-hour');
    const descDom = container.querySelector('#cron-desc-dom');
    const descMonth = container.querySelector('#cron-desc-month');
    const descDow = container.querySelector('#cron-desc-dow');

    const scheduleList = container.querySelector('#cron-schedule-list');

    const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']; // 7 is also Sunday

    // Parse cron fields into lists of valid integer values
    function parseCronField(expression, minVal, maxVal, nameMapping = null) {
      if (expression === '*') {
        return { all: true, values: [] };
      }

      const values = [];
      const parts = expression.split(',');

      for (const part of parts) {
        let step = 1;
        let subPart = part;

        // Check for step value (e.g. */5 or 1-10/2)
        if (part.includes('/')) {
          const slashIndex = part.indexOf('/');
          step = parseInt(part.substring(slashIndex + 1), 10);
          subPart = part.substring(0, slashIndex);
        }

        if (subPart === '*') {
          for (let i = minVal; i <= maxVal; i += step) {
            values.push(i);
          }
        } else if (subPart.includes('-')) {
          const rangeParts = subPart.split('-');
          let start = resolveValue(rangeParts[0], nameMapping);
          let end = resolveValue(rangeParts[1], nameMapping);

          if (isNaN(start) || isNaN(end)) return null;

          for (let i = start; i <= end; i += step) {
            values.push(i);
          }
        } else {
          const val = resolveValue(subPart, nameMapping);
          if (isNaN(val)) return null;

          if (step > 1) {
            for (let i = val; i <= maxVal; i += step) {
              values.push(i);
            }
          } else {
            values.push(val);
          }
        }
      }

      // Remove duplicates and sort
      const uniqueValues = [...new Set(values)].sort((a, b) => a - b);
      // Validate values
      const valid = uniqueValues.every(v => v >= minVal && v <= maxVal);
      if (!valid || uniqueValues.length === 0) return null;

      return { all: false, values: uniqueValues };
    }

    function resolveValue(valStr, nameMapping) {
      const parsedInt = parseInt(valStr, 10);
      if (!isNaN(parsedInt)) return parsedInt;

      if (nameMapping) {
        const index = nameMapping.indexOf(valStr.toUpperCase());
        if (index !== -1) return index;
      }
      return NaN;
    }

    function generateFieldDescription(expr, min, max, label, names = null) {
      if (expr === '*') return `Every ${label.toLowerCase()}`;
      if (expr.startsWith('*/')) {
        const step = expr.substring(2);
        return `Every ${step} ${label.toLowerCase()}s`;
      }
      if (expr.includes('-') && !expr.includes(',')) {
        const range = expr.split('-');
        return `Between ${translateVal(range[0], names)} and ${translateVal(range[1], names)}`;
      }
      if (expr.includes(',')) {
        const items = expr.split(',').map(item => translateVal(item, names));
        return `On ${items.join(', ')}`;
      }
      return `At ${translateVal(expr, names)}`;
    }

    function translateVal(val, names) {
      if (names) {
        const idx = parseInt(val, 10);
        if (!isNaN(idx) && names[idx]) return names[idx];
      }
      return val;
    }

    function matchField(value, parsedField) {
      if (parsedField.all) return true;
      return parsedField.values.includes(value);
    }

    function getNextDates(parsedCron, limit = 5) {
      const dates = [];
      const now = new Date();
      // Reset seconds and milliseconds to ensure accuracy
      let current = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), now.getMinutes() + 1, 0, 0);

      // Max search safety to avoid locking the UI (approx 1 year check)
      const maxSearchMinutes = 525600; 
      let count = 0;

      while (dates.length < limit && count < maxSearchMinutes) {
        const min = current.getMinutes();
        const hour = current.getHours();
        const dom = current.getDate();
        const month = current.getMonth() + 1; // JS months are 0-11
        let dow = current.getDay(); // 0 is Sunday

        if (
          matchField(min, parsedCron.min) &&
          matchField(hour, parsedCron.hour) &&
          matchField(dom, parsedCron.dom) &&
          matchField(month, parsedCron.month) &&
          (matchField(dow, parsedCron.dow) || (dow === 0 && matchField(7, parsedCron.dow)))
        ) {
          dates.push(new Date(current));
        }

        // Increment by 1 minute
        current.setMinutes(current.getMinutes() + 1);
        count++;
      }

      return dates;
    }

    function parseCron() {
      const expr = cronInput.value.trim();
      const parts = expr.split(/\s+/);

      if (parts.length !== 5) {
        summaryDesc.innerText = 'Error: A cron expression must have exactly 5 fields.';
        summaryDesc.className = 'cron-description-card card-error';
        scheduleList.innerHTML = '<li class="empty-schedule">Unable to parse cron.</li>';
        clearTable();
        return;
      }

      // Syntax table fills
      syntaxMin.innerText = parts[0];
      syntaxHour.innerText = parts[1];
      syntaxDom.innerText = parts[2];
      syntaxMonth.innerText = parts[3];
      syntaxDow.innerText = parts[4];

      // Parse fields
      const parsedMin = parseCronField(parts[0], 0, 59);
      const parsedHour = parseCronField(parts[1], 0, 23);
      const parsedDom = parseCronField(parts[2], 1, 31);
      const parsedMonth = parseCronField(parts[3], 1, 12, MONTHS);
      const parsedDow = parseCronField(parts[4], 0, 7, WEEKDAYS); // 0 or 7 is Sunday

      if (!parsedMin || !parsedHour || !parsedDom || !parsedMonth || !parsedDow) {
        summaryDesc.innerText = 'Error: Invalid cron expression values or ranges.';
        summaryDesc.className = 'cron-description-card card-error';
        scheduleList.innerHTML = '<li class="empty-schedule">Invalid cron schedule.</li>';
        return;
      }

      // Explanations
      descMin.innerText = generateFieldDescription(parts[0], 0, 59, 'Minute');
      descHour.innerText = generateFieldDescription(parts[1], 0, 23, 'Hour');
      descDom.innerText = generateFieldDescription(parts[2], 1, 31, 'Day of Month');
      descMonth.innerText = generateFieldDescription(parts[3], 1, 12, 'Month', MONTHS);
      descDow.innerText = generateFieldDescription(parts[4], 0, 7, 'Day of Week', WEEKDAYS);

      // Plain English Description Summary
      const summaryString = makeSummaryDescription(parts);
      summaryDesc.innerHTML = `➔ <strong>${summaryString}</strong>`;
      summaryDesc.className = 'cron-description-card card-success';

      // Next 5 executions
      const parsedCron = { min: parsedMin, hour: parsedHour, dom: parsedDom, month: parsedMonth, dow: parsedDow };
      const nextDates = getNextDates(parsedCron);

      if (nextDates.length === 0) {
        scheduleList.innerHTML = '<li class="empty-schedule">No execution scheduled in the next 12 months.</li>';
      } else {
        scheduleList.innerHTML = nextDates.map(date => {
          return `
            <li class="schedule-item">
              <span class="schedule-date">${date.toLocaleString()}</span>
              <span class="schedule-rel">${getRelativeTime(date.getTime())}</span>
            </li>
          `;
        }).join('');
      }
    }

    function getRelativeTime(timestampMs) {
      const now = Date.now();
      const diff = timestampMs - now;
      const absDiff = Math.abs(diff);

      const minutes = Math.floor(absDiff / 60000);
      if (minutes < 60) return `in ${minutes} min`;
      const hours = Math.floor(minutes / 60);
      if (hours < 24) return `in ${hours} hours`;
      const days = Math.floor(hours / 24);
      return `in ${days} days`;
    }

    function makeSummaryDescription(parts) {
      const [m, h, dom, mon, dow] = parts;
      
      let desc = 'Runs ';

      // Simple translations for standard cases
      if (m === '*' && h === '*' && dom === '*' && mon === '*' && dow === '*') {
        return 'Runs every minute of every day.';
      }

      if (m === '0' && h === '0' && dom === '*' && mon === '*' && dow === '*') {
        return 'Runs daily at midnight.';
      }

      // Minutes & Hours
      if (m === '0' && h.match(/^\d+$/)) {
        desc += `at ${h}:00`;
      } else if (m.match(/^\d+$/) && h.match(/^\d+$/)) {
        const padM = m.padStart(2, '0');
        const padH = h.padStart(2, '0');
        desc += `at ${padH}:${padM}`;
      } else {
        const mDesc = generateFieldDescription(m, 0, 59, 'Minute');
        const hDesc = generateFieldDescription(h, 0, 23, 'Hour');
        desc += `${mDesc.toLowerCase()} of ${hDesc.toLowerCase()}`;
      }

      // Days & Weekdays
      if (dom !== '*' || dow !== '*') {
        if (dom !== '*' && dow === '*') {
          desc += `, on ${generateFieldDescription(dom, 1, 31, 'Day of Month').toLowerCase()}`;
        } else if (dom === '*' && dow !== '*') {
          desc += `, on ${generateFieldDescription(dow, 0, 7, 'Day of Week', WEEKDAYS).toLowerCase()}`;
        } else {
          desc += `, on ${generateFieldDescription(dom, 1, 31, 'Day of Month').toLowerCase()} and ${generateFieldDescription(dow, 0, 7, 'Day of Week', WEEKDAYS).toLowerCase()}`;
        }
      }

      // Months
      if (mon !== '*') {
        desc += `, in ${generateFieldDescription(mon, 1, 12, 'Month', MONTHS).toLowerCase()}`;
      }

      return desc + '.';
    }

    function clearTable() {
      syntaxMin.innerText = '-';
      syntaxHour.innerText = '-';
      syntaxDom.innerText = '-';
      syntaxMonth.innerText = '-';
      syntaxDow.innerText = '-';
      descMin.innerText = '-';
      descHour.innerText = '-';
      descDom.innerText = '-';
      descMonth.innerText = '-';
      descDow.innerText = '-';
    }

    // Set initial input
    cronInput.value = input.trim() || '*/15 9-17 * * 1-5';
    parseCron();

    // Event listeners
    parseBtn.addEventListener('click', parseCron);
    cronInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') parseCron();
    });
  }
};
