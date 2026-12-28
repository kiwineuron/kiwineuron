(() => {
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const resting = 'translate(0, 0) rotate(0)';

  async function play(part, frames, options) {
    if (!part?.animate) return;
    try {
      await part.animate(frames, options).finished;
    } catch (error) {
      if (error.name !== 'AbortError') throw error;
    }
  }

  async function dance(root, step) {
    const left = root.querySelector('[data-kiwi-leg="left"]');
    const right = root.querySelector('[data-kiwi-leg="right"]');
    const shuffle = step === 'shuffle';
    const lift = shuffle ? 5 : 9;
    const reach = shuffle ? 7 : 2;
    function steps(direction, start) {
      const footUp = `translate(${direction * reach}px, -${lift}px) rotate(${direction * 13}deg)`;
      return [
        {transform: resting, offset: 0},
        {transform: resting, offset: start},
        {transform: footUp, offset: start + .13},
        {transform: resting, offset: start + .21},
        {transform: footUp, offset: start + .63},
        {transform: resting, offset: start + .71},
        {transform: resting, offset: 1}
      ];
    }
    const timing = {duration: 760, easing: 'ease-in-out'};
    await Promise.all([play(left, steps(-1, .01), timing), play(right, steps(1, .26), timing)]);
  }

  async function peck(root, dip, onContact = () => {}) {
    const head = root.querySelector('[data-kiwi-head]');
    await play(head, [{transform: resting}, {transform: dip}], {duration: 230, easing: 'ease-in'});
    onContact();
    await play(head, [{transform: dip}, {transform: dip, offset: .25}, {transform: resting}], {
      duration: 270, easing: 'ease-out'
    });
  }

  window.kiwiMotion = {dance, peck};

  window.mountKiwiFeed = container => {
    const feed = container.querySelector('.kiwi-progress__feed');
    if (!feed) return;

    const ground = feed.parentElement;
    const path = ground.querySelector('.kiwi-progress__path');
    const bird = path.querySelector('.kiwi-progress__walker');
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
          await window.kiwiMotion.dance(bird, 'hop');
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
        const eat = () => {
          apple.remove();
          if (feed.isConnected) status.textContent = 'The kiwi ate the apple.';
        };
        if (reducedMotion.matches) eat();
        else await window.kiwiMotion.peck(bird, 'translate(8px, 12px) rotate(38deg)', eat);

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
