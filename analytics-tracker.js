(() => {
  const endpoint = document.querySelector('meta[name="analytics-track-api"]')?.content
    || new URL('./api/analytics/track', location.href);
  const sessionKey = 'kiwineuron-analytics-session-v1';
  const visitorKey = 'kiwineuron-analytics-visitor-v1';
  const idPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
  const lastSeenKey = 'kiwineuron-analytics-last-seen-v1';
  const endedKey = 'kiwineuron-analytics-ended-v1';
  let chapter = null;
  let completedChapters = [];
  let knownCompleted;
  let sessionId;

  function getVisitorId() {
    try {
      const saved = localStorage.getItem(visitorKey);
      if (saved && idPattern.test(saved)) return saved;
      const created = crypto.randomUUID();
      localStorage.setItem(visitorKey, created);
      return created;
    } catch {
      return null;
    }
  }
  const visitorId = getVisitorId();

  function getSessionId() {
    try {
      const saved = sessionStorage.getItem(sessionKey);
      if (saved) return saved;
      const created = crypto.randomUUID();
      sessionStorage.setItem(sessionKey, created);
      return created;
    } catch {
      return crypto.randomUUID();
    }
  }
  sessionId = getSessionId();

  function rotateSession() {
    sessionId = crypto.randomUUID();
    completedChapters = [];
    knownCompleted = null;
    try {
      sessionStorage.setItem(sessionKey, sessionId);
      sessionStorage.removeItem(endedKey);
    } catch {}
  }

  function chapterFromRoute(route) {
    const match = /^(?:chapter-(\d+)|(?:everyday|practice)-(\d+)-\d+)$/.exec(route || '');
    const value = Number(match?.[1] || match?.[2]);
    return Number.isInteger(value) && value >= 1 && value <= 10 ? value : null;
  }

  function send(ended = false) {
    if (!ended && document.visibilityState !== 'visible') return Promise.resolve();
    const now = Date.now();
    if (!ended) {
      try {
        const lastSeen = Number(sessionStorage.getItem(lastSeenKey)) || 0;
        if (sessionStorage.getItem(endedKey) === '1' || (lastSeen && now - lastSeen > 90_000)) rotateSession();
        sessionStorage.setItem(lastSeenKey, String(now));
      } catch {}
    } else {
      try { sessionStorage.setItem(endedKey, '1'); } catch {}
    }
    return fetch(endpoint, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({sessionId, visitorId, chapter, completedChapters, ended}),
      keepalive: true,
      credentials: 'omit'
    }).catch(() => {});
  }

  function update(route, completed) {
    chapter = chapterFromRoute(route);
    const nextCompleted = [...new Set(Array.isArray(completed) ? completed : [])]
      .filter(value => Number.isInteger(value) && value >= 1 && value <= 10);
    if (knownCompleted) {
      for (const number of nextCompleted) if (!knownCompleted.has(number)) completedChapters.push(number);
    }
    knownCompleted = new Set(nextCompleted);
    void send();
  }

  window.kiwiAnalyticsTracker = {update};
  setInterval(() => void send(), 30_000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void send();
  });
  window.addEventListener('pagehide', () => void send(true));
  window.addEventListener('pageshow', () => void send());
  void send();
})();
