"use strict";

// かんたん掲示板 (Simple Board)
// Node.js + Express で作った、ログイン機能つきのサーバーサイドWebアプリケーション。
// 投稿の作成・一覧表示・削除 (CRUD) ができます。データはサーバー内のメモリに保持します。

const express = require("express");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.urlencoded({ extended: false }));
app.use(express.static("public"));

// ---- インメモリのデータストア ----
const posts = []; // { id, author, text, createdAt }
const sessions = new Map(); // sessionId -> { name }

// ---- ユーティリティ ----
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function parseCookies(req) {
  const header = req.headers.cookie || "";
  const cookies = {};
  header.split(";").forEach((pair) => {
    const idx = pair.indexOf("=");
    if (idx > -1) {
      cookies[pair.slice(0, idx).trim()] = decodeURIComponent(pair.slice(idx + 1).trim());
    }
  });
  return cookies;
}

function currentUser(req) {
  const sid = parseCookies(req).session;
  if (sid && sessions.has(sid)) {
    return sessions.get(sid).name;
  }
  return null;
}

function layout(title, body) {
  return `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<link rel="stylesheet" href="/style.css">
</head>
<body>
<header><h1>📋 かんたん掲示板</h1></header>
<main>
${body}
</main>
<footer><p>Simple Board App - Node.js / Express</p></footer>
</body>
</html>`;
}

// ---- ルーティング ----

// トップページ: 投稿一覧 + (ログイン中なら) 投稿フォーム
app.get("/", (req, res) => {
  const user = currentUser(req);
  let body = "";
  if (user) {
    body += `<p>こんにちは、<strong>${escapeHtml(user)}</strong> さん</p>
<form method="post" action="/posts" class="post-form">
  <textarea name="text" rows="3" maxlength="500" placeholder="いまどうしてる？" required></textarea>
  <button type="submit">投稿する</button>
</form>
<form method="post" action="/logout" class="logout-form">
  <button type="submit" class="secondary">ログアウト</button>
</form>`;
  } else {
    body += `<div class="login-box">
<h2>ログイン</h2>
<p>表示名を入力するだけでログインできます（簡易ログイン）。</p>
<form method="post" action="/login">
  <input type="text" name="name" maxlength="30" placeholder="表示名" required>
  <button type="submit">ログイン</button>
</form>
</div>`;
  }

  body += `<h2>投稿一覧</h2>`;
  if (posts.length === 0) {
    body += `<p class="empty">まだ投稿がありません。</p>`;
  } else {
    body += `<ul class="posts">`;
    for (const post of [...posts].reverse()) {
      const date = new Date(post.createdAt).toLocaleString("ja-JP");
      body += `<li class="post">
<div class="post-head"><span class="author">${escapeHtml(post.author)}</span> <span class="date">${escapeHtml(date)}</span></div>
<p class="post-text">${escapeHtml(post.text)}</p>`;
      if (user && user === post.author) {
        body += `<form method="post" action="/posts/${post.id}/delete"><button type="submit" class="danger">削除</button></form>`;
      }
      body += `</li>`;
    }
    body += `</ul>`;
  }
  res.send(layout("かんたん掲示板", body));
});

// ログイン: セッションを作成して Cookie を発行
app.post("/login", (req, res) => {
  const name = (req.body.name || "").trim().slice(0, 30);
  if (!name) {
    return res.redirect("/");
  }
  const sid = crypto.randomBytes(16).toString("hex");
  sessions.set(sid, { name });
  res.setHeader("Set-Cookie", `session=${sid}; HttpOnly; Path=/; SameSite=Lax`);
  res.redirect("/");
});

// ログアウト: セッションを破棄
app.post("/logout", (req, res) => {
  const sid = parseCookies(req).session;
  if (sid) {
    sessions.delete(sid);
  }
  res.setHeader("Set-Cookie", "session=; HttpOnly; Path=/; Max-Age=0");
  res.redirect("/");
});

// 投稿の作成 (ログイン必須)
app.post("/posts", (req, res) => {
  const user = currentUser(req);
  if (!user) {
    return res.status(401).send(layout("エラー", "<p>投稿するにはログインが必要です。</p><p><a href=\"/\">トップへ戻る</a></p>"));
  }
  const text = (req.body.text || "").trim().slice(0, 500);
  if (text) {
    posts.push({ id: crypto.randomUUID(), author: user, text, createdAt: Date.now() });
  }
  res.redirect("/");
});

// 投稿の削除 (自分の投稿のみ)
app.post("/posts/:id/delete", (req, res) => {
  const user = currentUser(req);
  if (!user) {
    return res.status(401).send(layout("エラー", "<p>ログインが必要です。</p><p><a href=\"/\">トップへ戻る</a></p>"));
  }
  const idx = posts.findIndex((p) => p.id === req.params.id && p.author === user);
  if (idx > -1) {
    posts.splice(idx, 1);
  }
  res.redirect("/");
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Simple Board App is running on port ${PORT}`);
});
