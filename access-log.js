/* Access log (24/12/2026): records which program the signed-in customer opened, as proof of delivery.
   Login, IP and device are recorded by the database itself; this file only reports the material.
   Fire and forget: it never blocks, never throws and nothing in the app depends on it. */
(function () {
  try {
    var KEY = { url: "https://tjxfjwhpillhudgqtusf.supabase.co", key: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRqeGZqd2hwaWxsaHVkZ3F0dXNmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAzMzE3ODMsImV4cCI6MjA4NTkwNzc4M30.on32sO1OAx9NWZZr4oOA2b2Z_Gk5BesQ7xhtMAMDpXc" };
    if (!KEY.url || !window.fetch) return;
    var LANG = (location.pathname.match(/^\/([a-z]{2})\//) || [])[1] || "en";
    var OPEN = /^\s*(open[A-Za-z0-9]+)\(\s*(?:'([^']*)'|(\d+))?/;
    function email() {
      try { var a = JSON.parse(localStorage.getItem("abatools_auth") || "{}"); return a && a.email; } catch (e) { return ""; }
    }
    function clean(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
    function send(event, item) {
      var m = email();
      if (!m || !item) return;
      fetch(KEY.url + "/rest/v1/rpc/app_track", {
        method: "POST", keepalive: true,
        headers: { apikey: KEY.key, Authorization: "Bearer " + KEY.key, "Content-Type": "application/json" },
        body: JSON.stringify({ p_email: m, p_event: event, p_item: String(item).slice(0, 240), p_lang: LANG })
      }).catch(function () {});
    }
    function title(el) {
      var box = el.closest("[data-slug]");
      var h = el.querySelector("h2,h3,h4") || (box && box.querySelector("h2,h3,h4"));
      return clean((h || el).textContent).slice(0, 110);
    }
    document.addEventListener("click", function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var a = t.closest("a[href]"), href = a ? a.getAttribute("href") || "" : "";
      if (a && (a.hasAttribute("download") || /\.(pdf|zip|xlsx|docx)([?#]|$)/i.test(href))) {
        var file = href.split(/[?#]/)[0].split("/").pop(); try { file = decodeURIComponent(file); } catch (x) {}
        return send("download", (title(a) + " | " + file).replace(/^ \| /, ""));
      }
      var b = t.closest("[onclick]"), m = b && OPEN.exec(b.getAttribute("onclick") || "");
      if (m) send("material_open", title(b) + " | " + m[1] + (m[2] || m[3] ? ":" + (m[2] || m[3]) : ""));
    }, true);
  } catch (e) {}
})();
