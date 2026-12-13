# 2026-12-13 カニの CM の準グランプリと、ロボカニのラベル（Claude）

## 依頼（りあさん）
- ポートフォリオサイトの実績を更新する（＝PROFILE の年表）
- ロボカニのカードの「応募作品」では ROBOT CARNIVAL に応募していることが分からない → はっきり書く
- カニの受賞を NEWS に入れ、その作品を CM シリーズの先頭に出し、受賞を書く
- デプロイまで

## 変えたこと（content.kv.json と public/content.json の両方）
- NEWS の先頭に `news-crab-cm-award`（2026.12・AWARD）。リンクは AILand Studio の結果発表 https://x.com/AILAND_STUDIO/status/2131676668444262561
- 年表の最後に `tl-crab-cm`（2026.12「待て。 🏆」・award）
- CM シリーズ：`w-cm-matte` を先頭へ移し、`badgeType: award`・「準グランプリ」／Runner-up Grand Prix。説明の末尾に受賞を1文。シリーズの説明にも受賞を1文
- ロボカニ（`w-you-are-the-carnival`・KV だけにある作品）：ラベルを「ROBOT CARNIVAL AI FILM CONTEST 応募」／ROBOT CARNIVAL AI FILM CONTEST Entry（ほかの応募作のラベル「Zopia AI動画コンテスト 応募」と同じ形）
- 賞の英訳 Runner-up Grand Prix は私が付けた（大会の英語表記は確かめていない）

## 公開
- `npm run build`（index・works・script.js を再生成）・`npm test`（11件合格）。足した行にコメントが無いことを diff で確かめた
- 公開前の本番は 0d4ce912（11/29・HEAD と同じ）→ `wrangler deploy` で **9b57b9d6**
- KV：認証つき GET が 11/29 に入れた内容のままなのを確かめ、If-Match つきで content.kv.json を PUT（200・savedAt 2026-12-13T02:16:46.924Z）
- 確認（実測・公開 GET）：NEWS の先頭が受賞・CM の1枚目が『待て。』で award のラベル・ロボカニのラベル・年表の最後。トップ 200。画面の見た目は見ていない（りあさんに見てもらう）
- コミット・push はしていない
