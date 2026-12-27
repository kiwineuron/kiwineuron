(() => {
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  window.mountKiwiFeed = container => {
    const feed = container.querySelector('.kiwi-progress__feed');
    if (!feed) return;

    const ground = feed.parentElement;
    const path = ground.querySelector('.kiwi-progress__path');
    const bird = path.querySelector('.kiwi-progress__walker');
    const berry = path.querySelector('.kiwi-progress__berry');
    const status = container.querySelector('[data-kiwi-feed-status]');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let run;
    let eating;

    feed.addEventListener('click', event => {
      const track = path.getBoundingClientRect();
      const birdRect = bird.getBoundingClientRect();
      const travel = Math.max(0, track.width - birdRect.width);
      const start = clamp(birdRect.left - track.left, 0, travel);
      const drop = event.detail === 0 ? track.width / 2 : event.clientX - track.left;
      const dropX = clamp(drop, 0, track.width);
      const facing = dropX < start + birdRect.width / 2 ? -1 : 1;
      const beakOffset = birdRect.width * (facing === 1 ? .91 : .09);
      const target = clamp(dropX - beakOffset, 0, travel);

      run?.cancel();
      clearTimeout(eating);
      status.textContent = '';
      berry.hidden = false;
      const berryRadius = berry.offsetWidth / 2;
      berry.style.left = `${clamp(dropX, berryRadius, track.width - berryRadius)}px`;
      bird.classList.remove('is-eating');
      bird.classList.add('is-feeding');
      bird.style.setProperty('--kiwi-facing', facing);
      bird.style.left = `${target}px`;

      const eat = () => {
        berry.hidden = true;
        bird.classList.add('is-eating');
        status.textContent = 'The kiwi ate the berry.';
        eating = setTimeout(() => {
          const fraction = travel === 0 ? 0 : target / travel;
          const phase = facing === 1 ? fraction / 2 : 1 - fraction / 2;
          const strollTime = parseFloat(ground.style.getPropertyValue('--stroll-time'));
          ground.style.setProperty('--stroll-offset', `${-phase * strollTime}s`);
          bird.style.removeProperty('left');
          bird.classList.remove('is-feeding', 'is-eating');
        }, 360);
      };

      if (reducedMotion.matches || Math.abs(target - start) < 1) {
        eat();
      } else {
        run = bird.animate([{left: `${start}px`}, {left: `${target}px`}], {
          duration: clamp(Math.abs(target - start) * 3.2, 140, 1550),
          easing: 'ease-out'
        });
        run.onfinish = eat;
      }
    });
  };
})();
