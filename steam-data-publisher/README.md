# steam-data-publisher (standalone)

- Playwright + Stealth Plugin で **SteamDB** をスクレイピングし、Trending / Most Played の appId を JSON に書き出します。
- Cloudflare保護を突破するため、playwright-extraとpuppeteer-extra-plugin-stealthを使用しています。
- 毎日 GitHub Actions (Xvfb使用) で実行 → Cloudflare Pages に `dist/trending.json` / `dist/most_played.json` を置く想定。
- アプリ（suisenapp）は Pages の JSON を優先取得し、失敗時のみ従来のオンライン取得にフォールバックする運用を想定しています。

## 使い方（ローカル）
```bash
cd steam-data-publisher
npm install
npx playwright install chromium --with-deps
npm run fetch
# => dist/trending.json, dist/most_played.json が生成されます
```

## GitHub Actions テンプレート
- `.github/workflows/steam-data-publish.yml` に雛形を入れてあります（このフォルダ内なので本番運用する場合はリポジトリ直下 `.github/workflows/` に移動してください）。
- 必要なシークレット: `CF_PAGES_API_TOKEN`, `CF_ACCOUNT_ID`（Cloudflare Pages Direct Upload を使う場合）。
- `projectName` に Pages プロジェクト名を設定。
- スケジュールは `0 3 * * *`（UTC）で毎日1回。
- **Xvfb（仮想ディスプレイ）を使用してheaded modeで実行**し、Cloudflare保護を突破します。

## 出力フォーマット
```json
trending.json (SteamDB Trending Steam Games 上位300件)
{
  "fetchedAt": "2025-11-27T00:00:00.000Z",
  "appIds": [ "3564740", "2373990", ... ]   // 最大300件
}

most_played.json (SteamDB Most Played 上位100件)
{
  "fetchedAt": "2025-11-27T00:00:00.000Z",
  "appIds": [ "730", "570", ... ]   // 最大100件
}
```

## 実装メモ
- SteamDB の2つのページから別々にデータを取得：
  - `https://steamdb.info/stats/trendingfollowers/` - Trending Steam Games（300件、3ページ分）
  - `https://steamdb.info/charts/` - Most Played（100件、1ページ分）
- `data-appid` 属性を持つテーブル行から App ID を抽出。
- Cloudflare保護を突破するため：
  - playwright-extra + puppeteer-extra-plugin-stealth を使用
  - headed mode (Xvfbで仮想ディスプレイ) で実行
  - 人間らしいマウス移動・スクロール動作をシミュレート
  - Cloudflareチャレンジを自動検知・待機
  - Cloudflareチェックボックスを自動クリック
- ページネーションで複数ページを自動的に巡回。
- 失敗時のリトライや構造変更検知は未実装なので、運用開始後に必要なら追加してください。

## 注意
- ここは suisen リポジトリ内の「別プロジェクト」フォルダです。ワークフローを有効化する場合はファイルをリポジトリ直下の `.github/workflows/` に移動するか、必要に応じてパスを調整してください。
- Cloudflare保護のため、headless modeでは動作しません。ローカルではheaded mode、GitHub ActionsではXvfbを使用します。
