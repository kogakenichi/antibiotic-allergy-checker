// 回帰チェック用シナリオ
// 書式：[番号, 被疑薬（複数は+で連結）, 有害事象, 確定(true/false), 投与薬, 期待する判定, メモ]
// 有害事象：intol 非アレルギー性 / unknown 詳細不明 / delayed 遅発性軽症皮疹 / urt 即時型蕁麻疹 /
//           ae 即時型血管性浮腫 / anaph アナフィラキシー / scar 重症薬疹 / organ 臓器障害型
// 判定：ok 通常投与可 / caution 慎重投与 / specialist 専門的評価 / avoid 原則回避
'use strict';

const groups = [
 {name: 'A. 仕様メモ10章の主要シナリオ', rows: [
  ['A1', 'AMPC', 'urt', false, 'CFPM', 'ok', '非類似セフェム'],
  ['A2', 'AMPC', 'anaph', false, 'CEX', 'avoid', '同一側鎖＋アナフィラキシー'],
  ['A3', 'CAZ', 'anaph', false, 'AZT', 'avoid', 'CAZ=AZT 同一側鎖'],
  ['A4', 'AMPC', 'scar', false, 'MEPM', 'specialist', 'SCAR・他系統'],
 ]},
 {name: 'B. 共通ルール（非アレルギー性・同一成分・SCAR/臓器障害型）', rows: [
  ['B1', 'AMPC', 'intol', false, 'AMPC/CVA', 'ok', '非アレルギー性は同一成分でも通常投与可'],
  ['B2', 'CTRX', 'intol', false, 'CTX', 'ok', ''],
  ['B3', 'AMPC/CVA', 'urt', false, 'AMPC', 'avoid', '同一有効成分（BLIの有無のみ）'],
  ['B4', 'CAZ', 'delayed', false, 'CAZ/AVI', 'avoid', '同一有効成分'],
  ['B5', 'IPM/CS', 'urt', false, 'REL/IPM/CS', 'avoid', '同一有効成分'],
  ['B6', 'AMPC', 'scar', false, 'PCG', 'avoid', 'SCAR：ペニシリン共通核'],
  ['B7', 'AMPC', 'scar', false, 'CEX', 'avoid', 'SCAR：側鎖同一'],
  ['B8', 'AMPC', 'scar', false, 'CTRX', 'specialist', 'SCAR：側鎖非類似の他系統'],
  ['B9', 'CTRX', 'organ', false, 'CEZ', 'avoid', '臓器障害型：同系統'],
  ['B10', 'CAZ', 'scar', false, 'AZT', 'avoid', 'SCAR：側鎖同一'],
  ['B11', 'MEPM', 'scar', false, 'IPM/CS', 'avoid', 'SCAR：同系統'],
  ['B12', 'MEPM', 'organ', false, 'CTRX', 'specialist', '臓器障害型：他系統'],
  ['B13', 'PIPC', 'scar', false, 'SBT/CPZ', 'avoid', 'SCAR：側鎖類似'],
 ]},
 {name: 'C1. ペニシリン → セフェム', rows: [
  ['C1-1', 'ABPC', 'anaph', false, 'CEX', 'avoid', 'R1同一・アナフィラキシー'],
  ['C1-2', 'ABPC', 'urt', true, 'CEX', 'avoid', 'R1同一・確定例'],
  ['C1-3', 'ABPC', 'urt', false, 'CEX', 'caution', 'R1同一・それ以外'],
  ['C1-4', 'ABPC', 'delayed', false, 'CCL', 'caution', 'R1同一・それ以外（仕様9章-2で線引き確認中）'],
  ['C1-5', 'AMPC', 'unknown', false, 'CEX', 'caution', 'R1ほぼ同一・それ以外'],
  ['C1-6', 'PIPC', 'anaph', false, 'SBT/CPZ', 'specialist', 'R1類似・アナフィラキシー'],
  ['C1-7', 'PIPC', 'urt', true, 'SBT/CPZ', 'caution', 'R1類似・確定例'],
  ['C1-8', 'PIPC', 'urt', false, 'SBT/CPZ', 'ok', 'R1類似・それ以外'],
  ['C1-9', 'AMPC', 'anaph', false, 'CFPM', 'ok', '非類似はアナフィラキシー歴でも可'],
  ['C1-10', 'PCG', 'anaph', false, 'CEZ', 'ok', ''],
  ['C1-11', 'AMPC', 'anaph', false, 'SBT/CPZ', 'ok', '部分的類似は非類似扱い'],
 ]},
 {name: 'C2. ペニシリン → ペニシリン／カルバペネム／AZT', rows: [
  ['C2-1', 'PCG', 'urt', false, 'PIPC', 'avoid', '系統内交差'],
  ['C2-2', 'AMPC', 'delayed', false, 'ABPC', 'avoid', ''],
  ['C2-3', 'PIPC', 'unknown', false, 'PCG', 'avoid', ''],
  ['C2-4', 'AMPC', 'anaph', false, 'MEPM', 'ok', ''],
  ['C2-5', 'AMPC', 'anaph', true, 'AZT', 'ok', ''],
  ['C2-6', 'PCG', 'anaph', false, 'FRPM', 'ok', 'ペネム'],
 ]},
 {name: 'C3. セフェム → セフェム', rows: [
  ['C3-1', 'CTRX', 'urt', false, 'CTX', 'avoid', 'R1同一'],
  ['C3-2', 'CTRX', 'delayed', false, 'CFPM', 'avoid', 'R1同一'],
  ['C3-3', 'CAZ', 'anaph', false, 'CFDC', 'avoid', 'R1ほぼ同一'],
  ['C3-4', 'CTRX', 'urt', false, 'CFDN', 'specialist', 'R1類似・即時型'],
  ['C3-5', 'CTRX', 'delayed', false, 'CXM-AX', 'caution', 'R1類似・遅発'],
  ['C3-6', 'CTRX', 'unknown', false, 'CZOP', 'caution', 'R1類似・不明'],
  ['C3-7', 'CEZ', 'anaph', false, 'CTRX', 'specialist', '非類似・アナフィラキシー'],
  ['C3-8', 'CEZ', 'urt', false, 'CTRX', 'caution', '非類似・即時型'],
  ['C3-9', 'CEZ', 'unknown', false, 'CFPM', 'caution', '非類似・不明'],
  ['C3-10', 'CEZ', 'delayed', false, 'CTRX', 'ok', '非類似・軽症遅発'],
 ]},
 {name: 'C4. セフェム → ペニシリン／カルバペネム', rows: [
  ['C4-1', 'CEX', 'urt', false, 'ABPC', 'avoid', 'R1同一'],
  ['C4-2', 'CCL', 'delayed', false, 'AMPC', 'avoid', 'R1ほぼ同一'],
  ['C4-3', 'SBT/CPZ', 'urt', false, 'PIPC', 'specialist', 'R1類似・即時型'],
  ['C4-4', 'SBT/CPZ', 'delayed', false, 'TAZ/PIPC', 'caution', 'R1類似・他'],
  ['C4-5', 'CTRX', 'anaph', false, 'PCG', 'specialist', '非類似・アナフィラキシー'],
  ['C4-6', 'CTRX', 'urt', false, 'AMPC', 'caution', '非類似・即時型'],
  ['C4-7', 'CTRX', 'unknown', false, 'PCG', 'caution', '非類似・不明'],
  ['C4-8', 'CTRX', 'delayed', true, 'PCG', 'caution', '非類似・確定'],
  ['C4-9', 'CTRX', 'delayed', false, 'PCG', 'ok', '非類似・軽症遅発'],
  ['C4-10', 'CTRX', 'anaph', false, 'MEPM', 'caution', 'セフェム→カルバペネム・アナフィラキシー'],
  ['C4-11', 'CTRX', 'urt', false, 'MEPM', 'ok', 'セフェム→カルバペネム・それ以外'],
 ]},
 {name: 'C5. セフェム／AZT ↔ CAZ系', rows: [
  ['C5-1', 'CAZ', 'urt', false, 'AZT', 'avoid', 'R1同一'],
  ['C5-2', 'TAZ/CTLZ', 'urt', false, 'AZT', 'specialist', 'R1類似・即時型'],
  ['C5-3', 'TAZ/CTLZ', 'delayed', false, 'AZT', 'caution', 'R1類似・他'],
  ['C5-4', 'CTRX', 'anaph', false, 'AZT', 'caution', '非類似・アナフィラキシー'],
  ['C5-5', 'CTRX', 'urt', false, 'AZT', 'ok', '非類似・他'],
  ['C5-6', 'AZT', 'urt', false, 'CAZ', 'avoid', 'R1同一'],
  ['C5-7', 'AZT', 'anaph', false, 'CFDC', 'avoid', 'R1ほぼ同一'],
  ['C5-8', 'AZT', 'urt', false, 'TAZ/CTLZ', 'specialist', 'R1類似・即時型'],
  ['C5-9', 'AZT', 'delayed', false, 'TAZ/CTLZ', 'caution', 'R1類似・他'],
  ['C5-10', 'AZT', 'anaph', false, 'CTRX', 'caution', '非類似・アナフィラキシー'],
  ['C5-11', 'AZT', 'urt', false, 'CTRX', 'ok', '非類似・他'],
  ['C5-12', 'AZT', 'anaph', false, 'AMPC', 'caution', ''],
  ['C5-13', 'AZT', 'urt', false, 'MEPM', 'ok', ''],
 ]},
 {name: 'C6. カルバペネム → カルバペネム／他系統', rows: [
  ['C6-1', 'MEPM', 'anaph', false, 'IPM/CS', 'specialist', '即時型'],
  ['C6-2', 'MEPM', 'urt', false, 'DRPM', 'specialist', '即時型'],
  ['C6-3', 'MEPM', 'delayed', false, 'BIPM', 'caution', '他'],
  ['C6-4', 'MEPM', 'unknown', false, 'TBPM-PI', 'caution', '他'],
  ['C6-5', 'MEPM', 'anaph', false, 'CTRX', 'caution', '他系統・アナフィラキシー'],
  ['C6-6', 'MEPM', 'urt', false, 'AMPC', 'caution', '他系統・即時型'],
  ['C6-7', 'MEPM', 'unknown', false, 'CTRX', 'caution', '他系統・不明'],
  ['C6-8', 'MEPM', 'urt', false, 'AZT', 'ok', 'AZTは即時型でも通常投与可'],
  ['C6-9', 'MEPM', 'anaph', false, 'AZT', 'caution', 'AZT・アナフィラキシー'],
  ['C6-10', 'MEPM', 'delayed', false, 'CTRX', 'ok', '他系統・軽症遅発'],
 ]},
 {name: 'D. 被疑薬が複数（最も厳しい判定を採用）', rows: [
  ['D1', 'AMPC+CTRX', 'urt', false, 'CFPM', 'avoid', 'CTRX→CFPM が同一側鎖'],
  ['D2', 'AMPC+MEPM', 'anaph', false, 'AZT', 'caution', 'MEPM→AZT が慎重投与'],
  ['D3', 'AMPC+CAZ', 'anaph', false, 'CEX', 'avoid', 'AMPC→CEX'],
  ['D4', 'CEZ+AZT', 'delayed', false, 'CTRX', 'ok', 'どちらも通常投与可'],
 ]},
 {name: 'E. 薬剤名不明（系統名）の被疑薬：仕様どおりで問題ないもの', rows: [
  ['E1', 'PEN?', 'urt', false, 'PCG', 'avoid', '系統内交差'],
  ['E2', 'PEN?', 'anaph', false, 'CTRX', 'ok', '非類似セフェム'],
  ['E3', 'PEN?', 'anaph', false, 'MEPM', 'ok', ''],
  ['E4', 'PEN?', 'scar', false, 'CEX', 'avoid', 'SCAR：アミノペニシリンの可能性'],
  ['E5', 'PEN?', 'scar', false, 'CTRX', 'specialist', ''],
  ['E6', 'CEP?', 'urt', false, 'CTRX', 'specialist', '全セフェムを類似扱い'],
  ['E7', 'CEP?', 'delayed', false, 'CEZ', 'caution', '全セフェムを類似扱い'],
  ['E8', 'CEP?', 'anaph', false, 'MEPM', 'caution', ''],
  ['E9', 'CEP?', 'urt', false, 'PCG', 'caution', ''],
  ['E10', 'CEP?', 'scar', false, 'CFPM', 'avoid', 'SCAR：同系統'],
  ['E11', 'CARB?', 'urt', false, 'MEPM', 'specialist', ''],
  ['E12', 'CARB?', 'delayed', false, 'CTRX', 'ok', ''],
  ['E13', 'CARB?', 'anaph', false, 'AZT', 'caution', ''],
 ]},
];

// 薬剤名不明の被疑薬：2026-12-11 ユーザー決定の方針
// ・ペニシリン系（不明）→ CEX/CCL はAMPCと同じ（R1ほぼ同一扱い）、→ SBT/CPZ はPIPCと同じ（類似扱い）
// ・セフェム系（不明）→ ABPC/AMPC/PIPC系・AZT は「類似の可能性」扱い（セフェム同士と同じ）
groups.push({name: 'G. 薬剤名不明の被疑薬：確定方針（2026-12-11）', rows: [
 ['P1', 'PEN?', 'unknown', false, 'CEX', 'caution', 'AMPC と同じ'],
 ['P2', 'PEN?', 'urt', false, 'CCL', 'caution', 'AMPC と同じ'],
 ['P3', 'PEN?', 'delayed', false, 'CEX', 'caution', 'AMPC と同じ'],
 ['P4', 'PEN?', 'anaph', false, 'CEX', 'avoid', 'AMPC と同じ'],
 ['P5', 'PEN?', 'urt', true, 'CEX', 'avoid', 'AMPC（確定）と同じ'],
 ['P6', 'PEN?', 'anaph', false, 'SBT/CPZ', 'specialist', 'PIPC と同じ'],
 ['P7', 'CEP?', 'urt', false, 'AZT', 'specialist', '類似の可能性'],
 ['P8', 'CEP?', 'anaph', false, 'AZT', 'specialist', '類似の可能性'],
 ['P9', 'CEP?', 'delayed', false, 'ABPC', 'caution', '類似の可能性'],
 ['P10', 'CEP?', 'urt', false, 'AMPC', 'specialist', '類似の可能性'],
 ['P11', 'CEP?', 'urt', false, 'PIPC', 'specialist', '類似の可能性'],
 ['P12', 'CEP?', 'scar', false, 'AZT', 'avoid', 'SCAR：側鎖類似の可能性'],
 ['P13', 'CEP?', 'scar', false, 'ABPC', 'avoid', 'SCAR：側鎖類似の可能性'],
 ['P14', 'CEP?', 'delayed', false, 'PCG', 'ok', 'PCGと側鎖を共有するセフェムは収載なし'],
]});

// 要確認ケース（現在なし）。書式：[番号, 被疑薬, 有害事象, 確定, 投与薬, 現状の判定, メモ, {cul: 比較する具体薬}]
const pending = [];

// 文言の確定事項（仕様メモ5章）
const texts = [
 {id: 'T1', cul: 'MEPM', rx: 'urt', cand: 'CTRX', where: 'summary', text: 'カルバペネムからの交差データは限定されるため、注意が必要です。'},
 {id: 'T2', cul: 'MEPM', rx: 'urt', cand: 'CTRX', where: 'reasons', text: 'カルバペネムアレルギー患者で他系統βラクタムへの交差を直接検討したデータは限られるため、実際の投与に際しては注意が必要です。'},
 {id: 'T3', cul: 'PCG', rx: 'scar', cand: 'PIPC', where: 'summary', text: 'ペニシリン系同士（共通の核構造）のため避けます'},
 {id: 'T4', cul: 'MEPM', rx: 'urt', cand: 'IPM/CS', where: 'summary', text: 'カルバペネム間の交差データは限定されるため、注意が必要です。'},
 {id: 'T6', cul: 'CEP?', rx: 'urt', cand: 'CTRX', where: 'summary', text: '被疑薬のセフェムが特定できないため、R1側鎖が類似の可能性ありとして評価しています。'},
 {id: 'T7', cul: 'PEN?', rx: 'urt', cand: 'CEX', where: 'summary', text: '被疑薬がアミノペニシリンならR1側鎖が同一'},
 {id: 'T5', cul: 'AMPC', rx: 'intol', cand: 'CFPM', where: 'summary', text: '非アレルギー性の副作用のため、交差反応性の問題はありません。'},
];

// PEN-FAST（仕様メモ6章）：[番号, 有害事象, 期間, 治療, 期待点数, 判定表示するか, 判定]
const penfast = [
 ['F1', 'anaph', 'le5', 'yes', 5, true, '高い（約50%）'],
 ['F2', 'urt', 'gt5', 'no', 0, true, '非常に低い（<1%）'],
 ['F3', 'urt', 'le5', 'unk', 2, true, '低い（<5%）'],
 ['F4', 'delayed', 'le5', 'yes', 3, true, '中等度（約20%）'],
 ['F5', 'ae', '', '', 2, false, null],
 ['F6', 'scar', 'unk', 'yes', 3, true, '中等度（約20%）'],
 ['F7', 'unknown', 'unk', 'unk', 0, true, '非常に低い（<1%）'],
 ['F8', 'anaph', 'gt5', 'yes', 3, true, '中等度（約20%）'],
 ['F9', 'urt', 'le5', '', 2, false, null],
];

module.exports = {groups, pending, texts, penfast};
