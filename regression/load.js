// index.html から判定ロジック部分（<script> 冒頭〜画面処理の手前）だけを取り出して node で読み込む。
// 画面処理（const $=s=>document...）以降は document を参照するため実行しない。
'use strict';
const fs = require('fs');
const vm = require('vm');

function load(htmlPath) {
  const html = fs.readFileSync(htmlPath, 'utf8');
  const m = html.match(/<script>([\s\S]*?)<\/script>/);
  if (!m) throw new Error('<script> が見つかりません: ' + htmlPath);
  const src = m[1];
  const cut = src.indexOf('const $=');
  if (cut < 0) throw new Error('画面処理の開始位置（const $=）が見つかりません。load.js の切り出し位置を見直してください。');
  // 冒頭の "{" ブロックを閉じる前に、module.exports に無いデータも取り出す
  const extra = ['CLS', 'PAIRS', 'REFS', 'RX', 'RELJA']
    .map(k => `try{module.exports.${k}=${k}}catch(e){}`).join(';');
  const code = src.slice(0, cut) + ';' + extra + '\n}';
  const sandbox = { module: { exports: {} }, console };
  vm.runInNewContext(code, sandbox, { filename: htmlPath });
  return sandbox.module.exports;
}
module.exports = { load };
