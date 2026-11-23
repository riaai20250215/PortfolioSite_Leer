# 2026-11-22 代表作に She Said Yes（21:9 の横長）・CM シリーズを追加

## 依頼（りあさん 2026-11-22 夕）
- Framia の CPP 用に作ったウェディング動画を、代表作の「ポスト・アニマ／人間（仮）」の下に。21:9 なので大きく
- カニのコンテスト（日本直販 AI CM AWARD）の動画を、広告系のシリーズとしてまとめる

## したこと
- プル：リポジトリは origin/main と同じ（1e636f0）。本番の KV（/api/content）と public/content.json も savedAt 以外は同じだった
- `content.json`：
  - 代表作に `w-she-said-yes`（`wide: true`・サムネイル `assets/works/she-said-yes.jpg`＝動画の冒頭用の横長 1920×836）。YouTube Mj-mUICxdDQ・X 2124412576310153264。バッジ「Framia で制作」（CPP の認定の前なので CPP とは書いていない）。代表作の説明文に「実写のウェディングショートフィルム」を足した
  - シリーズ `commercial`（CM シリーズ・縦型）を、リリックモーションの後に。投稿済みの7本（第1〜7弾）を新しい順。サムネイルは各動画の採用サムネイル（720×1280）。シリーズの見出しの下にコンテストのページへの一文
  - X に予約中の3本（L1・C2・C1）は、公開されてから足す
- `content-render.js`：`work.wide === true` のカードに `work-card--wide`。`style.css`：段いっぱい（grid-column 1 / -1）・サムネイル 21:9
- `npm run build`・`npm test` 通過（29 works）。headless の Chrome で /works/ を撮って、横長のカードが代表作の3段目に段いっぱいで出るのを確認（りあさんの Chrome は使っていない）

## 残り
- デプロイ（`XDG_CONFIG_HOME=~/.wrangler-ria npm run deploy`）と KV の PUT は、Claude Code の自動の判定で止められたので、りあさんの了承待ち
- コミットはしていない
