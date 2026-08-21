"use strict";

/* ============================================================
   設定項目：ここだけ書き換えれば運用開始できます
   ============================================================ */
var CONFIG = {
  // LINE公式アカウントのID（@を含む）。プロフィールの「LINE公式アカウントQRコード」等から確認できます。
  LINE_ID: "@542widvk",

  // localStorageに保存する計測データのキー名
  STORAGE_KEY: "line_entry_stats"
};

// LINE公式アカウントの遷移先URL（line.meのユニバーサルリンク＝アプリが入っていればアプリ、
// 無ければブラウザでの追加ページへ自動で振り分けられる）
var LINE_URL = "https://line.me/R/ti/p/" + encodeURIComponent(CONFIG.LINE_ID);

/* ============================================================
   流入元（source）の取得
   例: ?source=x_post_01 / ?source=x_profile
   ============================================================ */
function getSource() {
  var params = new URLSearchParams(window.location.search);
  var source = params.get("source");
  if (source) {
    // 同一セッション内でページ遷移しても流入元を引き継げるよう保存
    try {
      sessionStorage.setItem("line_entry_source", source);
    } catch (e) {
      /* プライベートブラウジング等でstorageが使えない場合は無視 */
    }
    return source;
  }
  try {
    return sessionStorage.getItem("line_entry_source") || "direct";
  } catch (e) {
    return "direct";
  }
}

/* ============================================================
   計測処理
   - GA4（gtag）が読み込まれていれば送信
   - 常にlocalStorageにも件数を記録（GA未設定でも最低限の計測ができるように）
   ============================================================ */
function recordLocalStat(eventName, source) {
  try {
    var raw = localStorage.getItem(CONFIG.STORAGE_KEY);
    var stats = raw ? JSON.parse(raw) : {};
    var today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
    var key = today + "|" + eventName + "|" + source;
    stats[key] = (stats[key] || 0) + 1;
    localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(stats));
  } catch (e) {
    // storageが使えない環境では計測をスキップ（ページ動作には影響させない）
  }
}

function trackEvent(eventName, source) {
  if (typeof window.gtag === "function") {
    window.gtag("event", eventName, { source: source });
  }
  recordLocalStat(eventName, source);
}

/* ============================================================
   初期化
   ============================================================ */
document.addEventListener("DOMContentLoaded", function () {
  var source = getSource();

  // ページ訪問の計測
  trackEvent("page_view", source);

  // メインCTAボタン
  var lineBtn = document.getElementById("lineBtn");
  if (lineBtn) {
    lineBtn.href = LINE_URL;
    lineBtn.addEventListener("click", function () {
      trackEvent("line_click", source);
    });
  }

  // 代替導線トグル
  var fallbackToggle = document.getElementById("fallbackToggle");
  var fallbackBox = document.getElementById("fallbackBox");
  if (fallbackToggle && fallbackBox) {
    fallbackToggle.addEventListener("click", function () {
      var isHidden = fallbackBox.hasAttribute("hidden");
      if (isHidden) {
        fallbackBox.removeAttribute("hidden");
        trackEvent("fallback_open", source);
      } else {
        fallbackBox.setAttribute("hidden", "");
      }
    });
  }

  // 代替導線内のLINE ID表示
  var lineIdText = document.getElementById("lineIdText");
  if (lineIdText) {
    lineIdText.textContent = CONFIG.LINE_ID;
  }

  // 代替導線内のブラウザで開くボタン
  var lineBtnFallback = document.getElementById("lineBtnFallback");
  if (lineBtnFallback) {
    lineBtnFallback.href = LINE_URL;
    lineBtnFallback.addEventListener("click", function () {
      trackEvent("line_click_fallback", source);
    });
  }

  // LINE ID コピー機能
  var copyBtn = document.getElementById("copyLineId");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var text = CONFIG.LINE_ID;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          copyBtn.textContent = "コピーしました";
          setTimeout(function () {
            copyBtn.textContent = "コピー";
          }, 1500);
        });
      }
    });
  }
});
