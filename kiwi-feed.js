(() => {
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const upright = 'translateY(0) rotate(0)';
  const peck = 'translateY(1px) rotate(24deg)';

  window.mountKiwiFeed = container => {
    const feed = container.querySelector('.kiwi-progress__feed');
    if (!feed) return;

    const ground = feed.parentElement;
    const path = ground.querySelector('.kiwi-progress__path');
    const bird = path.querySelector('.kiwi-progress__walker');
    const body = bird.querySelector('svg > g');
    const status = container.querySelector('[data-kiwi-feed-status]');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pending = [];
    let serving = false;
    let lastDanced = false;

    function getApproach(apple) {
      const track = path.getBoundingClientRect();
      const birdRect = bird.getBoundingClientRect();
      const appleRect = apple.getBoundingClientRect();
      const travel = Math.max(0, track.width - birdRect.width);
      const start = clamp(birdRect.left - track.left, 0, travel);
      const foodX = appleRect.left + appleRect.width / 2 - track.left;
      const rightTarget = foodX - .95 * birdRect.width;
      const leftTarget = foodX - .05 * birdRect.width;
      // Face the apple, turning around if the edge of the grass blocks that approach.
      const preferRight = foodX >= start + birdRect.width / 2;
      const facing = leftTarget > travel || (preferRight && rightTarget >= 0) ? 1 : -1;
      const target = clamp(facing === 1 ? rightTarget : leftTarget, 0, travel);
      return {start, travel, target, facing};
    }

    async function serve() {
      serving = true;
      while (pending.length && feed.isConnected) {
        const apple = pending.shift();
        let {start, travel, target, facing} = getApproach(apple);
        status.textContent = '';
        bird.style.left = `${start}px`;
        bird.style.setProperty('--kiwi-facing', facing);
        bird.classList.add('is-feeding');

        const dance = !reducedMotion.matches && !lastDanced && Math.random() < .2;
        lastDanced = dance;
        if (dance) {
          bird.classList.add('is-paused');
          await body.animate([
            {transform: upright},
            {transform: 'translateY(-10px) rotate(-9deg)'},
            {transform: 'translateY(0) rotate(4deg)'},
            {transform: 'translateY(-7px) rotate(10deg)'},
            {transform: upright}
          ], {duration: 650, easing: 'ease-in-out'}).finished;
          bird.classList.remove('is-paused');
        }

        // Recheck the apple's position after each run in case the viewport resized.
        while (feed.isConnected) {
          ({start, travel, target, facing} = getApproach(apple));
          bird.style.setProperty('--kiwi-facing', facing);
          bird.style.left = `${target}px`;
          const distance = Math.abs(target - start);
          if (distance < 1 || reducedMotion.matches) break;
          await bird.animate([{left: `${start}px`}, {left: `${target}px`}], {
            duration: clamp(distance * 4.5, 230, 2000),
            easing: 'ease-in-out'
          }).finished;
        }

        if (!feed.isConnected) break;
        bird.classList.add('is-paused');
        if (!reducedMotion.matches) {
          await body.animate([{transform: upright}, {transform: peck}], {
            duration: 210, easing: 'ease-in'
          }).finished;
        }

        apple.remove();
        status.textContent = 'The kiwi ate the apple.';
        if (!reducedMotion.matches) {
          await body.animate([{transform: peck}, {transform: upright}], {
            duration: 170, easing: 'ease-out'
          }).finished;
        }

        const fraction = travel === 0 ? 0 : target / travel;
        const phase = facing === 1 ? fraction / 2 : 1 - fraction / 2;
        const strollTime = parseFloat(ground.style.getPropertyValue('--stroll-time'));
        ground.style.setProperty('--stroll-offset', `${-phase * strollTime}s`);
        bird.style.removeProperty('left');
        bird.classList.remove('is-feeding', 'is-paused');
      }
      serving = false;
    }

    feed.addEventListener('click', event => {
      const track = path.getBoundingClientRect();
      const drop = event.detail === 0 ? .5 : clamp((event.clientX - track.left) / track.width, 0, 1);
      const apple = document.createElement('span');
      apple.className = 'kiwi-progress__apple';
      apple.style.setProperty('--drop', `${drop * 100}%`);
      path.prepend(apple);
      pending.push(apple);
      if (!serving) void serve();
    });
  };
})();
