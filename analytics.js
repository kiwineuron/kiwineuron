(() => {
  const endpoint = document.querySelector('meta[name="analytics-api"]')?.content
    || new URL('./api/analytics/summary', location.href);
  const keyStorage = 'kiwineuron-analytics-session-key';
  const countFormat = new Intl.NumberFormat();
  const countryNames = new Intl.DisplayNames(['en'], {type: 'region'});

  async function request(key) {
    const response = await fetch(endpoint, {
      cache: 'no-store',
      credentials: 'omit',
      headers: {Authorization: `Bearer ${key}`}
    });
    const data = await response.json();
    if (!response.ok) throw Object.assign(new Error(data.error || 'Unable to load analytics'), {status: response.status});
    return data;
  }

  function duration(seconds) {
    const total = Math.max(0, Math.round(Number(seconds) || 0));
    if (total < 60) return `${total}s`;
    const minutes = Math.floor(total / 60);
    const remainder = total % 60;
    if (minutes < 60) return `${minutes}m ${remainder}s`;
    return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
  }

  function countryName(code) {
    if (code === 'ZZ') return 'Unknown';
    try { return countryNames.of(code) || code; } catch { return code; }
  }
  const valuesTotal = values => values.reduce((sum, value) => sum + value, 0);

  function mount(app) {
    app.innerHTML = `<section class="analytics-page" aria-labelledby="analytics-title">
      <header class="analytics-heading">
        <div><p class="eyebrow">OWNER VIEW · AUTO-REFRESHES EVERY 30 SECONDS</p><h1 id="analytics-title">Website statistics</h1></div>
        <a href="#home">Back to site</a>
      </header>
      <form class="card analytics-login">
        <h2>Owner access</h2>
        <p>Enter your private analytics key to view aggregate website statistics.</p>
        <label for="analytics-key">Access key</label>
        <div class="analytics-login-row"><input id="analytics-key" type="password" autocomplete="current-password" required><button type="submit">Open dashboard</button></div>
        <p class="analytics-login-status" role="status"></p>
      </form>
      <section class="analytics-dashboard" hidden aria-live="polite">
        <div class="analytics-toolbar"><p class="analytics-updated"></p><div><button type="button" class="analytics-refresh">Refresh now</button> <button type="button" class="analytics-lock">Lock dashboard</button></div></div>
        <div class="analytics-summary-grid"></div>
        <section class="card analytics-section"><h2>Traffic and learning by country</h2><p class="muted">Page loads are all-time. Sessions, estimated unique browsers, stay time and chapter progress are tracked from the analytics launch date.</p><div class="analytics-table-wrap"><table><thead><tr><th>Country</th><th>Page loads</th><th>Sessions · 30 days</th><th>Unique browsers · 30 days</th><th>Average stay</th><th>Chapters finished</th><th>Avg chapters/session</th></tr></thead><tbody class="analytics-countries"></tbody></table></div></section>
        <div class="analytics-detail-grid">
          <section class="card analytics-section"><h2>Chapters finished</h2><p class="muted">Unique chapter completions over the last 30 days.</p><ol class="analytics-chapter-list"></ol></section>
          <section class="card analytics-section"><h2>Completed before leaving</h2><p class="muted">Sessions grouped by how many full chapters were completed.</p><div class="analytics-table-wrap"><table><thead><tr><th>Chapters completed</th><th>Sessions · 30 days</th></tr></thead><tbody class="analytics-dropoff"></tbody></table></div></section>
        </div>
        <section class="card analytics-section"><h2>Completed before leaving · by country</h2><p class="muted">Each row is a country; the columns count sessions ending after 0–10 completed chapters.</p><div class="analytics-table-wrap"><table><thead class="analytics-country-dropoff-head"></thead><tbody class="analytics-country-dropoff"></tbody></table></div></section>
        <p class="analytics-source muted">Unique browsers are estimated with a random first-party browser ID over the last 30 days; they are not a count of verified people. One person using multiple browsers or devices can count more than once, and a shared browser counts once. Country is estimated by Cloudflare. No names or IP addresses are stored in these analytics.</p>
      </section>
    </section>`;
    const login = app.querySelector('.analytics-login');
    const input = app.querySelector('#analytics-key');
    const loginStatus = app.querySelector('.analytics-login-status');
    const dashboard = app.querySelector('.analytics-dashboard');
    const summaryGrid = app.querySelector('.analytics-summary-grid');
    const countries = app.querySelector('.analytics-countries');
    const chapters = app.querySelector('.analytics-chapter-list');
    const dropoff = app.querySelector('.analytics-dropoff');
    const countryDropoffHead = app.querySelector('.analytics-country-dropoff-head');
    const countryDropoff = app.querySelector('.analytics-country-dropoff');
    const updated = app.querySelector('.analytics-updated');
    let currentKey = '';
    let refreshTimer;

    function fillRows(tbody, rows, renderRow) {
      tbody.replaceChildren();
      for (const item of rows) {
        const row = document.createElement('tr');
        for (const value of renderRow(item)) {
          const cell = document.createElement('td');
          cell.textContent = value;
          row.append(cell);
        }
        tbody.append(row);
      }
    }

    function renderData(data) {
      summaryGrid.replaceChildren();
      const summaries = [
        ['Live now', countFormat.format(data.activeNow)],
        ['Page loads · all time', countFormat.format(data.totalPageLoads)],
        ['Sessions · 30 days', countFormat.format(data.totalSessions)],
        ['Unique browsers · 30 days', countFormat.format(data.totalUniqueVisitors)],
        ['Average stay · 30 days', duration(data.averageStaySeconds)],
        ['Chapters finished · 30 days', countFormat.format(data.totalChapterCompletions)]
      ];
      for (const [label, value] of summaries) {
        const card = document.createElement('article');
        card.className = 'card analytics-stat';
        const title = document.createElement('p');
        title.textContent = label;
        const number = document.createElement('strong');
        number.textContent = value;
        card.append(title, number);
        summaryGrid.append(card);
      }

      const byCountry = [...data.countries].sort((a, b) => b.pageLoads - a.pageLoads || b.sessions - a.sessions);
      fillRows(countries, byCountry, row => [countryName(row.country), countFormat.format(row.pageLoads), countFormat.format(row.sessions), countFormat.format(row.uniqueVisitors), duration(row.averageStaySeconds), countFormat.format(row.chapterCompletions), row.sessions ? (row.chapterCompletions / row.sessions).toFixed(2) : '—']);
      chapters.replaceChildren();
      for (const item of data.chapterCompletionsByChapter) {
        const line = document.createElement('li');
        line.textContent = `Chapter ${item.chapter}: ${countFormat.format(item.completions)} completions`;
        chapters.append(line);
      }
      if (!data.chapterCompletionsByChapter.length) chapters.textContent = 'No chapter completions recorded yet.';
      fillRows(dropoff, data.sessionsByCompletedChapters, row => [`${row.completedChapters} ${row.completedChapters === 1 ? 'chapter' : 'chapters'}`, countFormat.format(row.sessions)]);
      const header = document.createElement('tr');
      for (const label of ['Country', ...Array.from({length: 11}, (_, number) => String(number))]) {
        const cell = document.createElement('th');
        cell.textContent = label;
        header.append(cell);
      }
      countryDropoffHead.replaceChildren(header);
      countryDropoff.replaceChildren();
      const matrices = new Map();
      for (const row of data.sessionsByCompletedChaptersByCountry) {
        if (!matrices.has(row.country)) matrices.set(row.country, Array(11).fill(0));
        matrices.get(row.country)[row.completedChapters] = row.sessions;
      }
      for (const [country, values] of [...matrices.entries()].sort((a, b) => valuesTotal(b[1]) - valuesTotal(a[1]))) {
        const row = document.createElement('tr');
        for (const value of [countryName(country), ...values.map(number => countFormat.format(number))]) {
          const cell = document.createElement('td');
          cell.textContent = value;
          row.append(cell);
        }
        countryDropoff.append(row);
      }
      if (!matrices.size) {
        const row = document.createElement('tr');
        const cell = document.createElement('td');
        cell.colSpan = 12;
        cell.textContent = 'No finished sessions recorded yet.';
        row.append(cell);
        countryDropoff.append(row);
      }
      if (data.updatedAt) updated.textContent = `Last updated ${new Date(data.updatedAt).toLocaleTimeString()}`;
    }

    async function load() {
      try {
        const data = await request(currentKey);
        renderData(data);
        loginStatus.textContent = '';
      } catch (error) {
        if (error.status === 401) {
          sessionStorage.removeItem(keyStorage);
          currentKey = '';
          dashboard.hidden = true;
          login.hidden = false;
          loginStatus.textContent = 'That access key was not accepted. Please try again.';
          clearInterval(refreshTimer);
        } else {
          updated.textContent = 'Could not refresh the dashboard. Retrying in 30 seconds.';
        }
      }
    }

    async function open(key) {
      currentKey = key;
      loginStatus.textContent = 'Loading statistics…';
      try {
        const data = await request(key);
        sessionStorage.setItem(keyStorage, key);
        login.hidden = true;
        dashboard.hidden = false;
        loginStatus.textContent = '';
        renderData(data);
        clearInterval(refreshTimer);
        refreshTimer = setInterval(() => void load(), 30_000);
      } catch (error) {
        loginStatus.textContent = error.status === 401 ? 'That access key was not accepted.' : 'The dashboard is unavailable. Try again shortly.';
      }
    }

    login.addEventListener('submit', event => {
      event.preventDefault();
      if (login.reportValidity()) void open(input.value.trim());
    });
    app.querySelector('.analytics-refresh').addEventListener('click', () => void load());
    app.querySelector('.analytics-lock').addEventListener('click', () => {
      sessionStorage.removeItem(keyStorage);
      currentKey = '';
      clearInterval(refreshTimer);
      dashboard.hidden = true;
      login.hidden = false;
      input.value = '';
      loginStatus.textContent = 'Dashboard locked.';
      input.focus();
    });
    const savedKey = sessionStorage.getItem(keyStorage);
    if (savedKey) void open(savedKey);
  }

  window.kiwiAnalyticsDashboard = {mount};
})();
