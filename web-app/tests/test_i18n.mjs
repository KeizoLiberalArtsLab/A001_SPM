import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {messages} from '../dist/translations.mjs';
import {translate, setLanguage, getLanguage, createLocalizer} from '../dist/i18n.mjs';

test('English and Italian cover all static Japanese UI text and attributes', () => {
  const html = fs.readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
  // The explicitly fixed Japanese translation stays available in every interface language.
  const interfaceHtml = html.replace(/<details id="reporting-spm-ja" lang="ja" translate="no" data-user-content>[\s\S]*?<\/details>/, '');
  const texts = [...interfaceHtml.matchAll(/>([^<>]+)</g)].map(m => m[1].trim());
  for (const match of interfaceHtml.matchAll(/(?:aria-label|placeholder|content)="([^"]+)"/g)) texts.push(match[1]);
  for (const source of texts.filter(t => /[\u3040-\u30ff\u4e00-\u9fff]/.test(t) && t !== '日本語')) {
    for (const lang of ['en', 'it']) assert.notEqual(translate(source, lang), source, `${lang}: ${source}`);
  }
  for (const [key, values] of Object.entries(messages)) {
    assert.equal(values.length, 2, key);
    for (const value of values) {
      assert(value.trim(), key);
      assert.deepEqual([...key.matchAll(/\{\d+\}/g)].map(m=>m[0]).sort(), [...value.matchAll(/\{\d+\}/g)].map(m=>m[0]).sort(), key);
    }
  }
});

test('dynamic messages retain arbitrary group names, numbers and error details', () => {
  assert.equal(translate('24 波形列 / 101 時点', 'en'), '24 waveform columns / 101 time points');
  assert.equal(translate('24 波形列 / 101 時点', 'it'), '24 colonne di curve / 101 istanti');
  assert.equal(translate('3〜52行 / 全102行', 'it'), 'Righe 3–52 / 102 totali');
  const renamed = translate('タイトル の6列を「開始」に変更しました。「解析用の表に反映」で適用してください。', 'en');
  assert(renamed.includes('“タイトル”')); assert(renamed.includes('“開始”')); assert(renamed.includes('6 columns'));
  assert.equal(translate('ValueError: NaN・無限大は使用できません。', 'it'), 'ValueError: Non sono ammessi valori NaN o infiniti.');
  assert.equal(translate('LibraryError: opaque technical detail', 'it'), 'LibraryError: opaque technical detail');
  setLanguage('it'); assert.equal(getLanguage(), 'it');
  setLanguage('unknown'); assert.equal(getLanguage(), 'ja');
});

test('switching and live updates preserve source text and leave field values untouched', () => {
  const text = {nodeType:3, nodeValue:' データ入力 '};
  const field = {nodeType:1, value:'タイトル', attributes:{'aria-label':'タイトル'}, getAttribute(n){return this.attributes[n]??null;},setAttribute(n,v){this.attributes[n]=v;},matches(){return false;}};
  const doc = {documentElement:{},createTreeWalker(){let i=0;const nodes=[text,field];return {nextNode:()=>nodes[i++]};}};
  const localize=createLocalizer(doc);
  setLanguage('en');localize(); assert.equal(text.nodeValue,' Data input '); assert.equal(field.attributes['aria-label'],'Title'); assert.equal(field.value,'タイトル');
  setLanguage('it');localize(); assert.equal(text.nodeValue,' Inserimento dati '); assert.equal(field.attributes['aria-label'],'Titolo');
  text.nodeValue='解析完了';localize();assert.equal(text.nodeValue,'Analisi completata');
  setLanguage('ja');localize();assert.equal(text.nodeValue,'解析完了');assert.equal(field.attributes['aria-label'],'タイトル');
});

test('one localized manuscript guide and effect references live in the reference section', () => {
  const html = fs.readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
  const manuscript=html.split('<details id="reporting-spm">')[1].split('</details>')[0];
  assert(!html.includes('reporting-spm-ja'));
  assert.equal((manuscript.split('<ol>')[0].match(/<li><strong>/g)||[]).length,4);
  assert.equal((manuscript.match(/href="https:\/\/doi.org/g)||[]).length,2);
  for(const text of [...manuscript.matchAll(/>([^<>]+)</g)].map(m=>m[1].trim()).filter(t=>/[\u3040-\u30ff\u4e00-\u9fff]/.test(t))){
    for(const lang of ['en','it'])assert.notEqual(translate(text,lang),text);
  }
  const guide=html.split('<details id="effect-guide">')[1].split('</details>')[0];
  assert(guide.includes('PMC3840331'));assert(guide.includes('PMC2949251'));
  assert(html.indexOf('<details id="effect-guide">')>html.indexOf('id="spm-guide-title"'));
});
