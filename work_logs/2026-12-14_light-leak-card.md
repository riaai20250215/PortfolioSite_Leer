# 2026-12-14 代表作に『LIGHT LEAK』を追加・サイトの中で再生

## 目的と条件
- りあさんの頼み（12/13 21:10）「直した4Kバージョンを、普通に私のポートフォリオサイトの方に掲載しておいて。代表作の『Sayloud, Yes!』（＝She Said Yes）の隣に掲載してほしいかな。左に。」
- 12/13 23:45「ポートフォリオサイトも。一旦はもう更新しちゃってよくて。ポートフォリオサイトは最終的にまたバージョンアップしたやつで差し替える」
- 12/14 の選択：「サイトの中で再生（推奨）」＝カードの絵を押すと、その場の窓で再生する
- 応募の X 投稿（12/16 の結果まで消さない・直さない）には触らない。カードのリンクにも応募の投稿は載せていない（足すかはりあさんに聞く）

## やったこと
- 動画：`10)自主制作/20261207_Higgsfield_RUNTIME/60)LENS_レンズ越しの彼女/80_提出/コンテスト後用_頭の音なおし/LIGHTLEAK_4K_透かしあり.mp4` を 1920×1080 の HLS にした
  - `ffmpeg -i <元> -vf "scale=1920:1080:flags=lanczos,format=yuv420p" -c:v libx264 -preset slow -crf 20 -maxrate 6M -bufsize 12M -g 48 -keyint_min 48 -sc_threshold 0 -c:a aac -b:a 160k -f hls -hls_time 6 -hls_playlist_type vod -hls_segment_filename seg_%03d.ts index.m3u8`
  - 置き場：`public/assets/works/light-leak/`（index.m3u8 と seg_000〜014.ts・合計 55.2 MB・いちばん大きい区切りで 5.05 MB。Workers の1ファイル 25 MiB の上限の内）
- 表紙：`80_提出/LIGHTLEAK_表紙_題の絵.png`（2720×1536）を 16:9 に切って 1280×720 にした → `public/assets/works/light-leak.jpg`（52 KB）
- 再生の道具：hls.js 1.5.13（cdnjs・ナレッジサイトと同じ版）を `public/assets/vendor/hls.min.js` に置いた（sourceMappingURL の行は外した）。Safari は hls.js を使わずそのまま再生
- 作品データ：`w-light-leak` を `w-she-said-yes` の前に入れた（`content.kv.json` と `public/content.json` の両方）。She Said Yes の `wide` を外した（2列の中で LIGHT LEAK と並ぶため）。代表作の説明の文に「実写の海辺に手描きアニメを重ねた短編」を足した
- 作品の新しい欄 `video: { src }`：`.m3u8` か `.mp4` の相対パスだけ通す（validateContent も同じ判定）。あるとカードの絵に再生ボタン、題の横に再生のアイコンを出す。押すと `<dialog class="video-dialog">` が開く（閉じると止めて読み込みも捨てる）
- 2列のシリーズ（代表作）は横スライドにしない（作品が6枚になったため。トップの1シリーズ5枚の上限は、2列のシリーズには効かせない）
- テスト `scripts/timed-works.test.mjs` の代表作の並び（6枚）と、She Said Yes が wide でないこと、LIGHT LEAK に再生が2つあることを直した

## 確認したこと（実測）
- HLS：再生リストの合計 89.583 秒（元と同じ）、1920×1080・24fps・H.264／AAC、`ffmpeg -f null` でデコードの誤り 0
- `npm run build` → `npm test` 11本すべて通過
- 足した行に HTML・CSS・JS のコメント無し、`/Users/` などの私的な文字列無し
- 公開前の本番の版 9b57b9d6（12/13）を確認 → `XDG_CONFIG_HOME=~/.wrangler-ria npm run deploy` → **83a1c9e6-f6ba-4516-874a-dd57f9ec25c5**
- KV：取り出した今の中身と `content.kv.json` を比べ、違いが自分の変更（LIGHT LEAK の追加・She Said Yes の wide・代表作の説明）だけなのを確かめてから、If-Match つきで PUT → 200（savedAt 2026-12-14T09:18:49Z）
- 公開の `/api/content` で代表作の並びが carnival → TALK BACK → ポスト・アニマ → 人間（仮） → LIGHT LEAK → She Said Yes
- `/`・`/works/`・表紙・hls.min.js・index.m3u8・seg_000／seg_014 が 200。content-render.js・script.js・style.css・index.m3u8・seg_007・hls.min.js の sha256 が手元と一致

## 省いた確認
- ブラウザでの見た目と再生の確認はしていない（決まりどおり、画面はりあさんに見てもらう）

## 残り
- 後で TapNow の 1080P で作り直した版に差し替える：`public/assets/works/light-leak/` の中身を同じ名前の HLS で入れ替えるだけ（作品データはそのまま）
- カードに応募の X 投稿のリンクを足すか（今は無し）
- git のコミットとプッシュはまだ（頼まれたら）
