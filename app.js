/* Minimal SPA router for GitHub Pages (history + 404 rewrite support). */

// Auto-detected; can be overridden if you want.
var BASE_PATH = "";

function getAppEl() {
  var el = document.getElementById("app");
  if (!el) throw new Error("Missing #app");
  return el;
}

function ensureMeta(name) {
  var m = document.querySelector('meta[name="' + name + '"]');
  if (m) return m;
  m = document.createElement("meta");
  m.setAttribute("name", name);
  document.head.appendChild(m);
  return m;
}

function setRobots(content) {
  ensureMeta("robots").setAttribute("content", content);
}

function normalizePath(pathname) {
  // Remove BASE_PATH prefix if present.
  if (BASE_PATH && pathname.indexOf(BASE_PATH) === 0) pathname = pathname.slice(BASE_PATH.length);
  if (!pathname.startsWith("/")) pathname = "/" + pathname;
  return pathname;
}

function read404RewriteParam() {
  // 404.html redirects deep link to: /?p=<encoded original path>
  var u = new URL(window.location.href);
  var p = u.searchParams.get("p");
  if (!p) return null;
  // Clean URL: remove ?p=... from address bar.
  u.searchParams.delete("p");
  window.history.replaceState({}, "", u.pathname + u.search + u.hash);
  try {
    return decodeURIComponent(p);
  } catch (e) {
    return p;
  }
}

function resolveInitialPath() {
  var rewritten = read404RewriteParam();
  if (!rewritten) return window.location.pathname + window.location.search + window.location.hash;
  // rewritten includes pathname+search+hash; we only use pathname for routing.
  // We still preserve hash if it exists, for compatibility with hash URLs.
  return rewritten;
}

function parseRoute(raw) {
  // Prefer hash route if provided (supports /#/privacy/ios).
  var hashIndex = raw.indexOf("#");
  var hash = hashIndex >= 0 ? raw.slice(hashIndex + 1) : "";
  if (hash.startsWith("/")) return hash;

  // Otherwise, use pathname.
  var pathOnly = raw;
  var qIndex = pathOnly.indexOf("?");
  if (qIndex >= 0) pathOnly = pathOnly.slice(0, qIndex);
  if (hashIndex >= 0) pathOnly = pathOnly.slice(0, hashIndex);
  return normalizePath(pathOnly);
}

function renderPage(opts) {
  document.title = opts.title || "Home";
  if (opts.noindex) setRobots("noindex,nofollow");
  else setRobots("index,follow");

  var app = getAppEl();
  app.innerHTML = opts.html;
}

function pageShell(args) {
  return (
    '<div class="wrap">' +
    '<section class="card">' +
    '<header class="hero">' +
    "<h1>" +
    args.h1 +
    "</h1>" +
    '<p class="sub">' +
    args.sub +
    "</p>" +
    "</header>" +
    '<div class="body">' +
    args.body +
    "</div>" +
    "</section>" +
    '<div class="footer">' +
    "© " +
    new Date().getFullYear() +
    " " +
    (args.footer || "") +
    "</div>" +
    "</div>"
  );
}

function escapeHtml(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

var APP_NAME = "Your App";
var DEVELOPER_NAME = "Your Name / Company";
var CONTACT_EMAIL = "you@example.com";
var LAST_UPDATED = "2026-04-10";

function privacyIOSZh() {
  var app = escapeHtml(APP_NAME);
  var dev = escapeHtml(DEVELOPER_NAME);
  var email = escapeHtml(CONTACT_EMAIL);
  var updated = escapeHtml(LAST_UPDATED);

  return pageShell({
    h1: "iOS App 隱私政策",
    sub: "僅供直接輸入網址查看（本頁不會從首頁提供連結）。",
    footer: dev,
    body:
      '<div class="kicker"><span class="dot" aria-hidden="true"></span><span>Last updated: <code>' +
      updated +
      "</code></span></div>" +
      '<div class="prose">' +
      "<p>本隱私政策適用於 <strong>" +
      app +
      "</strong>（以下稱「本服務」），由 <strong>" +
      dev +
      "</strong>（以下稱「我們」）提供。</p>" +
      "<h2>我們收集哪些資料</h2>" +
      "<ul>" +
      "<li>我們不會主動收集可識別你身分的個人資料，除非你自行提供（例如寄信給我們）。</li>" +
      "<li>App 可能會在你的裝置上保存必要的本地資料（例如偏好設定），用於提供功能與改善使用體驗。</li>" +
      "<li>若你啟用崩潰回報或分析（依實際使用的 SDK 而定），可能會收集裝置資訊與使用情況，用於除錯與改善。</li>" +
      "</ul>" +
      "<h2>資料如何使用</h2>" +
      "<ul>" +
      "<li>提供與維護本服務功能。</li>" +
      "<li>改善效能、修復錯誤、提升穩定性。</li>" +
      "<li>回覆你的支援或聯絡需求。</li>" +
      "</ul>" +
      "<h2>資料分享</h2>" +
      "<p>除非為了提供服務所必須（例如你選用的第三方分析/當機回報服務），或法律要求，否則我們不會出售或任意分享你的資料。</p>" +
      "<h2>你的選擇</h2>" +
      "<ul>" +
      "<li>你可以在裝置設定中關閉追蹤或限制分析（若有）。</li>" +
      "<li>你可以刪除 App 以移除本地儲存資料。</li>" +
      "</ul>" +
      "<h2>聯絡我們</h2>" +
      "<p>若你對本隱私政策有任何疑問，請透過 <code>" +
      email +
      "</code> 與我們聯絡。</p>" +
      "<p><small>提醒：GitHub Pages 是公開網站，這個「藏在 router 裡」只是不在首頁放連結，並不是權限保護；只要知道網址就能看到。</small></p>" +
      "</div>",
  });
}

function homeZh() {
  return pageShell({
    h1: "Home",
    sub: "這是一個 GitHub Pages 靜態站點（SPA router）。首頁刻意不提供隱私政策頁的連結。",
    footer: DEVELOPER_NAME,
    body:
      '<div class="kicker"><span class="dot" aria-hidden="true"></span><span>Routing: <code>history</code> + <code>404</code> fallback</span></div>' +
      '<div class="prose">' +
      "<p>你可以直接輸入隱私政策網址來打開，例如：</p>" +
      "<ul>" +
      "<li><code>/privacy/ios</code>（推薦，乾淨網址）</li>" +
      "<li><code>/#/privacy/ios</code>（hash 版本，備援）</li>" +
      "</ul>" +
      "<p>若是 project page（<code>username.github.io/repo</code>），本站會自動推算 base path；真的需要也可在 <code>app.js</code> 手動覆寫 <code>BASE_PATH</code>。</p>" +
      "</div>",
  });
}

function notFound() {
  return pageShell({
    h1: "404",
    sub: "你輸入的路徑不存在。",
    footer: DEVELOPER_NAME,
    body:
      '<div class="kicker"><span class="dot" aria-hidden="true"></span><span>Not Found</span></div>' +
      '<div class="prose"><p>請確認網址是否正確。</p></div>',
  });
}

var ROUTES = {
  "/": function () {
    renderPage({ title: "Home", html: homeZh(), noindex: false });
  },
  "/privacy/ios": function () {
    renderPage({ title: "iOS Privacy Policy", html: privacyIOSZh(), noindex: true });
  },
};

function autoDetectBasePath() {
  // Goal: support both:
  // - user page:   https://user.github.io/privacy/ios
  // - project page:https://user.github.io/repo/privacy/ios
  // without hard-coding "/repo".
  var pathname = window.location.pathname || "/";
  // Normalize trailing slash (except root).
  if (pathname.length > 1 && pathname.endsWith("/")) pathname = pathname.slice(0, -1);

  // If we're at root, base is empty.
  if (pathname === "/") return "";

  var segs = pathname.split("/").filter(Boolean);
  if (segs.length === 0) return "";

  // Prefer the *longest* base that yields a known route other than "/".
  var best = "";
  for (var i = 1; i <= segs.length; i++) {
    var cand = "/" + segs.slice(0, i).join("/");
    var stripped = pathname.slice(cand.length);
    if (stripped === "") stripped = "/";
    if (!stripped.startsWith("/")) stripped = "/" + stripped;
    if (stripped.length > 1 && stripped.endsWith("/")) stripped = stripped.slice(0, -1);
    if (ROUTES[stripped] && stripped !== "/") best = cand;
  }
  if (best) return best;

  // Fallback: if we're likely on project-page home "/repo", treat first segment as base.
  // This avoids breaking home for project pages while still keeping "/privacy/ios" working for user pages.
  var first = "/" + segs[0];
  var possibleHome = pathname === first;
  if (possibleHome) return first;

  return "";
}

function routeTo(path) {
  // Normalize trailing slash.
  if (path.length > 1 && path.endsWith("/")) path = path.slice(0, -1);
  var handler = ROUTES[path];
  if (handler) return handler();
  renderPage({ title: "404", html: notFound(), noindex: true });
}

function go(path) {
  // Supports both history and hash.
  if (path.startsWith("#/")) {
    window.location.hash = path.slice(1);
    return;
  }
  var full = (BASE_PATH || "") + path;
  window.history.pushState({}, "", full);
  routeTo(path);
}

function onPopState() {
  var raw = window.location.pathname + window.location.search + window.location.hash;
  routeTo(parseRoute(raw));
}

function init() {
  BASE_PATH = autoDetectBasePath();

  // Intercept only explicit in-app links (data-link). We keep the homepage link-free by design.
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a[data-link]") : null;
    if (!a) return;
    var href = a.getAttribute("href") || "";
    if (!href) return;
    // External links pass through.
    if (href.startsWith("http://") || href.startsWith("https://")) return;
    e.preventDefault();
    go(href);
  });

  window.addEventListener("popstate", onPopState);
  window.addEventListener("hashchange", onPopState);

  var initialRaw = resolveInitialPath();
  routeTo(parseRoute(initialRaw));
}

init();
