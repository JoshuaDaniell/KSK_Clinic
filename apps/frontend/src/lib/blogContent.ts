export interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface PreparedArticleContent {
  html: string;
  toc: TocHeading[];
  hasInlineImages: boolean;
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function upgradeBloggerImageUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  return trimmed
    .replace(/\/s\d+(?:-[a-z0-9]+)*\//i, '/s1200/')
    .replace(/=s\d+(?:-[a-z0-9]+)*$/i, '=s1200');
}

export function isHtmlContent(content: string): boolean {
  return /<(?:p|div|h[1-6]|ul|ol|li|figure|img|blockquote|table|br)\b[^>]*>/i.test(content);
}

export function stripHtmlTags(input: string): string {
  if (!input) return '';
  if (typeof document !== 'undefined') {
    const tmp = document.createElement('div');
    tmp.innerHTML = input;
    return (tmp.textContent || tmp.innerText || '')
      .replace(/\u00A0/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  return input
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function isSafeUrl(raw: string, allowRelative = true): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('#')) return true;
  if (allowRelative && (trimmed.startsWith('/') || trimmed.startsWith('./') || trimmed.startsWith('../'))) {
    return true;
  }
  try {
    const parsed = new URL(trimmed, 'https://kskorthocare.in');
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:' || parsed.protocol === 'tel:';
  } catch {
    return false;
  }
}

function isSafeImageUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') || trimmed.startsWith('./') || trimmed.startsWith('../')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeWhitespaceText(text: string): string {
  return text.replace(/\u00A0/g, ' ');
}

function isEmptyOrWhitespace(el: Element): boolean {
  if (el.querySelector('img, hr, table')) return false;
  const text = (el.textContent || '').replace(/\u00A0/g, ' ').trim();
  return text.length === 0;
}

function isDoctorOrPortraitImage(src: string, prevHeadingText: string): boolean {
  const lowerSrc = src.toLowerCase();
  const lowerHeading = prevHeadingText.toLowerCase();
  return (
    /ksk(?:%20|\s|_|-)*doc/i.test(lowerSrc) ||
    lowerHeading.includes('about the specialist') ||
    lowerHeading.includes('about the doctor')
  );
}

const ALLOWED_INLINE_TAGS = new Set(['strong', 'b', 'em', 'i', 'u', 's', 'sub', 'sup', 'code', 'br', 'a', 'img']);
const ALLOWED_BLOCK_TAGS = new Set([
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'p',
  'ul',
  'ol',
  'li',
  'blockquote',
  'hr',
  'figure',
  'figcaption',
  'table',
  'thead',
  'tbody',
  'tfoot',
  'tr',
  'th',
  'td',
  'pre',
]);
const DROP_TAGS = new Set(['script', 'style', 'iframe', 'object', 'embed', 'form', 'input', 'button', 'textarea', 'select', 'svg', 'math', 'noscript', 'template']);

function isBloggerImageLink(aEl: Element): boolean {
  const imgs = aEl.querySelectorAll('img');
  if (imgs.length !== 1) return false;
  const text = (aEl.textContent || '').replace(/\u00A0/g, ' ').trim();
  if (text.length > 0) return false;
  const href = aEl.getAttribute('href') || '';
  return /googleusercontent\.com|bp\.blogspot\.com|\.(png|jpe?g|webp|gif)(\?|$)/i.test(href);
}

function sanitizeImageElement(imgEl: Element, doc: Document, postTitle: string, isPortrait: boolean): HTMLElement | null {
  const rawSrc = imgEl.getAttribute('src') || '';
  const upgradedSrc = upgradeBloggerImageUrl(rawSrc) || rawSrc;
  if (!isSafeImageUrl(upgradedSrc)) return null;

  const figure = doc.createElement('figure');
  figure.className = isPortrait
    ? 'article-inline-figure article-inline-figure--portrait'
    : 'article-inline-figure';

  const img = doc.createElement('img');
  img.setAttribute('src', upgradedSrc);
  const alt = (imgEl.getAttribute('alt') || '').trim();
  img.setAttribute('alt', alt || (isPortrait ? 'Dr. KSK Meeran Hussain, K.S.K Orthocare Clinic' : postTitle || 'KSK Orthocare illustration'));
  img.setAttribute('loading', 'lazy');
  img.setAttribute('decoding', 'async');
  figure.appendChild(img);
  return figure;
}

function cleanNodeChildren(
  source: Node,
  target: Node,
  doc: Document,
  state: {
    postTitle: string;
    skippedH1: boolean;
    lastHeadingText: string;
    hasInlineImages: boolean;
    toc: TocHeading[];
    headingCounts: Map<string, number>;
  }
): void {
  const children = Array.from(source.childNodes);

  for (const child of children) {
    if (child.nodeType === Node.TEXT_NODE) {
      const val = normalizeWhitespaceText(child.nodeValue || '');
      if (val) {
        target.appendChild(doc.createTextNode(val));
      }
      continue;
    }

    if (child.nodeType !== Node.ELEMENT_NODE) continue;
    const el = child as Element;
    const tag = el.tagName.toLowerCase();

    if (DROP_TAGS.has(tag)) continue;

    // Unwrap formatting-only wrappers like <span>, <font>, <div> (while promoting standalone images)
    if (tag === 'span' || tag === 'font' || tag === 'div' || tag === 'section' || tag === 'article' || tag === 'main') {
      const isSeparator = el.classList.contains('separator');
      const onlyImages = el.querySelectorAll('img').length > 0 && (el.textContent || '').replace(/\u00A0/g, ' ').trim().length === 0;
      if ((isSeparator || onlyImages) && target.nodeName.toLowerCase() === 'div') {
        const imgs = Array.from(el.querySelectorAll('img'));
        for (const imgEl of imgs) {
          const src = imgEl.getAttribute('src') || '';
          const portrait = isDoctorOrPortraitImage(src, state.lastHeadingText);
          const figure = sanitizeImageElement(imgEl, doc, state.postTitle, portrait);
          if (figure) {
            target.appendChild(figure);
            state.hasInlineImages = true;
          }
        }
        continue;
      }
      cleanNodeChildren(el, target, doc, state);
      continue;
    }

    if (tag === 'a') {
      // Unwrap Blogger lightbox anchors wrapping a single image
      if (isBloggerImageLink(el)) {
        const imgEl = el.querySelector('img');
        if (imgEl) {
          const src = imgEl.getAttribute('src') || '';
          const portrait = isDoctorOrPortraitImage(src, state.lastHeadingText);
          const figure = sanitizeImageElement(imgEl, doc, state.postTitle, portrait);
          if (figure) {
            target.appendChild(figure);
            state.hasInlineImages = true;
          }
        }
        continue;
      }

      const href = el.getAttribute('href') || '';
      if (!isSafeUrl(href)) {
        cleanNodeChildren(el, target, doc, state);
        continue;
      }
      const a = doc.createElement('a');
      a.setAttribute('href', href.trim());
      if (/^https?:\/\//i.test(href.trim())) {
        a.setAttribute('target', '_blank');
        a.setAttribute('rel', 'noopener noreferrer');
      }
      cleanNodeChildren(el, a, doc, state);
      if ((a.textContent || '').trim().length > 0 || a.querySelector('img')) {
        target.appendChild(a);
      }
      continue;
    }

    if (tag === 'img') {
      const src = el.getAttribute('src') || '';
      const portrait = isDoctorOrPortraitImage(src, state.lastHeadingText);
      const figure = sanitizeImageElement(el, doc, state.postTitle, portrait);
      if (figure) {
        target.appendChild(figure);
        state.hasInlineImages = true;
      }
      continue;
    }

    if (tag === 'figure') {
      const imgEl = el.querySelector('img');
      if (imgEl) {
        const src = imgEl.getAttribute('src') || '';
        const portrait =
          el.classList.contains('article-inline-figure--portrait') ||
          isDoctorOrPortraitImage(src, state.lastHeadingText);
        const figure = sanitizeImageElement(imgEl, doc, state.postTitle, portrait);
        if (figure) {
          const caption = el.querySelector('figcaption');
          if (caption && (caption.textContent || '').trim()) {
            const capEl = doc.createElement('figcaption');
            capEl.textContent = (caption.textContent || '').trim();
            figure.appendChild(capEl);
          }
          target.appendChild(figure);
          state.hasInlineImages = true;
        }
      }
      continue;
    }

    if (tag === 'li') {
      const li = doc.createElement('li');
      // Unwrap Blogger's <li><p>...</p></li> so bullet markers sit cleanly inline
      const liChildren = Array.from(el.childNodes);
      for (let i = 0; i < liChildren.length; i++) {
        const childNode = liChildren[i];
        if (childNode.nodeType === Node.ELEMENT_NODE && (childNode as Element).tagName.toLowerCase() === 'p') {
          cleanNodeChildren(childNode, li, doc, state);
          if (i < liChildren.length - 1) {
            const nextEl = liChildren[i + 1];
            if (nextEl.nodeType === Node.ELEMENT_NODE && (nextEl as Element).tagName.toLowerCase() === 'p') {
              li.appendChild(doc.createElement('br'));
            }
          }
        } else {
          const temp = doc.createElement('div');
          const holder = doc.createElement('div');
          holder.appendChild(childNode.cloneNode(true));
          cleanNodeChildren(holder, temp, doc, state);
          while (temp.firstChild) {
            li.appendChild(temp.firstChild);
          }
        }
      }
      if (!isEmptyOrWhitespace(li)) {
        target.appendChild(li);
      }
      continue;
    }

    if (tag === 'h1' || tag === 'h2' || tag === 'h3' || tag === 'h4' || tag === 'h5' || tag === 'h6') {
      const text = normalizeWhitespaceText(el.textContent || '').replace(/\s+/g, ' ').trim();
      if (!text) continue;

      if (tag === 'h1' && !state.skippedH1) {
        state.skippedH1 = true;
        const normalizedTitle = state.postTitle.toLowerCase().trim();
        const normalizedHeading = text.toLowerCase().trim();
        if (
          normalizedTitle &&
          (normalizedHeading === normalizedTitle ||
            normalizedHeading.includes(normalizedTitle.slice(0, 18)) ||
            normalizedTitle.includes(normalizedHeading.slice(0, 18)))
        ) {
          continue;
        }
      }

      const outTag = tag === 'h1' ? 'h2' : tag === 'h5' || tag === 'h6' ? 'h4' : tag;
      const headingEl = doc.createElement(outTag);
      const headingText = text;
      state.lastHeadingText = headingText;

      let id = slugifyHeading(headingText) || 'section';
      const count = state.headingCounts.get(id) ?? 0;
      state.headingCounts.set(id, count + 1);
      if (count > 0) id = `${id}-${count + 1}`;
      headingEl.setAttribute('id', id);
      headingEl.textContent = headingText;

      if (outTag === 'h2' || outTag === 'h3') {
        state.toc.push({
          id,
          text: headingText,
          level: outTag === 'h2' ? 2 : 3,
        });
      }

      target.appendChild(headingEl);
      continue;
    }

    if (ALLOWED_INLINE_TAGS.has(tag)) {
      if (tag === 'br') {
        target.appendChild(doc.createElement('br'));
        continue;
      }
      const normalizedInline = tag === 'b' ? 'strong' : tag === 'i' ? 'em' : tag;
      const inlineEl = doc.createElement(normalizedInline);
      cleanNodeChildren(el, inlineEl, doc, state);
      if ((inlineEl.textContent || '').replace(/\u00A0/g, ' ').length > 0 || inlineEl.querySelector('img, figure, br')) {
        target.appendChild(inlineEl);
      }
      continue;
    }

    if (ALLOWED_BLOCK_TAGS.has(tag)) {
      if (tag === 'hr') {
        target.appendChild(doc.createElement('hr'));
        continue;
      }

      const outEl = doc.createElement(tag);
      if (tag === 'ol') {
        const start = el.getAttribute('start');
        if (start && /^\d+$/.test(start)) {
          outEl.setAttribute('start', start);
        }
      }
      if (tag === 'th' || tag === 'td') {
        const colspan = el.getAttribute('colspan');
        const rowspan = el.getAttribute('rowspan');
        if (colspan && /^\d+$/.test(colspan)) outEl.setAttribute('colspan', colspan);
        if (rowspan && /^\d+$/.test(rowspan)) outEl.setAttribute('rowspan', rowspan);
      }

      // Lift standalone images out of <p> or <strong> into top-level <figure> blocks when inside root
      if (tag === 'p' && target.nodeName.toLowerCase() === 'div' && el.querySelector('img') && (el.textContent || '').replace(/\u00A0/g, ' ').trim().length === 0) {
        cleanNodeChildren(el, target, doc, state);
        continue;
      }

      cleanNodeChildren(el, outEl, doc, state);

      // Trim leading/trailing <br> inside paragraphs
      if (tag === 'p') {
        while (outEl.firstChild && outEl.firstChild.nodeName.toLowerCase() === 'br') {
          outEl.removeChild(outEl.firstChild);
        }
        while (outEl.lastChild && outEl.lastChild.nodeName.toLowerCase() === 'br') {
          outEl.removeChild(outEl.lastChild);
        }
        // Unwrap block figures placed accidentally inside <p>
        if (outEl.querySelector('figure')) {
          const frag = doc.createDocumentFragment();
          let currentP = doc.createElement('p');
          for (const node of Array.from(outEl.childNodes)) {
            if (node.nodeType === Node.ELEMENT_NODE && (node as Element).tagName.toLowerCase() === 'figure') {
              if (!isEmptyOrWhitespace(currentP)) {
                frag.appendChild(currentP);
              }
              frag.appendChild(node);
              currentP = doc.createElement('p');
            } else {
              currentP.appendChild(node);
            }
          }
          if (!isEmptyOrWhitespace(currentP)) {
            frag.appendChild(currentP);
          }
          target.appendChild(frag);
          continue;
        }
      }

      if (tag === 'ul' || tag === 'ol') {
        if (outEl.querySelector('li')) {
          target.appendChild(outEl);
        }
        continue;
      }

      if (!isEmptyOrWhitespace(outEl)) {
        target.appendChild(outEl);
      }
      continue;
    }

    // Fallback: unwrap unknown tags cleanly
    cleanNodeChildren(el, target, doc, state);
  }
}

function renderInlineMarkdown(text: string): string {
  let html = escapeHtml(text);
  // Inline images ![alt](url)
  html = html.replace(/!\[([^\]]*)\]\((https?:\/\/[^\s)]+|\/[^\s)]+)\)/g, (_m, alt, url) => {
    return `<img src="${url}" alt="${alt}" loading="lazy" />`;
  });
  // Links [label](url)
  html = html.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]+)\)/g, (_m, label, url) => {
    const isExt = /^https?:\/\//i.test(url);
    return `<a href="${url}"${isExt ? ' target="_blank" rel="noopener noreferrer"' : ''}>${label}</a>`;
  });
  // Bold **text**
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  // Italic *text*
  html = html.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1<em>$2</em>');
  return html;
}

function convertMarkdownToHtml(markdown: string): string {
  const lines = markdown.split(/\r?\n/);
  const parts: string[] = [];
  let inUl = false;
  let inOl = false;

  const closeLists = () => {
    if (inUl) {
      parts.push('</ul>');
      inUl = false;
    }
    if (inOl) {
      parts.push('</ol>');
      inOl = false;
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      closeLists();
      continue;
    }

    if (line.startsWith('### ')) {
      closeLists();
      parts.push(`<h3>${renderInlineMarkdown(line.slice(4).trim())}</h3>`);
    } else if (line.startsWith('## ')) {
      closeLists();
      parts.push(`<h2>${renderInlineMarkdown(line.slice(3).trim())}</h2>`);
    } else if (line.startsWith('# ')) {
      closeLists();
      parts.push(`<h2>${renderInlineMarkdown(line.slice(2).trim())}</h2>`);
    } else if (/^[-*]\s+/.test(line)) {
      if (inOl) {
        parts.push('</ol>');
        inOl = false;
      }
      if (!inUl) {
        parts.push('<ul>');
        inUl = true;
      }
      parts.push(`<li>${renderInlineMarkdown(line.replace(/^[-*]\s+/, '').trim())}</li>`);
    } else if (/^\d+\.\s+/.test(line)) {
      if (inUl) {
        parts.push('</ul>');
        inUl = false;
      }
      if (!inOl) {
        parts.push('<ol>');
        inOl = true;
      }
      parts.push(`<li>${renderInlineMarkdown(line.replace(/^\d+\.\s+/, '').trim())}</li>`);
    } else {
      closeLists();
      parts.push(`<p>${renderInlineMarkdown(line)}</p>`);
    }
  }

  closeLists();
  return parts.join('\n');
}

export function prepareArticleHtml(rawContent: string, postTitle = ''): PreparedArticleContent {
  if (!rawContent || !rawContent.trim()) {
    return { html: '', toc: [], hasInlineImages: false };
  }

  const sourceHtml = isHtmlContent(rawContent) ? rawContent : convertMarkdownToHtml(rawContent);

  if (typeof DOMParser === 'undefined') {
    return {
      html: sourceHtml,
      toc: [],
      hasInlineImages: /<img\b/i.test(sourceHtml),
    };
  }

  const parser = new DOMParser();
  const parsedDoc = parser.parseFromString(`<div>${sourceHtml}</div>`, 'text/html');
  const rootSource = parsedDoc.body.firstElementChild || parsedDoc.body;

  const cleanDoc = document.implementation.createHTMLDocument('');
  const cleanRoot = cleanDoc.createElement('div');

  const state = {
    postTitle,
    skippedH1: false,
    lastHeadingText: '',
    hasInlineImages: false,
    toc: [] as TocHeading[],
    headingCounts: new Map<string, number>(),
  };

  cleanNodeChildren(rootSource, cleanRoot, cleanDoc, state);

  // Remove trailing empty <br> nodes directly inside root
  while (cleanRoot.lastChild && cleanRoot.lastChild.nodeName.toLowerCase() === 'br') {
    cleanRoot.removeChild(cleanRoot.lastChild);
  }

  return {
    html: cleanRoot.innerHTML,
    toc: state.toc,
    hasInlineImages: state.hasInlineImages,
  };
}
