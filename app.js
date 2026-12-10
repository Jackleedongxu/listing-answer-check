(function () {
  const S = window.LAC_SAMPLES;
  const E = window.LAC_ENGINE;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const STATUS = {
    answered: "已回答", partial: "只提到，不具体", missing: "未回答",
    conflict: "与评论冲突", risk: "宣称缺依据", qualified: "写清了条件", addressed: "已回应评论", unknown: "需人工判断"
  };
  const ORDER = ["risk", "conflict", "missing", "partial", "qualified", "addressed", "answered", "unknown"];

  let current = S[0];

  function loadSample(p) {
    current = p;
    $("f-title").value = p.title;
    $("f-bullets").value = p.bullets;
    $("f-desc").value = p.description;
    $("f-attrs").value = p.attributes.map(a => a[0] + ": " + a[1]).join("\n");
    $("f-facts").value = p.facts.map(f => f.text + " | " + f.source).join("\n");
    $("f-reviews").value = p.reviews;
    $("f-questions").value = p.questions.map(q => q.q).join("\n");
    document.querySelectorAll("#sample-list .pill").forEach(b => b.classList.toggle("active", b.dataset.id === p.id));
    runCheck();
    renderReplay();
    renderDraft();
  }

  // 从输入框读回当前商品（允许用户改）
  function readProduct() {
    const p = JSON.parse(JSON.stringify(current));
    p.title = $("f-title").value;
    p.bullets = $("f-bullets").value;
    p.description = $("f-desc").value;
    p.attributes = $("f-attrs").value.split("\n").filter(l => l.trim()).map(l => {
      const ascii = l.indexOf(":");
      const full = l.indexOf("：");
      const i = ascii < 0 ? full : (full < 0 ? ascii : Math.min(ascii, full));
      return i < 0 ? [l.trim(), ""] : [l.slice(0, i).trim(), l.slice(i + 1).trim()];
    });
    p.facts = $("f-facts").value.split("\n").filter(l => l.trim()).map(l => {
      const i = l.indexOf("|");
      const text = (i < 0 ? l : l.slice(0, i)).trim();
      const source = i < 0 ? "未注明来源" : l.slice(i + 1).trim();
      const orig = current.facts.find(f => f.text === text);
      return { text, source, risky: orig ? orig.risky : guessRisky(text) };
    });
    p.reviews = $("f-reviews").value;
    p.questions = $("f-questions").value.split("\n").filter(l => l.trim()).map(q => ({ q: q.trim(), type: "" }));
    return p;
  }

  // 用户新加的事实：按关键词粗略关联到有风险的宣称
  function guessRisky(text) {
    const r = [];
    if (/bpa/i.test(text)) r.push("bpa");
    if (/leak/i.test(text)) r.push("leak");
    if (/dishwasher/i.test(text)) r.push("dishwasher");
    if (/hepa/i.test(text)) r.push("hepa");
    return r;
  }

  function renderSummary(results) {
    const counts = {};
    results.forEach(r => counts[r.status] = (counts[r.status] || 0) + 1);
    $("summary").innerHTML = ORDER.filter(s => counts[s]).map(s =>
      `<span class="chip ${s}">${STATUS[s]} ${counts[s]}</span>`).join("") +
      `<span class="chip" style="color:var(--muted)">共 ${results.length} 个问题</span>`;
  }

  function renderResults(results) {
    $("results").innerHTML = results.map(r => {
      const ev = r.evidence || {};
      const evHtml = [
        ev.listing ? `<div><b>Listing：</b>${esc(ev.listing)}</div>` : "",
        ev.fact ? `<div><b>事实库：</b>${esc(ev.fact)}</div>` : "",
        ev.review ? `<div><b>评论：</b>${esc(ev.review)}</div>` : ""
      ].join("");
      return `<div class="qcard">
        <div class="qh"><div><div class="qt">${esc(r.q)}</div><div class="topic">主题：${esc(r.topic)}</div></div><span class="st ${r.status}">${STATUS[r.status]}</span></div>
        <ul>${r.reasons.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
        ${evHtml ? `<div class="ev">${evHtml}</div>` : ""}
        <div class="advice"><b>建议：</b>${esc(r.advice)}</div>
      </div>`;
    }).join("");
  }

  function runCheck() {
    const p = readProduct();
    const results = p.questions.map(q => E.analyzeQuestion(p, q));
    renderSummary(results);
    renderResults(results);
    const stuff = E.stuffing(p);
    const empty = E.emptyAttributes(p);
    let extra = "";
    stuff.forEach(s => extra += `<div class="note warn"><b>标题堆词：</b>${esc(s)}</div>`);
    if (empty.length) extra += `<div class="note warn"><b>属性栏空着：</b>${empty.map(esc).join("、")}。AI 做商品对比时会读属性栏，空着就没法比。</div>`;
    $("extra").innerHTML = extra ? `<h2 style="margin-top:14px">其他发现</h2>${extra}` : "";
  }

  function renderReplay() {
    const rows = E.replay(current);
    const citedName = { listing: "Listing", reviews: "评论", attributes: "属性" };
    $("replay-list").innerHTML = rows.map(r => `
      <div class="rcard">
        <div class="rq">买家问：${esc(r.question)}</div>
        <div class="bubble"><b>示例 AI 回答：</b>${esc(r.text)}</div>
        <div class="cited">回答引用了：${r.cited.map(c => citedName[c] || c).join("、") || "—"}</div>
        ${r.flags.length ? `<div class="flags">${r.flags.map(f => `<div class="flag ${f.level}">${esc(f.text)}</div>`).join("")}</div>` : `<div class="flags"><div class="flag" style="background:var(--ok-soft);color:var(--ok)">没有发现缺依据宣称或负面转述。</div></div>`}
      </div>`).join("");
  }

  function renderDraft() {
    const p = current;
    const d = p.draft;
    const bullets = (t) => t.split("\n").map(b => `<li>${esc(b)}</li>`).join("");
    $("draft-before").innerHTML = `<div class="lt">标题</div><p>${esc(p.title)}</p><div class="lt">五点</div><ul class="lb">${bullets(p.bullets)}</ul>`;
    $("draft-after").innerHTML = `<div class="lt">标题</div><p>${esc(d.title)}</p><div class="lt">五点</div><ul class="lb">${bullets(d.bullets)}</ul>`;
    $("draft-notes").innerHTML = d.notes.map(n => `<li>${esc(n)}</li>`).join("");

    const after = JSON.parse(JSON.stringify(p));
    after.title = d.title;
    after.bullets = d.bullets;
    // 改稿里补了的属性
    after.attributes = p.attributes.map(a => {
      const k = a[0];
      if (p.id === "cup" && k === "Folded Dimensions") return [k, "Folded height about 6 cm"];
      if (p.id === "purifier" && k === "Room Size") return [k, "Up to 10 m²"];
      if (p.id === "purifier" && k === "Noise Level") return [k, "32 dB (sleep mode)"];
      if (p.id === "purifier" && k === "Filter Replacement Interval") return [k, "Every 3–6 months"];
      return a;
    });
    const before = p.questions.map(q => E.analyzeQuestion(p, q));
    const aft = p.questions.map(q => E.analyzeQuestion(after, q));
    $("draft-recheck").innerHTML = `<table class="recheck">
      <thead><tr><th>买家问题</th><th>改前</th><th>改后</th></tr></thead>
      <tbody>${p.questions.map((q, i) => `<tr><td>${esc(q.q)}</td><td><span class="st ${before[i].status}">${STATUS[before[i].status]}</span></td><td><span class="st ${aft[i].status}">${STATUS[aft[i].status]}</span></td></tr>`).join("")}</tbody>
    </table>
    <p class="muted small" style="margin-top:6px">「未回答」不一定要改成「已回答」：洗碗机这类事实库写明未测试的，保持不写，比写一句没依据的话好。</p>`;
  }

  // tabs
  function showView(v) {
    if (v === "about") v = "walkthrough";
    if (!["check", "replay", "draft", "walkthrough"].includes(v)) v = "check";
    document.querySelectorAll(".view").forEach(s => s.hidden = s.id !== "view-" + v);
    document.querySelectorAll(".tab").forEach(t => t.classList.toggle("active", t.dataset.view === v));
  }
  document.querySelectorAll(".tab").forEach(t => t.addEventListener("click", () => showView(t.dataset.view)));

  $("sample-list").innerHTML = S.map(p => `<button class="pill" data-id="${p.id}">${esc(p.name)}</button>`).join("");
  document.querySelectorAll("#sample-list .pill").forEach(b => b.addEventListener("click", () => loadSample(S.find(p => p.id === b.dataset.id))));
  $("btn-check").addEventListener("click", runCheck);
  $("btn-reset").addEventListener("click", () => loadSample(current));

  const params = new URLSearchParams(location.search);
  const sp = S.find(p => p.id === params.get("sample")) || S[0];
  loadSample(sp);
  showView(params.get("view") || "check");
})();
