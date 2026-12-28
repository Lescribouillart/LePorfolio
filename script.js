const toggleButton = document.querySelector('.nav-toggle');
const nav = document.querySelector('.site-nav');
const yearEl = document.querySelector('#year');

if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

if (toggleButton && nav) {
  toggleButton.addEventListener('click', () => {
    nav.classList.toggle('is-open');
  });
}

document.querySelectorAll('.clickable-card[data-project]').forEach((card) => {
  const openProject = () => {
    window.location.href = `project.html?project=${encodeURIComponent(card.dataset.project)}`;
  };

  card.addEventListener('click', (event) => {
    if (event.target.closest('a, button, summary, details')) {
      return;
    }
    openProject();
  });

  card.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') {
      return;
    }
    event.preventDefault();
    openProject();
  });
});
