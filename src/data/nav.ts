export type Locale = 'en' | 'ja';

interface Page {
  path: string;
  en: string;
  ja: string;
  keywords?: string;
  // Supplementary entries stay in the reference index and search, outside the reading order.
  referenceOnly?: boolean;
}

interface Section {
  id: string;
  en: string;
  ja: string;
  pages: Page[];
}

// A page belongs to one chapter. The sidebar, contents, previous/next links and
// WebMCP all use this order, with exactly the same paths in both languages.
const overview: Page[] = [
  { path: '/', en: 'Home', ja: 'ホーム', keywords: 'Playwright' },
  { path: '/docs/', en: 'All guides & reference', ja: '目次・リファレンス', keywords: 'index 目次' },
  { path: '/start/', en: 'Where to start', ja: 'はじめての Gua', keywords: '入門 流れ overview quickstart' },
  { path: '/troubleshooting/', en: 'Troubleshooting', ja: 'トラブルシューティング', keywords: 'error failed offline hash mismatch 失敗 エラー タイムアウト 接続 オフライン' },
];

const chapters: Section[] = [
  {
    id: 'engines', en: 'Gua · Game setup', ja: 'Gua · ゲームへの導入',
    pages: [
      { path: '/godot/', en: 'Godot overview', ja: 'Godot の概要' },
      { path: '/godot/ui/', en: 'Install the Godot add-on', ja: 'Godot アドオンの導入', keywords: 'GDScript Control UI' },
      { path: '/godot/testing/', en: 'Write a Godot UI test', ja: 'Godot の UI テスト', keywords: 'Gua.Testing.Godot' },
      { path: '/unity/', en: 'Unity overview', ja: 'Unity の概要' },
      { path: '/unity/ui/', en: 'Install the Unity package', ja: 'Unity パッケージの導入', keywords: 'UPM Toolkit uGUI' },
      { path: '/unity/testing/', en: 'Write a Unity UI test', ja: 'Unity の UI テスト', keywords: 'Gua.Testing.Unity' },
      { path: '/custom-engine/', en: 'Connect a custom game engine', ja: '独自ゲームエンジンへの導入', keywords: '独自エンジン 自作エンジン カスタムエンジン custom engine adapter アダプター C++ C# Gua.Runtime' },
      { path: '/custom-engine/ui/', en: 'Adapt a custom UI framework', ja: '独自 UI フレームワークへの対応', keywords: '独自UI 自作UI カスタムUI ウィジェット widget adapter アダプター Semantic UI Tree Gua.Runtime' },
      { path: '/docs/game-distribution/', en: 'Game distribution builds', ja: 'ゲームの配布構成' },
    ],
  },
  {
    id: 'qa', en: 'Gua QA', ja: 'Gua QA',
    pages: [
      { path: '/qa/', en: 'Install and run a UI test', ja: '導入と最初の UI テスト', keywords: 'CLI install dotnet NuGet サンプル インストール' },
      { path: '/qa/ui-tests/', en: 'Test your own game', ja: '自分のゲームをテストする', keywords: 'UI DLL VSTest .NET Godot Unity' },
      { path: '/qa/profiles/', en: 'Builds, profiles and devices', ja: 'ビルド・プロファイル・端末', keywords: 'gua-qa.json config 設定 iOS' },
      { path: '/qa/results/', en: 'Read local results', ja: 'ローカルの結果を読む', keywords: 'run report result.json envelope.json ui.trx transfer.json レポート' },
      { path: '/qa/visual/', en: 'Compare screenshots', ja: 'Visual テストと基準画像', keywords: 'Visual baseline approve baseline_missing pixel_difference checkpoint SettingsVisual PNG 比較 差分 スクリーンショット' },
      { path: '/qa/cli/', en: 'CLI and exit codes', ja: 'CLI と終了コード', keywords: 'commands gua-qa --help --version コマンド オプション' },
    ],
  },
  {
    id: 'cloud', en: 'Gua Cloud', ja: 'Gua Cloud',
    pages: [
      { path: '/cloud/', en: 'Explore the demo and set up', ja: 'デモとプロジェクト作成', keywords: 'ログイン 開始 sign in organization アカウント' },
      { path: '/cloud/runners/', en: 'Register a runner', ja: 'Runner の登録と接続', keywords: 'Windows macOS WebMCP AI cloud-auth 資格情報' },
      { path: '/cloud/jobs/', en: 'Send results and request jobs', ja: '結果の送信とジョブの依頼', keywords: 'Runner listen 実行 キャンセル Job Attempt run' },
      { path: '/cloud/history/', en: 'Read UI and Visual history', ja: 'UI・Visual の実行履歴', keywords: 'analysis logs 分析ログ 達成率 合格率 一致率 画像 差分 失敗 結果' },
      { path: '/cloud/artifacts/', en: 'Share test results and retry', ja: 'テスト結果の共有と再送', keywords: '成果物 artifacts runs send retry transfer.json PNG MP4 添付 画像 ログ' },
      { path: '/cloud/baselines/', en: 'Review and import baselines', ja: '基準画像の承認と取り込み', keywords: 'Visual baseline import approval.json PR ブランチ' },
      { path: '/cloud/github/', en: 'GitHub triggers and schedules', ja: 'GitHub 連携と定期実行', keywords: 'CI CI/CD CI運用 continuous integration 継続的インテグレーション 自動実行 継続実行 自動トリガー PR push GitHub App GitHub Actions' },
      { path: '/cloud/team/', en: 'Members, roles and usage', ja: 'メンバー・権限・利用枠', keywords: '組織 招待 保存期間 プラン 通知 usage roles invitations webhook' },
    ],
  },
  {
    id: 'testing', en: 'Test & inspect', ja: 'テストと調査',
    pages: [
      { path: '/state-and-wait/', en: 'State, actions and waits', ja: '状態・操作・待機', keywords: 'locator' },
      { path: '/inspector/', en: 'Inspector', ja: 'Inspector', keywords: 'インスペクタ Trace' },
      { path: '/visual-testing/', en: 'Visual assertion API', ja: 'Visual テストの API', keywords: 'Gua.Testing.Visual GuaVisualAssertions.CompareCheckpointAsync ExpectScreenshotAsync checkpoint チェックポイント PNG スクリーンショット' },
      { path: '/recording/', en: 'Recording and replay', ja: '操作の記録と再生', keywords: 'Recording Replay' },
      { path: '/virtual-clock/', en: 'Virtual clock', ja: '仮想時計' },
      { path: '/docs/game-time/', en: 'Game time control', ja: 'ゲーム時間の制御', keywords: 'game_time_v1 StepAsync tick pause slow motion 一時停止 低速' },
      { path: '/docs/guarded-dispatch/', en: 'Guarded dispatch', ja: '誤操作の防止', keywords: 'Guarded dispatch' },
    ],
  },
  {
    id: 'runtime', en: 'Game runtime', ja: 'ゲームの状態と入力',
    pages: [
      { path: '/semantic-ui-tree/', en: 'Semantic UI Tree', ja: 'Semantic UI Tree' },
      { path: '/world-object-tree/', en: 'World Object Tree', ja: 'World Object Tree' },
      { path: '/game-input/', en: 'Game input', ja: 'ゲーム入力' },
    ],
  },
  {
    id: 'ai', en: 'Operate with AI', ja: 'AIから操作する',
    pages: [
      { path: '/ai-coding/', en: 'AI coding and AI players', ja: 'AI コーディングと AI プレイヤー', keywords: 'AIコーディング AI開発 AIプレイヤー Playwright MCP coding agent' },
      { path: '/mcp/', en: 'MCP server', ja: 'MCP サーバー', keywords: 'gui-mcp' },
      { path: '/webmcp/', en: 'Browser-native WebMCP', ja: 'ゲーム向け WebMCP', keywords: 'WebGL gua-webmcp ブラウザ ブラウザー' },
      { path: '/agent-policy/', en: 'Agent exposure policy', ja: 'AI への公開ポリシー', keywords: 'Player Debug' },
    ],
  },
  {
    id: 'api', en: 'Packages & API', ja: 'パッケージと API',
    pages: [
      { path: '/docs/dotnet-packages/', en: '.NET packages', ja: '.NET パッケージ', keywords: 'NuGet Gua.Testing' },
      { path: '/docs/npm-packages/', en: 'npm packages', ja: 'npm パッケージ' },
      { path: '/docs/value/', en: 'Value tools', ja: 'Value ツール' },
      { path: '/docs/gua-runtime/', en: 'Gua.Runtime guide', ja: 'Gua.Runtime 実装ガイド', keywords: '独自エンジン 独自UI custom engine UI framework adapter .NET' },
      { path: '/docs/runtime-adapters/', en: 'Godot API and specification', ja: 'Godot API・仕様', keywords: 'main.gd' },
      { path: '/docs/unity-reference/', en: 'Unity API and specification', ja: 'Unity API・仕様' },
      { path: '/docs/change-audit/', en: 'Change audit', ja: '変更監査' },
      { path: '/docs/github-actions/', en: 'GitHub Actions (Gua Tester)', ja: 'GitHub Actions（Gua Tester）', keywords: 'gua-tester visual-report workflow', referenceOnly: true },
    ],
  },
  {
    id: 'releases', en: 'Release notes', ja: 'リリースノート',
    pages: [
      { path: '/docs/release-1-5-5/', en: 'Gua v1.5.5', ja: 'Gua v1.5.5', keywords: 'Stride Gua.Testing.Stride Rust SDK C++ GuaTesting composite UI 複合 UI' },
      { path: '/docs/release-1-5-4/', en: 'Gua v1.5.4', ja: 'Gua v1.5.4' },
      { path: '/docs/release-1-1-0/', en: 'Gua v1.1.0', ja: 'Gua v1.1.0' },
    ],
  },
];

// "CI" should match the acronym, including CI/CD, without also finding "specification".
export function matchesNavigationTerm(text: string, term: string) {
  return term === 'ci' ? /\bci\b/u.test(text) : text.includes(term);
}

export function navigation(locale: Locale) {
  const prefix = locale === 'ja' ? '/ja' : '';
  function localize(page: Page) {
    return {
      href: prefix + page.path,
      label: page[locale],
      referenceOnly: page.referenceOnly ?? false,
      keywords: [page.en, page.ja, page.path, page.keywords].join(' '),
    };
  }
  return {
    overview: overview.map(localize),
    chapters: chapters.map((chapter) => ({
      id: chapter.id,
      label: chapter[locale],
      pages: chapter.pages.map(localize),
    })),
  };
}
