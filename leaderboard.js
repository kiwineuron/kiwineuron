(() => {
  const endpoint = document.querySelector('meta[name="leaderboard-api"]')?.content
    || new URL('./api/leaderboard', location.href);
  const storageKey = 'kiwineuron-leaderboard-v1';
  const number = new Intl.NumberFormat();
  const usernamePattern = /^[A-Za-z0-9][A-Za-z0-9_-]{2,19}$/;
  let onboardingNode = null;

  function getProfile() {
    try {
      return JSON.parse(localStorage.getItem(storageKey) || 'null');
    } catch {
      return null;
    }
  }

  function saveProfile(profile) {
    try {
      if (profile) localStorage.setItem(storageKey, JSON.stringify(profile));
      else localStorage.removeItem(storageKey);
      return true;
    } catch {
      return false;
    }
  }

  async function request(payload) {
    const response = await fetch(endpoint, payload ? {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      credentials: 'omit',
      body: JSON.stringify(payload)
    } : {cache: 'no-store', credentials: 'omit'});
    const data = await response.json();
    if (!response.ok) throw Object.assign(new Error(data.error || 'Request failed'), {status: response.status});
    return data;
  }

  function completedLessons(progress) {
    return [...new Set(progress.filter(id => Number.isInteger(id) && id >= 0 && id < 6))];
  }

  function scorePayload(progress) {
    return {
      lessons: completedLessons(progress.legacy),
      practice: progress.practice
    };
  }

  function requireProfile(getProgress, app) {
    if (getProfile()?.username || onboardingNode) return;
    const overlay = document.createElement('div');
    overlay.className = 'leaderboard-onboarding-backdrop';
    overlay.innerHTML = `<section class="leaderboard-onboarding" role="dialog" aria-modal="true" aria-labelledby="leaderboard-onboarding-title" aria-describedby="leaderboard-onboarding-copy">
      <p class="eyebrow">ONE QUICK SETUP</p>
      <h1 id="leaderboard-onboarding-title">Choose your leaderboard name</h1>
      <p id="leaderboard-onboarding-copy">Your nickname and XP will appear publicly on KiwiNeuron’s global leaderboard. Use a nickname you’re happy to share, not your full name.</p>
      <form class="leaderboard-onboarding-form">
        <label for="leaderboard-onboarding-name">Public nickname</label>
        <input id="leaderboard-onboarding-name" name="username" minlength="3" maxlength="20" pattern="[A-Za-z0-9][A-Za-z0-9_-]{2,19}" required autocomplete="nickname" spellcheck="false" aria-describedby="leaderboard-onboarding-help">
        <p id="leaderboard-onboarding-help">3–20 letters, numbers, hyphens or underscores. Start with a letter or number.</p>
        <p class="leaderboard-onboarding-status" role="status" aria-live="polite"></p>
        <button type="submit">Continue to KiwiNeuron</button>
      </form>
    </section>`;
    onboardingNode = overlay;
    document.body.append(overlay);
    app.inert = true;
    const header = document.querySelector('body > header');
    if (header) header.inert = true;
    const form = overlay.querySelector('form');
    const input = overlay.querySelector('input');
    const status = overlay.querySelector('.leaderboard-onboarding-status');
    input.focus();
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const username = input.value.trim();
      if (!usernamePattern.test(username)) {
        status.textContent = 'Use 3–20 letters, numbers, hyphens or underscores, starting with a letter or number.';
        input.focus();
        return;
      }
      const button = form.querySelector('button[type="submit"]');
      button.disabled = true;
      status.textContent = 'Adding your nickname…';
      const token = getProfile()?.token || crypto.randomUUID();
      if (!saveProfile({token})) {
        status.textContent = 'Allow website storage in this browser to save your leaderboard entry.';
        button.disabled = false;
        return;
      }
      try {
        const {mine} = await request({action: 'join', token, username, ...scorePayload(getProgress())});
        if (!saveProfile({token, username: mine.username})) {
          status.textContent = 'Your entry was created, but this browser could not save it. Allow website storage, then reload and choose the same nickname.';
          button.disabled = false;
          return;
        }
        app.inert = false;
        if (header) header.inert = false;
        overlay.remove();
        onboardingNode = null;
        void sync(getProgress()).catch(() => {});
      } catch (error) {
        status.textContent = error.status === 409 ? error.message : 'Couldn’t save your nickname. Check your connection and try again.';
        button.disabled = false;
        input.focus();
      }
    });
    overlay.addEventListener('keydown', event => {
      if (event.key === 'Escape') event.preventDefault();
    });
  }

  async function sync(progress) {
    const profile = getProfile();
    if (!profile?.token || !profile.username) return null;
    try {
      const {mine} = await request({action: 'sync', token: profile.token, ...scorePayload(progress)});
      return mine;
    } catch (error) {
      if (error.status === 404 && getProfile()?.token === profile.token) {
        saveProfile(null);
        return null;
      }
      throw error;
    }
  }

  function mount(app, getProgress) {
    app.innerHTML = `<section class="leaderboard" aria-labelledby="leaderboard-title">
      <div class="leaderboard-heading">
        <h1 id="leaderboard-title">Global leaderboard</h1>
        <p>See how your XP compares with other KiwiNeuron learners.</p>
      </div>
      <section class="card leaderboard-profile" aria-labelledby="leaderboard-profile-title">
        <div>
          <h2 id="leaderboard-profile-title">Your ranking</h2>
          <p class="leaderboard-your-score"></p>
        </div>
        <p class="leaderboard-auto-note">Learners are added automatically when they first open KiwiNeuron.</p>
        <div class="leaderboard-member" hidden>
          <p>Your public nickname is linked to this browser.</p>
          <button type="button" class="leaderboard-leave">Leave leaderboard</button>
        </div>
        <p class="leaderboard-profile-status" role="status"></p>
      </section>
      <section class="card leaderboard-results" aria-labelledby="leaderboard-results-title">
        <div class="leaderboard-results-heading">
          <h2 id="leaderboard-results-title">Top 20 learners</h2>
          <button type="button" class="leaderboard-refresh">Refresh rankings</button>
        </div>
        <p class="leaderboard-results-status" role="status">Loading rankings…</p>
        <table hidden>
          <thead><tr><th scope="col">Rank</th><th scope="col">Username</th><th scope="col">Total XP</th></tr></thead>
          <tbody></tbody>
        </table>
      </section>
    </section>`;
    const page = app.querySelector('.leaderboard');
    const $ = selector => page.querySelector(selector);
    const member = $('.leaderboard-member');
    const score = $('.leaderboard-your-score');
    const status = $('.leaderboard-profile-status');
    const resultsStatus = $('.leaderboard-results-status');
    const table = $('table');
    const body = $('tbody');
    const refresh = $('.leaderboard-refresh');
    const leave = $('.leaderboard-leave');
    let currentUser = getProfile()?.username;

    function renderProfile(mine) {
      currentUser = mine?.username || getProfile()?.username;
      member.hidden = !currentUser;
      if (mine) {
        const rank = mine.rank === null ? 'Finish a lesson to earn a rank.' : `Rank #${number.format(mine.rank)}.`;
        const localXP = getProgress().xp;
        score.textContent = `${mine.username} · ${number.format(mine.xp)} XP on the leaderboard. ${rank}`;
        if (mine.xp < localXP) score.textContent += ` ${number.format(localXP)} XP on this device.`;
      } else {
        const localXP = number.format(getProgress().xp);
        score.textContent = currentUser ? `${currentUser} · ${localXP} XP on this device`
          : `${localXP} XP on this device. Choose your public nickname when KiwiNeuron prompts you.`;
      }
    }

    function renderLeaders(leaders) {
      body.replaceChildren();
      for (const {rank, username, xp} of leaders) {
        const row = document.createElement('tr');
        if (username === currentUser) row.className = 'leaderboard-you';
        for (const text of [`#${number.format(rank)}`, username === currentUser ? `${username} (you)` : username, `${number.format(xp)} XP`]) {
          const cell = row.insertCell();
          cell.textContent = text;
        }
        body.append(row);
      }
      table.hidden = leaders.length === 0;
      resultsStatus.textContent = leaders.length ? '' : 'No scores yet. Try your first lesson to start earning XP.';
    }

    async function load(shouldSync = true) {
      refresh.disabled = true;
      try {
        if (shouldSync && currentUser) {
          try {
            renderProfile(await sync(getProgress()));
            status.textContent = '';
          } catch {
            status.textContent = 'Couldn’t sync your XP. Try Refresh rankings.';
          }
        }
        const {leaders} = await request();
        renderLeaders(leaders);
      } catch {
        resultsStatus.textContent = 'Rankings are unavailable. Try refreshing in a moment.';
      } finally {
        refresh.disabled = false;
      }
    }

    leave.addEventListener('click', async () => {
      if (!confirm('Remove your public username and score from the leaderboard? Your lesson progress stays on this device.')) return;
      const profile = getProfile();
      if (!profile?.token) return;
      leave.disabled = true;
      try {
        await request({action: 'leave', token: profile.token});
        saveProfile(null);
        renderProfile(null);
        status.textContent = 'Your entry was removed.';
        await load(false);
      } catch {
        status.textContent = 'Couldn’t remove your entry. Try again.';
      } finally {
        leave.disabled = false;
      }
    });

    refresh.addEventListener('click', () => void load());
    renderProfile(null);
    void load();
  }

  window.kiwiLeaderboard = {mount, sync, requireProfile};
})();
