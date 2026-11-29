# 2026-11-29 代表作に『YOU ARE THE CARNIVAL』を時限公開で追加

## 目的と条件

公式サイトのトップと作品一覧に、2026年11月30日 07:30 JST から作品を掲載する。公開時刻までは、公開 API、静的ファイル、サムネイルの直リンクからも作品の中身を取得できないようにする。

## 変更

- `content.kv.json` に KV 用の全件データを保存した。静的正本の29作品に1作品を足した30作品。`publishAt` は `2026-11-30T07:30:00+09:00`。このファイルは `public/` の外にあり、Git の追跡から除外した。
- KV 用の代表作は『YOU ARE THE CARNIVAL』、TALK BACK、ポスト・アニマ、人間（仮）、はじめます。、She Said Yes の順。小見出しはコンテスト名、バッジは「応募作品」。日本語と英語の紹介は、作品サイト原稿 `robot-carnival-mv-site/src/content.json` の `hero.lead` と `theme.logline` をもとにまとめた。依頼指定のクレジットと、YouTube・作品サイトのリンクを入れた。
- `src/worker.js` は公開 GET の `works` から時刻前の作品を外す。認証済み GET は編集用に全件と保存用 ETag を返す。レンダラと英訳辞書にも時刻の判定を加えた。
- サムネイルは採用 JPEG をそのままコピーした。1280 × 720 px、243,692 バイト。保存先は `src/assets/works/you-are-the-carnival.jpg`。配信 URL は既存作品と同じ `/assets/works/` 配下で、Worker が公開条件を確認して返す。
- `public/content.json` は静的アセットが直接配信する。時限公開の作品は入れず、`npm run build` と `npm test` で誤混入を検出する。静的 HTML と英訳辞書にも、今回の作品は含まれない。
- KV 用と静的用の代表作は `lead` に `w-talkback` を指定した。公開前は TALK BACK が表示対象の先頭なので従来の配置になる。公開後は『YOU ARE THE CARNIVAL』が左、TALK BACK が右に並び、X 投稿3件は TALK BACK のカード内に入る。1段目のカードは上端をそろえる。2段目はポスト・アニマと人間（仮）、はじめます。、3段目は全幅の She Said Yes。下段を3列にする `lead-trio` は外した。
- カード内の投稿は、既存の `fitWorkPosts` で列幅に合わせて縮める。`--fit-height: 0` を指定し、高さによる縮小はかけない。1100 px 以下は幅84%の横スクロール。640 px 以下で作品は1列になる。公開前の幅ごとの配置は従来どおり。

## ローカルの確認用コピー

- `.preview/robocani-featured-before-20261129/` は `public/` のコピー。`content.json` は KV 用データから『YOU ARE THE CARNIVAL』の作品データを除いたもの。
- `.preview/robocani-featured-after-20261129/` も `public/` のコピー。`content.json` は KV 用データから該当作品の `publishAt` だけを外したもの。`src/assets/works/you-are-the-carnival.jpg` を同じ相対パスにコピーした。
- 一時フォルダに `scripts/build-content.mjs` と `scripts/pages.mjs` をコピーし、`public` が各確認用フォルダを指すようシンボリックリンクを張って `node scripts/build-content.mjs` と `node scripts/build-content.mjs --check` を実行した。両方の `index.html`、`works/index.html` と英訳辞書は各確認用のデータと一致した。

## 検証

- `npm run build`、`npm test`、変更した JavaScript 5ファイルの `node --check`、`git diff --check` が通った。テストは公開時刻の1 ms前・時刻ちょうど・1 ms後、認証済みの読み込みと模擬保存、不正な日時、描画と英訳を対象にした。
- 一時フォルダで Wrangler 4.118.0 の `wrangler build` を実行した。Worker に含まれる JPEG が元画像とバイト単位で一致した。生成した Worker を `workerd test` で動かし、KV の読み込みを実データで模擬した。1 ms前は API に作品がなく、画像の GET と HEAD は空の 404。時刻ちょうどに API に作品が出て、画像の GET と HEAD は 200。GET の 243,692 バイトは元画像と一致した。
- 静的 JSON、トップ、作品一覧、静的な英訳辞書に作品名・動画 ID・画像パスが入っていないことをファイルから確認した。
- 代表作の並べ替え後に `npm run build`、`npm test`（8件）、`node --check`、`git diff --check` が通った。本番用の `public/index.html`、`public/works/index.html`、`public/script.js` は `HEAD` とバイト一致。コピーの4ページは、カード順、投稿3件の親要素、She Said Yes の全幅指定を `HTMLParser` で確認した。公開後のコピーにある JPEG は元画像とバイト一致。`fitWorkPosts` に模擬の列幅と投稿の高さを渡して、カード内は列幅だけで縮み、`clipBottom` と `keepFooter` の処理が効くことを確認した。
- `leer-creative-archive/public/admin/admin.js` の `validate` と公式サイトの `validateContent` を実データで実行し、KV 用と静的用の双方でエラー0件。`src/official-admin.mjs` は JSON の本文を変換せずに送る。管理画面の変更は不要だった。
- 時限公開を組んだ際の `wrangler dev --local` はサンドボックスでポートの待ち受けが拒否された。代表作の並べ替えでは依頼どおりサーバーを起動していない。ブラウザの表示、X の実際の埋め込み、本番の通信は未確認。

## 頼み8　作品カードのリンクを題の横へ移動

- トップと `/works/` の共有レンダラで、カード下の作品リンクを題の右端に移した。直径36 pxのボタンに18 pxのアイコンを入れた。ホストに応じて X、YouTube、TikTok、Instagram、地球儀を使う。地球儀は作品カード専用なので、シリーズと LINKS のアイコン検証は従来の4種類のまま。読み上げラベルは末尾の矢印を除き、翻訳キーがあれば英語に切り替わる。ホバーの文言は日本語。
- TALK BACK の投稿は、公開前は埋め込み3件、公開後は「詳細を見る」の説明文の直後に名前のリンク3件を1段落で表示する。詳細が無いカードでは投稿リンクを表示しない。公開後の代表作1段目はグリッドの既存の伸長で高さをそろえる。
- `npm run build` で `public/index.html`、`public/works/index.html`、`public/script.js` を再生成した。`npm test` は11件通過。静的データの全29カード、ホスト別アイコン、読み上げラベル、時刻前後の投稿配置を検証した。ローカルの `content.kv.json` も両ページのレンダラに渡し、1 ms前に埋め込み3件、公開時刻ちょうどに30カードと詳細内のリンク3件を確認した。`node --check` と `git diff --check` も通過。
- 画面幅は CSS の指定から計算した。1440・1100・860 px は公開後の代表作が2列。縦型カードの本文幅は順に約208・193・204 pxで、アイコン3個の組は題の下に回る。640 pxは代表作が1列。縦型カードの本文幅は約301 pxで、アイコン3個が題の横に入る。ブラウザでの表示は未確認。確認用コピーは更新していない。

## 本番反映の手順（Claude）

1. `npm run build && npm test` を実行し、`npm run deploy` で Worker と静的アセットを反映する。新しい Worker の配信を確認してから KV を更新する。
2. 認証済みの `GET /api/content` で現行の内容と ETag を取得する。`content.kv.json` の代表作以外に差分があれば現行の内容を残す。代表作は追加作品を先頭に置き、`lead` を `w-talkback` にする。
3. `PUT /api/content` の本文にプロジェクト直下の **`content.kv.json`** を使う。手順2で差分があった場合は、統合した全件データを使う。認証と、その GET の値を指定した `If-Match` を付ける。公開時刻までに更新を済ませる。
4. 公開時刻前は認証済み GET に作品があり、公開 GET と静的 JSON には作品がなく、画像は 404 になることを確認する。07:30 以降は新しいリクエストで公開 GET に作品が出て、画像を取得できる。すでにページを開いている場合は再読み込みする。

今回はローカル変更とテストまで。デプロイ、実 KV への書き込み、コミット、push は未実施。

## 本番反映（2026-11-29 18:04 JST・Claude）

- りあさんのローカル確認のあと「いい感じです！デプロイしてください！」。代表作の並び（7:30 以降＝1段目にロボカニと TALK BACK）、作品カードのリンクを題の右のアイコンにする変更（全カード）、TALK BACK の受賞の報告を「詳細を見る」の中へ、を含む
- 公開前の点検：`npm run build`（変更なし）・`npm test`（11件合格）・本番の最新は bcbfa9a9（11/23）のまま
- `wrangler deploy` → **0d4ce912**。KV は認証つき GET と content.kv.json を比べ、差がロボカニ1件と featured の lead だけなのを確かめてから、If-Match つきで PUT（200・savedAt 2026-11-29T09:04:58.554Z）
- 確認（実測）：公開 GET は作品29・ロボカニなし・lead w-talkback／認証 GET は作品30・ロボカニの publishAt 2026-11-30T07:30:00+09:00／サムネイル画像は 404／静的 content.json にロボカニなし／トップ 200。画面の表示はりあさんがローカルの写しで確認（私は見ていない）
