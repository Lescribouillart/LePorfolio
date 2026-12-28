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

const articleContent = document.querySelector('#article-content');

if (articleContent) {
  fetch('lesarticles/horaceslughorn.md')
    .then((response) => {
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      return response.text();
    })
    .then((markdown) => {
      articleContent.textContent = '';

      const normalizedMarkdown = markdown
        .replace(/\r/g, '')
        .replace(/<div\b[^>]*align=["']center["'][^>]*>([\s\S]*?)<\/div>/gi, (_match, centeredContent) =>
          centeredContent
            .split('\n')
            .map((line) => {
              const text = line.trim();
              return text ? `[[center]]${text}[[/center]]` : '';
            })
            .join('\n')
        )
        .trimEnd();

      const lines = normalizedMarkdown.split('\n');
      let list = null;
      let reachedContent = false;

      lines.forEach((line) => {
        let text = line.trim();
        const isCentered = text.startsWith('[[center]]') && text.includes('[[/center]]');
        text = text.replace('[[center]]', '').replace('[[/center]]', '').trim();

        if (!text) {
          if (reachedContent) {
            const blankLine = document.createElement('span');
            blankLine.className = 'article-break';
            blankLine.setAttribute('aria-hidden', 'true');
            articleContent.append(blankLine);
          }
          return;
        }

        if (text.startsWith('- ')) {
          reachedContent = true;
          if (!list) {
            list = document.createElement('ul');
            articleContent.append(list);
          }

          const item = document.createElement('li');
          item.textContent = text.slice(2);
          list.append(item);
          return;
        }

        list = null;
        reachedContent = true;
        const paragraph = document.createElement('p');
        if (isCentered) {
          paragraph.className = 'article-centered';
        }
        paragraph.textContent = text;
        articleContent.append(paragraph);
      });
    })
    .catch(() => {
      articleContent.textContent = "Impossible de charger l'article.";
    });
}
