# 2026-12-27 『アドベント可憐ダー』の動画を、歌詞の字幕つきの版に差し替え

## 目的と条件
- りあさんの言葉（12/27）：「ポートフォリオサイトにも、リリックがついているやつで上げておいてほしい。」
- 差し替えるのは動画だけ。カードの絵・題・説明の文・並びは変えない
- 元：`10)自主制作/20261205_手描きアニメMV/30_MV/リリックモーション_1226/アドベント可憐ダー_きみ行きの星_リリックつき_4K_冒頭1秒付き.mp4`（3840×2160・24fps・189.67秒・H.264＋AAC。頭の1秒は表紙の絵で無音）。元は書き換えていない

## やったこと
- 1920×1080 の HLS にした（4K から縮めるだけ。拡大・アップスケールなし）
  - `ffmpeg -i <元> -vf "scale=1920:1080:flags=lanczos,format=yuv420p" -af "aresample=async=1:first_pts=0" -r 24 -c:v libx264 -preset slow -crf 20 -maxrate 6M -bufsize 12M -g 48 -keyint_min 48 -sc_threshold 0 -c:a aac -b:a 160k -f hls -hls_time 6 -hls_playlist_type vod -hls_segment_filename seg_%03d.ts index.m3u8`
  - 置き場：`public/assets/works/advent-karendar-lyrics/`（新しい名前。同じ URL のまま中身を替えると、見る人のブラウザに古い区切りが残ることがあるため）
- `public/content.json` と `content.kv.json`（git の外）の `w-advent-karendar.video.src` を `assets/works/advent-karendar-lyrics/index.m3u8` に変えた（ほかの欄は変更なし）。`npm run build` で `public/index.html`・`public/works/index.html` の再生ボタンのパスも変わった
- `npm run build` → `npm test` → `XDG_CONFIG_HOME=~/.wrangler-ria npm run deploy` → KV を If-Match つきで PUT
- 古い `public/assets/works/advent-karendar/`（33ファイル）を、本番で新しい動画が配られているのを確かめたあとで消した。消す前に、33ファイルとも git に入っていて変更が無いのを確認（前の版は git の履歴で見られる）。カードの絵 `advent-karendar.jpg` は残した

## 確認したこと（実測）
- HLS：区切り 32、合計 138 MB（du で 141,440 KB）、いちばん大きい区切り seg_010.ts が 5,299,532 バイト（25 MiB の上限の内）、再生リストの長さ合計 189.667 秒、映像 h264 1920×1080 24fps・音声 aac、`ffmpeg -f null` の復号エラー 0 行
- テスト 11本すべて通過。build の差分はパスの変更だけで、足した行にコメントと手元のパス無し
- 公開前の本番の版 af955900-ce10-488d-b86f-b173ca9781a1 → 公開後 41c38ce9-e4a5-4062-86e3-fe051771760b
- KV：公開の前に、取り出した今の中身と `content.kv.json` を比べ、差が `works[5].video.src` の1か所だけ（savedAt を除く）なのを確かめてから PUT → 200（savedAt 2026-12-27T03:30:05Z）。GET は `accept-encoding: identity`
- 本番の `/api/content`（公開の GET）：`w-advent-karendar.video.src` ＝ `assets/works/advent-karendar-lyrics/index.m3u8`、作品は33件
- 本番から取った `index.m3u8`・seg_000・seg_005・seg_010・seg_015・seg_025・seg_031 の sha256 が手元と一致。`/`・`/works/`・`advent-karendar.jpg` は 200。トップの HTML に新しいパスが2か所

## 省いた確認
- ブラウザでの見た目と再生（歌詞の字幕が出るか・頭の1秒の表紙・音）は見ていない。りあさんの確認待ち
- 区切りは32本中7本だけ本番と照合（残りは未照合）

## 残り
- 古い置き場を消したあとの再デプロイはしていない。本番の静的アセットには、次の公開まで旧 `advent-karendar/` の33ファイルが残る（表示には使われない）
- git のコミットとプッシュはまだ（頼まれたら）。新しい置き場は未追跡、旧置き場の削除は作業ツリーの変更のまま
