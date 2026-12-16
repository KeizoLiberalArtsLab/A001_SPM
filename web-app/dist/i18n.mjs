import {messages} from './translations.mjs?v=20261216-localized-time';

export const languages = ['ja', 'en', 'it'];
let language = 'ja';
export function getLanguage() { return language; }
export function setLanguage(value) { language = languages.includes(value) ? value : 'ja'; }
const escapeRE = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const patterns = Object.entries(messages).filter(([key]) => /\{\d+\}/.test(key)).map(([key, values]) => {
  const slots = [];
  let position = 0, source = '^';
  for (const match of key.matchAll(/\{(\d+)\}/g)) {
    source += escapeRE(key.slice(position, match.index)) + '([\\s\\S]+?)';
    slots.push(Number(match[1])); position = match.index + match[0].length;
  }
  return {regexp: new RegExp(source + escapeRE(key.slice(position)) + '$'), slots, values};
});

// Match whole messages so names and values embedded in them remain untouched.
export function translate(source, lang = language) {
  if (lang === 'ja' || !languages.includes(lang)) return source;
  const index = lang === 'en' ? 0 : 1;
  if (Object.hasOwn(messages, source)) return messages[source][index];
  for (const {regexp, slots, values} of patterns) {
    const match = source.match(regexp);
    if (match) {
      const args = {};
      slots.forEach((slot, i) => { args[slot] = match[i + 1]; });
      return values[index].replace(/\{(\d+)\}/g, (_, slot) => args[slot]);
    }
  }
  // Python errors include a type prefix; retain diagnostic lines from libraries.
  const error = source.match(/^(\w*Error: )(.*)$/s);
  if (error) return error[1] + translate(error[2], lang);
  if (source.includes('\n')) return source.split('\n').map(line => translate(line, lang)).join('\n');
  return source;
}

// Bind only interface text. Never translate cell values, names, file contents,
// editable field values, or user-authored plot labels.
export function createLocalizer(doc) {
  const texts = new WeakMap(), attributes = new WeakMap();
  const protectedContent = 'script, style, textarea, [data-user-content], #grid, #file-preview tbody, #file-sheet, #rename-from, #group-controls option, svg';
  function bindText(node) {
    const value = node.nodeValue, trimmed = value.trim();
    if (!trimmed) return;
    let record = texts.get(node);
    if (!record || record.output !== value) record = {source: value};
    const original = record.source;
    const translated = translate(original.trim());
    const output = original.slice(0, original.length - original.trimStart().length) + translated + original.slice(original.trimEnd().length);
    record.output = output; texts.set(node, record);
    if (value !== output) node.nodeValue = output;
  }
  function bindAttributes(element) {
    let records = attributes.get(element);
    if (!records) { records = {}; attributes.set(element, records); }
    for (const name of ['aria-label', 'placeholder', 'content']) {
      if (name === 'content' && !element.matches('meta[name="description"]')) continue;
      const value = element.getAttribute(name);
      if (value === null) continue;
      let record = records[name];
      if (!record || record.output !== value) record = {source: value};
      record.output = translate(record.source); records[name] = record;
      if (value !== record.output) element.setAttribute(name, record.output);
    }
  }
  return function localize() {
    const walker = doc.createTreeWalker(doc.documentElement, 1 | 4, {
      acceptNode(node) {
        if (node.nodeType === 1 && node.matches(protectedContent)) return 2;
        return 1;
      }
    });
    let node;
    while ((node = walker.nextNode())) {
      if (node.nodeType === 3) bindText(node);
      else bindAttributes(node);
    }
  };
}

export function initializeLanguage(doc = document) {
  const selector = doc.getElementById('language');
  let saved;
  try { saved = localStorage.getItem('spm-language'); } catch { /* Storage may be disabled. */ }
  const requested = new URL(globalThis.location.href).searchParams.get('lang');
  setLanguage(requested || saved || 'ja');
  const localize = createLocalizer(doc);
  const options = {subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['aria-label', 'placeholder']};
  const observer = new MutationObserver(() => refresh());
  function refresh() {
    observer.disconnect();
    localize();
    doc.documentElement.lang = language;
    selector.value = language;
    observer.observe(doc.documentElement, options);
  }
  selector.addEventListener('change', () => {
    setLanguage(selector.value);
    try { localStorage.setItem('spm-language', language); } catch { /* Selection still works without storage. */ }
    // Keep shared language URLs consistent without navigating or discarding data.
    const url = new URL(globalThis.location.href);
    if (url.searchParams.has('lang')) {
      url.searchParams.set('lang', language);
      try { history.replaceState(null, '', url); } catch { /* Optional URL update. */ }
    }
    refresh();
    doc.dispatchEvent(new Event('languagechange'));
  });
  refresh();
  return {refresh, disconnect: () => observer.disconnect()};
}
