(() => {
  const endpoint = document.querySelector('meta[name="reviews-api"]')?.content
    || new URL('./api/reviews', location.href);
  const formatter = new Intl.DateTimeFormat(undefined, {dateStyle: 'medium'});
  const hiddenReviewIds = new Set(['d440bd6b-b6ce-436f-89ae-a4171b6ff196']);

  async function request(payload) {
    const response = await fetch(endpoint, payload ? {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      credentials: 'omit',
      body: JSON.stringify(payload)
    } : {cache: 'no-store', credentials: 'omit'});
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Request failed');
    return data;
  }

  function mount(app) {
    app.innerHTML = `<section class="reviews-page" aria-labelledby="reviews-title">
      <div class="reviews-heading">
        <p class="eyebrow">COMMUNITY</p>
        <h1 id="reviews-title">Learner reviews</h1>
        <p>Share what you think of KiwiNeuron. Reviews are public; your name is optional.</p>
      </div>
      <form class="card reviews-form">
        <h2>Leave a review</h2>
        <fieldset class="reviews-rating">
          <legend>Your rating</legend>
          <div class="reviews-stars-input">
            ${[1,2,3,4,5].map(value => `<label><input type="radio" name="rating" value="${value}" required><span aria-hidden="true">★</span><span class="reviews-sr-only">${value} ${value === 1 ? 'star' : 'stars'}</span></label>`).join('')}
          </div>
        </fieldset>
        <label class="reviews-label" for="review-comment">Your review</label>
        <textarea id="review-comment" name="comment" rows="5" maxlength="500" placeholder="Write a short paragraph about your experience." required></textarea>
        <label class="reviews-label" for="review-name">Name <span>(optional)</span></label>
        <input id="review-name" name="name" maxlength="40" autocomplete="name" placeholder="Leave blank to post as Anonymous">
        <div class="reviews-actions"><button type="submit">Post review</button><p class="reviews-status" role="status" aria-live="polite"></p></div>
      </form>
      <section class="reviews-list-section" aria-labelledby="reviews-list-title">
        <div class="reviews-list-heading"><h2 id="reviews-list-title">Recent reviews</h2><button class="reviews-refresh" type="button">Refresh</button></div>
        <p class="reviews-list-status" role="status" aria-live="polite">Loading reviews…</p>
        <div class="reviews-list"></div>
      </section>
    </section>`;
    const form = app.querySelector('.reviews-form');
    const status = app.querySelector('.reviews-status');
    const list = app.querySelector('.reviews-list');
    const listStatus = app.querySelector('.reviews-list-status');

    async function load() {
      listStatus.textContent = 'Loading reviews…';
      try {
        const {reviews: allReviews} = await request();
        const reviews = allReviews.filter(review => !hiddenReviewIds.has(review.id));
        list.replaceChildren();
        if (!reviews.length) {
          listStatus.textContent = 'No reviews yet. You can be the first to share one.';
          return;
        }
        listStatus.textContent = '';
        for (const review of reviews) {
          const article = document.createElement('article');
          article.className = 'card review-card';
          const heading = document.createElement('div');
          heading.className = 'review-card-heading';
          const rating = document.createElement('p');
          rating.className = 'review-rating-display';
          rating.setAttribute('aria-label', `${review.rating} out of 5 stars`);
          rating.textContent = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);
          const author = document.createElement('p');
          author.className = 'review-author';
          author.textContent = review.name || 'Anonymous';
          heading.append(rating, author);
          const comment = document.createElement('p');
          comment.className = 'review-comment';
          comment.textContent = review.comment;
          const date = document.createElement('time');
          date.className = 'review-date';
          const parsed = new Date(review.created_at);
          if (!Number.isNaN(parsed.valueOf())) {
            date.dateTime = parsed.toISOString();
            date.textContent = formatter.format(parsed);
          }
          article.append(heading, comment, date);
          list.append(article);
        }
      } catch {
        list.replaceChildren();
        listStatus.textContent = 'Reviews are unavailable right now. Please try again shortly.';
      }
    }

    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const values = new FormData(form);
      const submit = form.querySelector('button[type="submit"]');
      submit.disabled = true;
      status.textContent = 'Posting…';
      try {
        await request({rating: Number(values.get('rating')), comment: String(values.get('comment') || '').trim(), name: String(values.get('name') || '').trim()});
        form.reset();
        status.textContent = 'Thanks for sharing your review.';
        await load();
      } catch (error) {
        status.textContent = error.message === 'Request failed' ? 'Could not post your review. Please try again.' : error.message;
      } finally {
        submit.disabled = false;
      }
    });
    app.querySelector('.reviews-refresh').addEventListener('click', () => void load());
    void load();
  }

  window.kiwiReviews = {mount};
})();
