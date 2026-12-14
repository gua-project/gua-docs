# Gua Reference

[Gua の公式ドキュメント](https://core.gua-project.dev/) のソースです。[Gua](https://github.com/gua-project/gua) を Godot、Unity、独自エンジンに組み込み、UI テスト、Visual テスト、AI コーディングに使う方法を扱います。[Gua QA](https://github.com/gua-project/gua-qa) でテストを実行し、[Gua Cloud](https://cloud.gua-project.dev/) でチームに結果を共有できます。

英語版は `/`、日本語版は `/ja/` 配下にあります。翻訳に差異がある場合は英語版を優先します。

## 読み始める場所

| 目的 | English | 日本語 |
| --- | --- | --- |
| 全体の流れと用語 | [Where to start](https://core.gua-project.dev/start/) | [はじめての Gua](https://core.gua-project.dev/ja/start/) |
| 製品別の目次、API、リリースノート | [All guides](https://core.gua-project.dev/docs/) | [目次・リファレンス](https://core.gua-project.dev/ja/docs/) |
| 独自エンジンへの導入 | [Custom engine](https://core.gua-project.dev/custom-engine/) | [独自ゲームエンジン](https://core.gua-project.dev/ja/custom-engine/) |
| 独自 UI の接続 | [Custom UI](https://core.gua-project.dev/custom-engine/ui/) | [独自 UI フレームワーク](https://core.gua-project.dev/ja/custom-engine/ui/) |
| AI による動作確認 | [AI coding](https://core.gua-project.dev/ai-coding/#development) | [AI コーディング](https://core.gua-project.dev/ja/ai-coding/#development) |
| UI・Visual テストと CLI | [Gua QA](https://core.gua-project.dev/qa/) | [Gua QA](https://core.gua-project.dev/ja/qa/) |
| デモ、Runner、履歴、共有 | [Gua Cloud](https://core.gua-project.dev/cloud/) | [Gua Cloud](https://core.gua-project.dev/ja/cloud/) |
| push ごとのテストと定期実行 | [GitHub triggers and schedules](https://core.gua-project.dev/cloud/github/) | [GitHub 連携と定期実行](https://core.gua-project.dev/ja/cloud/github/) |
| 症状から調べる | [Troubleshooting](https://core.gua-project.dev/troubleshooting/) | [トラブルシューティング](https://core.gua-project.dev/ja/troubleshooting/) |

## 開発と確認

`package.json` の `packageManager` に指定した Bun を使います。

```powershell
bun install --frozen-lockfile
bun run dev
```

```powershell
bun test
bun run build
bun run preview
```

`bun run build` は Astro の型チェック、静的サイトの出力、[生成ページの検証](scripts/check-pages.ts) を順に実行します。`dist/` がある場合は `bun run check:pages` だけでも内部リンク、画像、見出し ID、言語リンク、canonical、現在のメニュー項目を確認できます。外部サービスには接続しません。

## 記事と目次を更新する

1. `src/pages/` と `src/pages/ja/` に同じパスの Astro ページを用意します。[DocPage](src/components/DocPage.astro) にタイトル、概要、本文を渡します。見出しの `id` を日英でそろえると、ページ内の目次から移動した節を言語切り替え後も開けます。
2. [nav.ts](src/data/nav.ts) にパス、英語・日本語の表示名、検索に使う用語を追加します。登録順がサイドバー、全体の目次、章内の前後リンク、WebMCP の一覧に反映されます。章を増やしたら [Contents](src/components/Contents.astro) の説明も更新します。旧 `/docs/godot-main-gd/` は移動案内のため一覧から外しています。
3. 日英共通のサンプルは、トップと独自エンジンの [UI テスト](src/data/ui-examples.ts)、[画像比較 API](src/data/visual-examples.ts)、[Gua QA の CLI](src/data/qa-examples.ts) に分けています。最初の 2 つは Gua 1.5.4、CLI の例は [Gua QA 1.0.0](https://github.com/gua-project/gua-qa/releases/tag/gua-qa-v1.0.0) の CLI と同じタグのサンプルに合わせてあります。Godot の設定画面の例はサンプルの依存関係に合わせた Gua 1.5.0 を使います。比較用 PNG は `public/examples/settings-visual/` に置き、ローカルの Run フォルダーや資格情報は含めません。
4. 日英のテストとビルドを通し、プレビューで `/` キーによる目次の絞り込み、モバイルメニュー、現在位置、章内移動と言語切り替えを確認します。

テストのガイドでは、Gua でテストを書き、手元の Gua QA で動作を確かめ、Gua Cloud で自動実行して結果を共有する流れを案内します。既存の GitHub Actions ワークフローの設定例は [Gua Tester の README](https://github.com/gua-project/gua-tester/blob/main/README.ja.md) に集約します。`referenceOnly: true` を付けた補足記事は全体の目次と検索に残り、サイドバーでは記事の閲覧時か絞り込みで一致したときに表示されます。章の番号と前後リンクの対象からは外れます。

## WebMCP

[webmcp-docs](https://www.npmjs.com/package/webmcp-docs) で対応ブラウザーに `list_docs`、`search_docs`、`get_doc` を公開します。`list_docs` は日英の目次をセクション名で絞り込めます。`search_docs` は両言語の本文を横断検索し、`get_doc` は ID またはドキュメントの URL から本文を取得します。記事は Turndown と GFM プラグインで Markdown に変換し、リンク、表、言語付きコードブロック、注意事項を保持します。未対応ブラウザーでは通常のサイトとして閲覧できます。

## 公開

`main` への push で GitHub Actions が GitHub Pages にデプロイします。サイトの公開先は [core.gua-project.dev](https://core.gua-project.dev/) です。初回の GitHub Pages と DNS の設定は [DEPLOYMENT.md](DEPLOYMENT.md) を参照してください。
