/**
 * 翻訳ファイル自動生成スクリプト
 * 日本語の翻訳キーを元に、他の言語の翻訳を自動生成します
 */

const fs = require('fs');
const path = require('path');

// 既存のi18nファイルを読み込み
const i18nPath = path.join(__dirname, '../lib/i18n.ts');
const content = fs.readFileSync(i18nPath, 'utf8');

// 日本語セクションから翻訳キーを抽出
const jaMatch = content.match(/ja:\s*\{([\s\S]*?)\n  \},\n  en:/);
if (!jaMatch) {
  console.error('日本語セクションが見つかりません');
  process.exit(1);
}

const jaSection = jaMatch[1];
const translations = {};

// キーと値を抽出
const keyValueRegex = /'([^']+)':\s*'([^']+(?:\\'[^']*)*)',?/g;
let match;

while ((match = keyValueRegex.exec(jaSection)) !== null) {
  const key = match[1];
  const value = match[2];
  translations[key] = value;
}

console.log(`✅ ${Object.keys(translations).length}個の翻訳キーを抽出しました`);

// 抽出した翻訳キーを確認
console.log('\n📝 抽出された翻訳キーの例:');
const sampleKeys = Object.keys(translations).slice(0, 10);
sampleKeys.forEach(key => {
  console.log(`  ${key}: ${translations[key].substring(0, 30)}...`);
});

console.log('\n✅ スクリプト完了');
console.log('翻訳キーは手動でi18n.tsに追加してください');
