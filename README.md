# LINE登録はこちら（X→LINE登録離脱防止 専用ページ）

要件定義書（初期版）に基づく実装です。GitHub Pagesでの無料公開を前提にしています。

## ファイル構成
```
line-entry-page/
├── index.html   … ページ本体
├── style.css    … デザイン
├── script.js    … LINE遷移・計測処理
└── README.md    … このファイル
```

## 公開前に必ず設定すること

### 1. LINE公式アカウントIDの設定（必須）
`script.js` の先頭にある `CONFIG.LINE_ID` を、実際のLINE公式アカウントID（`@`から始まるID）に書き換えてください。

```js
var CONFIG = {
  LINE_ID: "@XXXXXXXX",   // ← ここを実際のIDに変更
  ...
};
```

`index.html` 内の `<noscript>` に書かれているURLの `%40XXXXXXXX` の部分も、JavaScript無効時の保険用に同様に書き換えてください（任意ですが推奨）。

### 2. Google Analytics（任意）
`index.html` の `<head>` 内にコメントアウトされたGA4のタグがあります。計測にGA4を使う場合はコメントを外し、`G-XXXXXXXXXX` を実際の測定IDに書き換えてください。GAを設定しなくても、後述のlocalStorageによる簡易計測は動作します。

## デプロイ方法（GitHub Pages）
1. GitHubに新しいリポジトリを作成する
2. このフォルダ（`line-entry-page/`）の中身をリポジトリ直下、または任意のサブフォルダにpushする
3. リポジトリの Settings → Pages で、公開ブランチとフォルダを指定する
4. 数分後、`https://<ユーザー名>.github.io/<リポジトリ名>/` （またはサブフォルダ配下）でページが表示される

## X投稿での使い方（流入元の識別）
URLの末尾に `?source=識別名` を付けて投稿・プロフィールごとに使い分けます。

```
https://example.github.io/line/?source=x_post_01
https://example.github.io/line/?source=x_profile
https://example.github.io/line/?source=x_post_02
```

`source` が付いていない場合は `direct` として記録されます。

## 計測できる内容（初期版）
- `page_view` … ページ訪問（source別）
- `line_click` … メインCTA「LINEアプリで開く」のクリック
- `fallback_open` … 「LINEが開かない場合はこちら」を開いた回数
- `line_click_fallback` … 代替導線内の「ブラウザでLINEを開く」のクリック

GA4を設定していれば上記がGAのイベントとして送信されます。GA未設定でも、ブラウザのlocalStorageに記録されるため、開発者ツールのConsoleで以下を実行すれば確認できます（あくまで簡易確認用。第三者への公開集計には使えません）。

```js
JSON.parse(localStorage.getItem("line_entry_stats"))
// => { "2026-08-21|page_view|x_post_01": 3, "2026-08-21|line_click|x_post_01": 2, ... }
```

## 実装済み（初期版・要件書 第15章 必須機能）
- [x] 専用ページ表示
- [x] スマートフォン対応（レスポンシブ、タップしやすい大ボタン）
- [x] LINE公式アカウントへの遷移ボタン
- [x] LINEが開かない場合の代替案内（LINE ID手動検索・ブラウザで開く）
- [x] Xからのアクセス対応（Xアプリ内ブラウザでも崩れないデザイン）
- [x] 流入元URLパラメータ対応（`?source=`）
- [x] LINEボタンクリック計測（GA4 + localStorage）

## 意図的に実装していない項目（要件書どおり）
LINEユーザー情報取得、LINE Messaging API、プロラインAPI連携、データベース、ログイン機能、管理画面、決済機能は初期版のスコープ外です。

## 今後の拡張（フェーズ2以降の想定）
- GAのイベントに投稿別・端末別のディメンションを追加して分析を強化
- プロライン側の友だち追加数・アンケート回答数と突き合わせて、X投稿→LINE登録までのコンバージョン分析を構築（要件書 第16〜18章）
