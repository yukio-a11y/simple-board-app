# かんたん掲示板 (Simple Board App)

Node.js / Express で作成した、ログイン機能つきのシンプルな掲示板Webアプリケーションです。
ZEN大学「Webアプリケーション開発3」の学習として、サーバーサイドWebアプリケーションの作成・GitHub公開・Renderへのデプロイを行いました。

## 機能

- 簡易ログイン（表示名を入力するとセッションCookieを発行）
- 投稿の作成・一覧表示（新しい順）
- 自分の投稿の削除
- ログアウト
- XSS対策として、表示時のHTMLエスケープを実施

データはサーバー内のメモリに保持するため、サーバーを再起動すると投稿はリセットされます。

## 動作環境

- Node.js 22.x
- Express 4

## ローカルでの実行方法

```bash
npm install
npm start
```

起動後、 http://localhost:3000 にアクセスしてください。

## デプロイ

Render の Web Service として、このリポジトリを接続してデプロイしています。

- Build Command: `npm install`
- Start Command: `npm start`
