(() => {
  const endpoint = document.querySelector('meta[name="leaderboard-api"]')?.content
    || new URL('./api/leaderboard', location.href);
  const storageKey = 'kiwineuron-leaderboard-v1';
  const number = new Intl.NumberFormat();
  const usernamePattern = /^[A-Za-z0-9][A-Za-z0-9_-]{2,19}$/;

  function getProfile() {
    try {
      return JSON.parse(localStorage.getItem(storageKey) || 'null');
    } catch {
      return null;
    }
  }

  function saveProfile(profile) {
    if (profile) localStorage.setItem(storageKey, JSON.stringify(profile));
    else localStorage.removeItem(storageKey);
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
    // Keep even a fully completed course below the Worker's request size limit.
    const bits = new Uint8Array(50);
    for (const id of progress.practice) {
      const bit = id < 2000 ? id - 1000 : 100 + id - 2000;
      bits[bit >> 2] |= 1 << (bit % 4);
    }
    return {
      lessons: completedLessons(progress.legacy),
      practice: Array.from(bits, value => value.toString(16)).join('')
    };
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
        <form class="leaderboard-join">
          <label for="leaderboard-username">Public username</label>
          <div class="leaderboard-form-row">
            <input id="leaderboard-username" minlength="3" maxlength="20" required autocomplete="off" spellcheck="false" aria-describedby="leaderboard-username-help">
            <button type="submit">Join leaderboard</button>
          </div>
          <p id="leaderboard-username-help">Use 3–20 letters, numbers, hyphens or underscores. Pick a nickname you’re happy to share publicly.</p>
        </form>
        <div class="leaderboard-member" hidden>
          <p>Your entry is linked to this browser. You can remove it at any time.</p>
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
    const form = $('.leaderboard-join');
    const input = $('#leaderboard-username');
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
      form.hidden = Boolean(currentUser);
      member.hidden = !currentUser;
      if (mine) {
        const rank = mine.rank === null ? 'Finish a lesson to earn a rank.' : `Rank #${number.format(mine.rank)}.`;
        const localXP = getProgress().xp;
        score.textContent = `${mine.username} · ${number.format(mine.xp)} XP on the leaderboard. ${rank}`;
        if (mine.xp < localXP) score.textContent += ` ${number.format(localXP)} XP on this device.`;
      } else {
        const localXP = number.format(getProgress().xp);
        score.textContent = currentUser ? `${currentUser} · ${localXP} XP on this device`
          : `${localXP} XP on this device. Join to put your score on the leaderboard.`;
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

    form.addEventListener('submit', async event => {
      event.preventDefault();
      const username = input.value.trim();
      if (!usernamePattern.test(username)) {
        status.textContent = 'Use 3–20 letters, numbers, hyphens or underscores, starting with a letter or number.';
        return;
      }
      const button = form.querySelector('button[type="submit"]');
      button.disabled = true;
      status.textContent = '';
      try {
        const token = getProfile()?.token || crypto.randomUUID();
        saveProfile({token});
        const {mine} = await request({action: 'join', token, username, ...scorePayload(getProgress())});
        saveProfile({token, username: mine.username});
        renderProfile(mine);
        status.textContent = 'You’ve joined the global leaderboard.';
        await load(false);
      } catch (error) {
        status.textContent = error.status === 409 ? error.message
          : 'Couldn’t join the leaderboard. Check that this browser allows website storage, then try again.';
      } finally {
        button.disabled = false;
      }
    });

    leave.addEventListener('click', async () => {
      if (!confirm('Remove your public username and score from the leaderboard? Your lesson progress stays on this device.')) return;
      const profile = getProfile();
      if (!profile?.token) return;
      leave.disabled = true;
      try {
        await request({action: 'leave', token: profile.token});
        saveProfile(null);
        renderProfile(null);
        input.value = '';
        input.focus();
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

  window.kiwiLeaderboard = {mount, sync};
})();
