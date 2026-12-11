#!/usr/bin/env node
// 使い方：node run.js [index.html のパス]   （省略時は ../index.html）
// 最新版はアーティファクトにあるため、確認前にアーティファクトの HTML を保存してそのパスを渡す。
// 終了コード：0=すべて合格（要確認ケースは失敗に数えない）、1=不合格あり
'use strict';
const path = require('path');
const {load} = require('./load');
const S = require('./scenarios');

const htmlPath = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
const L = load(htmlPath);
const {DRUGS, BYID, evaluate, summary, penfast, T, TIER} = L;
const JA = {ok: '通常投与可', caution: '慎重投与', specialist: '専門的評価', avoid: '原則回避'};
const RXK = ['intol', 'unknown', 'delayed', 'urt', 'ae', 'anaph', 'scar', 'organ'];
let pass = 0, fail = 0;
const fails = [];
const ok = (cond, label) => { if (cond) pass++; else { fail++; fails.push(label); } return cond; };

function judge(cul, rx, conf, cand) {
  const cs = cul.split('+').map(id => { const d = BYID[id]; if (!d) throw new Error('未収載の薬剤: ' + id); return d; });
  const d = BYID[cand]; if (!d) throw new Error('未収載の薬剤: ' + cand);
  return evaluate(cs, d, {rx, conf, years: '', tx: ''});
}

console.log('対象：' + htmlPath + '\n');

// 収載数（仕様メモ7章）
const cand = DRUGS.filter(d => !d.unk), unk = DRUGS.filter(d => d.unk);
ok(cand.length === 36 && unk.length === 3, `収載数：投与薬${cand.length}剤・系統名${unk.length}（期待 36・3）`);

// シナリオ
for (const g of S.groups) {
  console.log('■ ' + g.name);
  for (const [id, cul, rx, conf, c, exp, memo] of g.rows) {
    const got = judge(cul, rx, conf, c).tier;
    const good = ok(got === exp, `${id} ${cul}${conf ? '（確定）' : ''}／${rx} → ${c}：期待 ${JA[exp]}、結果 ${JA[got]}`);
    console.log(`  ${good ? '✓' : '✗'} ${id.padEnd(6)} ${(cul + (conf ? '（確定）' : '')).padEnd(14)} ${rx.padEnd(8)} → ${c.padEnd(10)} ${JA[got]}${good ? '' : '（期待 ' + JA[exp] + '）'}${memo ? '  ' + memo : ''}`);
  }
}

// 要確認ケース
console.log('■ 要確認：薬剤名不明の被疑薬（期待値は現状の判定。失敗には数えない）');
for (const [id, cul, rx, conf, c, cur, memo, ref] of S.pending) {
  const got = judge(cul, rx, conf, c).tier;
  const refGot = judge(ref.cul, rx, conf, c).tier;
  const same = got === cur;
  console.log(`  ${same ? '?' : '!'} ${id.padEnd(6)} ${(cul + (conf ? '（確定）' : '')).padEnd(14)} ${rx.padEnd(8)} → ${c.padEnd(10)} ${JA[got]}  ／ ${ref.cul}なら ${JA[refGot]}${same ? '' : '  ※現状値から変化（期待値の更新が必要）'}`);
}

// 文言
console.log('■ 文言の確定事項');
for (const t of S.texts) {
  const r = judge(t.cul, t.rx, false, t.cand), p = r.per[0];
  const s = t.where === 'summary' ? summary(p.c, BYID[t.cand], p, t.rx) : p.reasons.join('\n');
  const good = ok(s.includes(t.text), `${t.id} 文言「${t.text}」が ${t.cul}→${t.cand} の${t.where === 'summary' ? '要約' : '詳細'}に無い`);
  console.log(`  ${good ? '✓' : '✗'} ${t.id} ${t.cul}→${t.cand}（${t.where === 'summary' ? '要約' : '詳細'}）`);
}

// PEN-FAST
console.log('■ PEN-FAST');
for (const [id, rx, years, tx, sc, done, band] of S.penfast) {
  const p = penfast({rx, years, tx, conf: false});
  const good = ok(p.s === sc && p.done === done && (!done || p.band === band), `${id} PEN-FAST ${rx}/${years || '未入力'}/${tx || '未入力'}：期待 ${sc}点 ${band || '判定なし'}、結果 ${p.s}点 ${p.done ? p.band : '判定なし'}`);
  console.log(`  ${good ? '✓' : '✗'} ${id} ${rx}/${years || '未入力'}/${tx || '未入力'} → ${p.s}点 ${p.done ? p.band : '（判定なし）'}`);
}

// 全組み合わせの健全性：判定区分が有効か、要約が空でないか
console.log('■ 全組み合わせの健全性（被疑薬39 × 投与薬36 × 有害事象8 × 確定2）');
let n = 0, bad = [];
for (const c of DRUGS) for (const d of cand) for (const rx of RXK) for (const conf of [false, true]) {
  n++;
  const p = evaluate([c], d, {rx, conf, years: '', tx: ''}).per[0];
  if (!(p.tier in T)) bad.push(`${c.id}→${d.id}/${rx}${conf ? '/確定' : ''}：判定区分が不正（${p.tier}）`);
  else if (!summary(c, d, p, rx)) bad.push(`${c.id}→${d.id}/${rx}${conf ? '/確定' : ''}：要約が空`);
  else if (!p.reasons.length) bad.push(`${c.id}→${d.id}/${rx}${conf ? '/確定' : ''}：理由が空`);
}
ok(bad.length === 0, `健全性：${bad.length}件の問題\n    ` + bad.slice(0, 20).join('\n    '));
console.log(`  ${bad.length ? '✗' : '✓'} ${n}通りを確認、問題 ${bad.length}件`);

// 複数被疑薬は最も厳しい判定になるか（全ペアの2剤組み合わせを一部抽出）
let mbad = 0, mn = 0;
const pick = DRUGS.filter((_, i) => i % 3 === 0);
for (const a of pick) for (const b of pick) if (a !== b) for (const d of cand) for (const rx of ['unknown', 'urt', 'anaph', 'scar']) {
  mn++;
  const ctx = {rx, conf: false, years: '', tx: ''};
  const ta = evaluate([a], d, ctx).tier, tb = evaluate([b], d, ctx).tier, tab = evaluate([a, b], d, ctx).tier;
  if (T[tab] !== Math.max(T[ta], T[tb])) mbad++;
}
ok(mbad === 0, `複数被疑薬：${mbad}件で最も厳しい判定になっていない`);
console.log(`  ${mbad ? '✗' : '✓'} 複数被疑薬 ${mn}通り、不一致 ${mbad}件`);

// 参考：系統名の被疑薬が、同系統の具体薬のどれよりも甘くなる組み合わせの数
console.log('■ 参考：系統名の被疑薬が同系統の具体薬より甘い組み合わせ（失敗には数えない）');
for (const u of unk) {
  const mem = cand.filter(d => d.cls === u.cls);
  let cnt = 0; const ex = [];
  for (const d of cand) for (const rx of RXK) for (const conf of [false, true]) {
    const ctx = {rx, conf, years: '', tx: ''};
    const tu = T[evaluate([u], d, ctx).tier];
    const worst = mem.filter(m => m.core !== d.core).map(m => [m.id, T[evaluate([m], d, ctx).tier]]).sort((x, y) => y[1] - x[1])[0];
    if (worst && tu < worst[1]) { cnt++; if (ex.length < 200) ex.push([d.id, rx, conf]); }
  }
  const byDrug = {};
  ex.forEach(([k]) => { byDrug[k] = (byDrug[k] || 0) + 1; });
  console.log(`  ${u.id}：${cnt}通り  投与薬別 ${Object.entries(byDrug).map(([k, v]) => k + '×' + v).join('、') || 'なし'}`);
}

console.log(`\n合格 ${pass}／不合格 ${fail}`);
if (fail) { console.log('\n不合格の内容：'); fails.forEach(f => console.log('  - ' + f)); }
process.exit(fail ? 1 : 0);
