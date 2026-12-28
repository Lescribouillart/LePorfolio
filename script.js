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

document.querySelectorAll('.article-reader').forEach((articleReader) => {
  const articleContent = articleReader.querySelector('.article-content');
  const articleExpandButton = articleReader.querySelector('.article-expand-button');

  if (!articleContent || !articleExpandButton) {
    return;
  }

  articleExpandButton.addEventListener('click', () => {
    const isCollapsed = articleReader.dataset.collapsed === 'true';
    articleReader.dataset.collapsed = String(!isCollapsed);
    articleExpandButton.setAttribute('aria-expanded', String(isCollapsed));
    articleExpandButton.textContent = isCollapsed ? 'Réduire l’article' : 'Lire la suite';

    if (!isCollapsed) {
      articleReader.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  fetch(articleReader.dataset.markdown)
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

      for (let index = 0; index < lines.length; index += 1) {
        let line = lines[index];
        let text = line.trim();
        const headingMatch = text.match(/^(#{1,6})\s+(.+)$/);
        const isCentered = text.startsWith('[[center]]') && text.includes('[[/center]]');
        text = text.replace('[[center]]', '').replace('[[/center]]', '').trim();

        if (!text) {
          if (reachedContent) {
            const blankLine = document.createElement('span');
            blankLine.className = 'article-break';
            blankLine.setAttribute('aria-hidden', 'true');
            articleContent.append(blankLine);
          }
          continue;
        }

        const rawTagMatch = text.match(/^<([a-z][\w-]*)\b/i);
        if (rawTagMatch) {
          const tagName = rawTagMatch[1].toLowerCase();
          const voidTags = new Set([
            'area',
            'base',
            'br',
            'col',
            'embed',
            'hr',
            'img',
            'input',
            'link',
            'meta',
            'source',
            'track',
            'wbr',
          ]);
          let html = text;
          let complete =
            voidTags.has(tagName) ||
            /\/>$/.test(text) ||
            (new RegExp(`<\\/${tagName}>\\s*$`, 'i').test(text) &&
              (text.match(new RegExp(`<${tagName}\\b`, 'gi')) || []).length ===
                (text.match(new RegExp(`<\\/${tagName}>`, 'gi')) || []).length);

          while (!complete && index + 1 < lines.length) {
            index += 1;
            html += `\n${lines[index]}`;
            const openings = html.match(new RegExp(`<${tagName}\\b`, 'gi')) || [];
            const closings = html.match(new RegExp(`<\\/${tagName}>`, 'gi')) || [];
            complete = openings.length <= closings.length;
          }

          const template = document.createElement('template');
          template.innerHTML = html;
          articleContent.append(template.content);
          reachedContent = true;
          list = null;
          continue;
        }

        if (text.startsWith('- ')) {
          reachedContent = true;
          if (!list) {
            list = document.createElement('ul');
            articleContent.append(list);
          }

          const item = document.createElement('li');
          item.innerHTML = text.slice(2);
          list.append(item);
          continue;
        }

        list = null;
        reachedContent = true;
        const paragraph = document.createElement(headingMatch ? `h${headingMatch[1].length}` : 'p');
        if (isCentered) {
          paragraph.className = 'article-centered';
        }
        paragraph.innerHTML = headingMatch ? headingMatch[2] : text;
        articleContent.append(paragraph);
      }
    })
    .catch(() => {
      articleContent.textContent = "Impossible de charger l'article.";
    });
});
