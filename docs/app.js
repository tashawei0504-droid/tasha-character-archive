document.querySelectorAll('[data-dialog]').forEach((trigger) => {
  trigger.addEventListener('click', () => {
    const dialog = document.getElementById(trigger.dataset.dialog);
    if (dialog) {
      dialog.showModal();
      dialog.querySelectorAll('video').forEach(video => video.play().catch(() => {}));
    }
  });
});

document.querySelectorAll('.world-detail').forEach((world) => {
  const title = world.querySelector('.detail-copy h2');
  world.classList.remove('is-open');
  if (!title) return;
  title.setAttribute('tabindex', '0');
  title.setAttribute('role', 'button');
  title.setAttribute('aria-expanded', 'false');
  const toggle = () => {
    const open = world.classList.toggle('is-open');
    title.setAttribute('aria-expanded', String(open));
    world.querySelectorAll('video').forEach((video) => {
      video.muted = true;
      if (open) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    });
  };
  title.addEventListener('click', toggle);
  title.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); toggle(); }
  });
});

document.querySelectorAll('#lite-village h2 br, #drama-love-life h2 br').forEach((breakTag) => {
  breakTag.replaceWith(document.createTextNode(' '));
});

document.querySelectorAll('.character-dialog').forEach((dialog) => {
  dialog.addEventListener('close', () => {
    dialog.querySelectorAll('video').forEach(video => video.pause());
  });
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
});
