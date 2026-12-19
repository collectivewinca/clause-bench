/* ClauseBench — Frontier Signal (vanilla JS, zero external dependencies) */
(function () {
  "use strict";

  var MIN_CHARS = 80;
  var MAX_CHARS = 35000;
  var DEFAULT_BENCHMARK = "zillow-ntreis-2026-12";
  var DEFAULT_SAMPLE = "silent-saas-tos";

  var state = {
    samples: [],
    deals: [],
    dimensions: [],
    activeSampleId: null,
    running: false,
    expanded: {},
    redlines: [],
  };

  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeUrl(value) {
    try {
      var url = new URL(String(value), window.location.origin);
      return url.protocol === "http:" || url.protocol === "https:" ? url.href : "#";
    } catch (err) {
      return "#";
    }
  }

  function num(value) {
    var n = Number(value);
    return Number.isFinite(n) ? n : 0;
  }

  function fmt(n) {
    return num(n).toLocaleString("en-US");
  }

  function scoreBand(score) {
    if (score >= 8) return { label: "Strong Control", cls: "badge-ok", cell: "t-ok" };
    if (score >= 5) return { label: "Medium Risk", cls: "badge-warn", cell: "t-warn" };
    return { label: "High Risk", cls: "badge-danger", cell: "t-danger" };
  }

  function postureClass(posture) {
    switch (posture) {
      case "3rd-Party Training Banned":
      case "All AI Training Banned":
        return "badge-ok";
      case "Named Partner Training Licensed":
        return "badge-warn";
      case "MCP Ephemeral Query Only":
        return "badge-indigo";
      default:
        return "badge-neutral";
    }
  }

  function copyIcon() {
    return (
      '<svg class="icon" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">' +
      '<rect x="5.5" y="5.5" width="8" height="8" rx="1.5" stroke="currentColor" stroke-width="1.4"/>' +
      '<path d="M10.5 3.5v-.5a1.5 1.5 0 0 0-1.5-1.5H4A1.5 1.5 0 0 0 2.5 3v5A1.5 1.5 0 0 0 4 9.5h.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>' +
      "</svg>"
    );
  }

  function downloadIcon() {
    return (
      '<svg class="icon" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">' +
      '<path d="M8 2v8m0 0 3-3m-3 3L5 7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M2.5 11.5v1A1.5 1.5 0 0 0 4 14h8a1.5 1.5 0 0 0 1.5-1.5v-1" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>' +
      "</svg>"
    );
  }

  function chevronIcon() {
    return (
      '<svg class="chev" width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true" focusable="false">' +
      '<path d="M3 1.5 7 5l-4 3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      "</svg>"
    );
  }

  async function fetchJson(url, options) {
    var res = await fetch(url, options);
    var data = null;
    try {
      data = await res.json();
    } catch (err) {
      data = null;
    }
    if (!res.ok) {
      throw new Error((data && data.error) || "Request failed (" + res.status + ")");
    }
    return data;
  }

  /* ---------------- Contract input ---------------- */

  function updateCounter() {
    var text = $("contract-text").value;
    var n = text.length;
    var counter = $("char-counter");
    counter.textContent = fmt(n) + " / 35,000";
    var invalid = n < MIN_CHARS || n > MAX_CHARS;
    counter.classList.toggle("is-invalid", invalid);
    $("char-hint").textContent = invalid
      ? n === 0
        ? "minimum 80 characters"
        : n < MIN_CHARS
          ? "need " + (MIN_CHARS - n) + " more characters"
          : "over the 35,000 character limit"
      : "ready to audit";
    syncRunButton();
  }

  function syncRunButton() {
    var n = $("contract-text").value.trim().length;
    $("run-audit-btn").disabled = state.running || n < MIN_CHARS || n > MAX_CHARS;
  }

  function applySample(sample) {
    if (!sample) return;
    state.activeSampleId = sample.id;
    $("contract-text").value = sample.text || "";
    $("contract-source").textContent = sample.description || sample.label || "";
    $("contract-tag").textContent = sample.tag || "";
    var select = $("benchmark-select");
    if (sample.recommended_benchmark_id && select.querySelector('option[value="' + sample.recommended_benchmark_id + '"]')) {
      select.value = sample.recommended_benchmark_id;
    }
    Array.prototype.forEach.call(document.querySelectorAll("#sample-pills .pill"), function (btn) {
      var active = btn.dataset.id === sample.id;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    updateCounter();
  }

  function renderSamplePills() {
    var wrap = $("sample-pills");
    wrap.innerHTML = state.samples
      .map(function (s) {
        return (
          '<button type="button" class="pill" data-id="' +
          escapeHtml(s.id) +
          '" data-band="' +
          escapeHtml(s.expected_band) +
          '" aria-pressed="false">' +
          '<span class="pill-dot" aria-hidden="true"></span>' +
          escapeHtml(s.label) +
          "</button>"
        );
      })
      .join("");
  }

  function populateBenchmarkSelect() {
    var select = $("benchmark-select");
    select.innerHTML = state.deals
      .map(function (d) {
        return (
          '<option value="' +
          escapeHtml(d.id) +
          '">' +
          escapeHtml(d.title) +
          " (" +
          escapeHtml(d.protection_score) +
          "/10)</option>"
        );
      })
      .join("");
    if (select.querySelector('option[value="' + DEFAULT_BENCHMARK + '"]')) {
      select.value = DEFAULT_BENCHMARK;
    }
  }

  /* ---------------- Audit run ---------------- */

  function showStatus(html) {
    $("audit-status").innerHTML = html;
  }

  async function runAudit() {
    var text = $("contract-text").value.trim();
    if (text.length < MIN_CHARS || text.length > MAX_CHARS) return;

    state.running = true;
    syncRunButton();
    $("audit-results").hidden = true;

    var startedAt = performance.now();
    showStatus(
      '<div class="loading" role="status">' +
        '<span class="spinner" aria-hidden="true"></span>' +
        "<span>Running 2 concurrent Fireworks Nexus Auto turns — evidence audit + protective redlines…</span>" +
        '<span class="loading-elapsed" id="elapsed">0 ms</span>' +
        "</div>"
    );
    var elapsedEl = $("elapsed");
    var timer = window.setInterval(function () {
      if (elapsedEl) elapsedEl.textContent = Math.round(performance.now() - startedAt) + " ms";
    }, 47);

    try {
      var data = await fetchJson("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contract_text: text,
          target_benchmark_id: $("benchmark-select").value,
        }),
      });
      renderResults(data);
      showStatus(
        '<div class="loading" role="status" style="background: var(--ok-soft); border-color: #b7d9c4">' +
          "<span>Audit complete in " +
          fmt(data.telemetry && data.telemetry.wall_time_ms) +
          " ms — Licensor Protection Score " +
          escapeHtml(data.protection_score) +
          "/10.</span>" +
          "</div>"
      );
    } catch (err) {
      var message = err && err.message ? err.message : "Unexpected error";
      showStatus('<p class="error-banner">' + escapeHtml(message) + "</p>");
    } finally {
      window.clearInterval(timer);
      state.running = false;
      syncRunButton();
    }
  }

  /* ---------------- Results rendering ---------------- */

  function dimensionMeta(id) {
    for (var i = 0; i < state.dimensions.length; i++) {
      if (state.dimensions[i].id === id) return state.dimensions[i];
    }
    return { id: id, title: id, shortLabel: id, question: "" };
  }

  function findDeal(id) {
    for (var i = 0; i < state.deals.length; i++) {
      if (state.deals[i].id === id) return state.deals[i];
    }
    return null;
  }

  function renderTelemetry(data) {
    var t = data.telemetry || {};
    var models = Array.isArray(t.served_models) && t.served_models.length
      ? t.served_models.join(", ")
      : "auto";
    $("telemetry-slot").innerHTML =
      '<div class="telemetry" role="group" aria-label="Nexus Auto telemetry">' +
      '<span class="telemetry-tag"><span class="telemetry-pulse" aria-hidden="true"></span>Nexus Auto Telemetry</span>' +
      '<span class="telemetry-item"><span class="telemetry-label">Requested</span><span class="telemetry-value">model=&quot;auto&quot;</span></span>' +
      '<span class="telemetry-item"><span class="telemetry-label">Served by</span><span class="telemetry-value accent">' +
      escapeHtml(models) +
      "</span></span>" +
      '<span class="telemetry-item"><span class="telemetry-label">Wall time</span><span class="telemetry-value">' +
      fmt(t.wall_time_ms) +
      " ms</span></span>" +
      '<span class="telemetry-item"><span class="telemetry-label">Throughput</span><span class="telemetry-value">' +
      fmt(t.tokens_per_second) +
      " tok/s</span></span>" +
      '<span class="telemetry-item"><span class="telemetry-label">Tokens</span><span class="telemetry-value">' +
      fmt(t.total_tokens) +
      " (" +
      fmt(t.prompt_tokens) +
      " prompt + " +
      fmt(t.completion_tokens) +
      " completion)</span></span>" +
      "</div>";
  }

  function renderScorecard(data) {
    var score = num(data.protection_score);
    var band = scoreBand(score);
    var closest = data.closest_benchmark || {};
    var loopholes = Array.isArray(data.key_loopholes) ? data.key_loopholes : [];

    var loopholeHtml = loopholes.length
      ? loopholes
          .map(function (item) {
            return (
              '<li><span class="loophole-mark" aria-hidden="true"></span><span>' +
              escapeHtml(item) +
              "</span></li>"
            );
          })
          .join("")
      : '<li><span class="loophole-mark" style="background: var(--ok)" aria-hidden="true"></span><span>No material loopholes flagged.</span></li>';

    $("scorecard-slot").innerHTML =
      '<div class="scorecard">' +
      '<div class="score-block">' +
      '<span class="score-label">Licensor Protection Score</span>' +
      '<div class="score-big num">' +
      escapeHtml(score) +
      '<span class="score-den">/10</span></div>' +
      '<span class="badge ' +
      band.cls +
      '">' +
      band.label +
      "</span>" +
      "</div>" +
      '<div class="score-body">' +
      '<div class="match-line">' +
      '<span class="badge badge-indigo">Closest 2026 Deal</span>' +
      "<strong>" +
      escapeHtml(closest.title || "—") +
      "</strong>" +
      '<span class="score-meta">' +
      escapeHtml(closest.protection_score) +
      "/10 · " +
      escapeHtml(closest.posture || "") +
      "</span></div>" +
      '<p class="exec-summary">' +
      escapeHtml(data.executive_summary || "No executive summary returned.") +
      "</p>" +
      '<div><div class="loopholes-title">Key loopholes</div><ul class="loopholes">' +
      loopholeHtml +
      "</ul></div>" +
      '<div class="result-actions">' +
      '<button type="button" class="btn btn-sm" id="copy-memo-btn">' +
      copyIcon() +
      "Copy Markdown Audit Memo</button>" +
      '<button type="button" class="btn btn-sm" id="download-json-btn">' +
      downloadIcon() +
      "Download JSON</button>" +
      "</div>" +
      "</div>" +
      "</div>";

    $("copy-memo-btn").addEventListener("click", function () {
      copyWithFeedback(this, buildMarkdownMemo(data));
    });
    $("download-json-btn").addEventListener("click", function () {
      downloadJson(data);
    });
  }

  function renderClauseMatrix(data) {
    var targetDeal = findDeal(data.target_benchmark_id);
    var clauses = data.clauses || {};
    var cards = state.dimensions
      .map(function (dim) {
        var item = clauses[dim.id] || { score: 0, verdict: "", verbatim_quote: "", risk_rationale: "" };
        var s = num(item.score);
        var quote = String(item.verbatim_quote || "").trim();
        var bench = targetDeal && targetDeal.clauses ? targetDeal.clauses[dim.id] : null;

        return (
          '<article class="clause-card">' +
          '<div class="clause-head"><div>' +
          '<div class="clause-dim">' +
          escapeHtml(dim.id) +
          "</div>" +
          '<div class="clause-name">' +
          escapeHtml(dim.title) +
          "</div></div>" +
          '<span class="score-chip s' +
          s +
          '">' +
          s +
          " / 2</span></div>" +
          '<div class="verdict">' +
          escapeHtml(item.verdict || "Not addressed") +
          "</div>" +
          (quote
            ? '<blockquote class="quote">' + escapeHtml(quote) + "</blockquote>"
            : '<p class="quote is-silent">SILENT — No protective clause found</p>') +
          '<p class="rationale">' +
          escapeHtml(item.risk_rationale || "") +
          "</p>" +
          '<div class="compare">' +
          '<div class="compare-row"><span class="compare-key">Target</span><span class="compare-val">' +
          escapeHtml(data.target_benchmark_title || "—") +
          "</span></div>" +
          (bench
            ? '<div class="compare-row"><span class="compare-key">Benchmark</span>' +
              '<span class="score-chip s' +
              num(bench.score) +
              '" style="min-width:auto;padding:1px 6px;font-size:11px">' +
              num(bench.score) +
              "/2</span>" +
              "<span>" +
              escapeHtml(bench.status) +
              "</span></div>"
            : "") +
          "</div>" +
          "</article>"
        );
      })
      .join("");

    $("clause-matrix-slot").innerHTML =
      '<div class="subhead"><h3>5-Clause Evidence &amp; Score Matrix</h3></div>' +
      '<div class="clause-grid">' +
      cards +
      "</div>";
  }

  function renderRedlines(data) {
    var redlines = Array.isArray(data.redlines) ? data.redlines : [];
    state.redlines = redlines;
    var memo = String(data.negotiation_memo || "").trim();

    var cards = redlines
      .map(function (rl, index) {
        var dim = dimensionMeta(rl.dimension_id);
        var current = data.clauses && data.clauses[rl.dimension_id] ? num(data.clauses[rl.dimension_id].score) : 0;
        return (
          '<article class="redline-card">' +
          '<div class="redline-head"><h4>' +
          escapeHtml(dim.title) +
          '</h4><span class="badge badge-neutral">' +
          escapeHtml(dim.shortLabel) +
          '</span><span class="score-chip s' +
          current +
          '">' +
          current +
          "/2 now</span></div>" +
          '<div class="rl-block"><span class="rl-key">Issue spotted</span><p class="rl-text">' +
          escapeHtml(rl.issue_spotted || "—") +
          "</p></div>" +
          '<div class="rl-block"><span class="rl-key">Current gap</span><p class="rl-text">' +
          escapeHtml(rl.current_clause_or_gap || "—") +
          "</p></div>" +
          '<div class="rl-block"><span class="rl-key">Replacement clause</span><div class="clause-block">' +
          escapeHtml(rl.replacement_clause || "") +
          "</div></div>" +
          '<button type="button" class="copy-btn" data-copy-clause="' +
          index +
          '">' +
          copyIcon() +
          "Copy Clause</button>" +
          '<div class="rl-block"><span class="rl-key">Negotiation fallback</span><p class="rl-text">' +
          escapeHtml(rl.negotiation_fallback || "—") +
          "</p></div>" +
          "</article>"
        );
      })
      .join("");

    $("redline-slot").innerHTML =
      '<div class="subhead"><h3>Protective Redlines &amp; Negotiation Playbook</h3></div>' +
      (memo
        ? '<div class="memo"><div class="memo-title">Negotiation memo</div>' + escapeHtml(memo) + "</div>"
        : "") +
      '<div class="redline-list">' +
      (cards || '<p class="card">Nexus returned no redlines for this contract.</p>') +
      "</div>";

    Array.prototype.forEach.call(document.querySelectorAll("[data-copy-clause]"), function (btn) {
      btn.addEventListener("click", function () {
        var rl = state.redlines[Number(btn.dataset.copyClause)];
        if (rl) copyWithFeedback(btn, rl.replacement_clause || "");
      });
    });
  }

  function renderResults(data) {
    renderTelemetry(data);
    renderScorecard(data);
    renderClauseMatrix(data);
    renderRedlines(data);
    $("audit-results").hidden = false;
  }

  /* ---------------- Clipboard & download ---------------- */

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () {
        return legacyCopy(text);
      });
    }
    return Promise.resolve(legacyCopy(text));
  }

  function legacyCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand("copy");
    } catch (err) {
      /* no-op: clipboard unavailable */
    }
    document.body.removeChild(area);
  }

  function copyWithFeedback(button, text) {
    var original = button.dataset.label || button.textContent.trim();
    button.dataset.label = original;
    copyText(text).then(function () {
      button.classList.add("is-copied");
      button.lastChild.textContent = "Copied!";
      window.setTimeout(function () {
        button.classList.remove("is-copied");
        button.lastChild.textContent = original;
      }, 1600);
    });
  }

  function buildMarkdownMemo(data) {
    var score = num(data.protection_score);
    var band = scoreBand(score);
    var t = data.telemetry || {};
    var lines = [];
    lines.push("# ClauseBench Audit Memo — Frontier Signal");
    lines.push("");
    lines.push("- **Licensor Protection Score:** " + score + "/10 (" + band.label + ")");
    lines.push(
      "- **Closest 2026 Deal:** " +
        ((data.closest_benchmark && data.closest_benchmark.title) || "—") +
        " (" +
        ((data.closest_benchmark && data.closest_benchmark.protection_score) || "—") +
        "/10)"
    );
    lines.push("- **Target Benchmark:** " + (data.target_benchmark_title || "—"));
    lines.push(
      "- **Nexus Auto Telemetry:** model=\"auto\" · served by " +
        ((t.served_models || []).join(", ") || "auto") +
        " · " +
        num(t.wall_time_ms) +
        " ms · " +
        num(t.tokens_per_second) +
        " tok/s · " +
        num(t.total_tokens) +
        " tokens"
    );
    lines.push("");
    lines.push("## Executive Summary");
    lines.push("");
    lines.push(data.executive_summary || "—");
    lines.push("");
    lines.push("## Key Loopholes");
    lines.push("");
    (data.key_loopholes || []).forEach(function (item) {
      lines.push("- " + item);
    });
    lines.push("");
    lines.push("## 5-Clause Evidence & Score Matrix");
    state.dimensions.forEach(function (dim, index) {
      var item = (data.clauses && data.clauses[dim.id]) || { score: 0 };
      lines.push("");
      lines.push("### " + (index + 1) + ". " + dim.title + " — " + num(item.score) + "/2");
      lines.push("");
      lines.push("**Verdict:** " + (item.verdict || "Not addressed"));
      lines.push("");
      lines.push("**Verbatim quote:** " + (item.verbatim_quote ? "> " + item.verbatim_quote : "SILENT — no protective clause found"));
      lines.push("");
      lines.push("**Risk rationale:** " + (item.risk_rationale || "—"));
    });
    lines.push("");
    lines.push("## Protective Redlines & Negotiation Playbook");
    (data.redlines || []).forEach(function (rl) {
      var dim = dimensionMeta(rl.dimension_id);
      lines.push("");
      lines.push("### " + dim.title);
      lines.push("");
      lines.push("**Issue spotted:** " + (rl.issue_spotted || "—"));
      lines.push("");
      lines.push("**Current gap:** " + (rl.current_clause_or_gap || "—"));
      lines.push("");
      lines.push("**Replacement clause:**");
      lines.push("");
      lines.push("```");
      lines.push(rl.replacement_clause || "");
      lines.push("```");
      lines.push("");
      lines.push("**Negotiation fallback:** " + (rl.negotiation_fallback || "—"));
    });
    lines.push("");
    lines.push("## Negotiation Memo");
    lines.push("");
    lines.push(data.negotiation_memo || "—");
    lines.push("");
    lines.push("---");
    lines.push("ClauseBench by Frontier Signal · analytical signal, not legal advice.");
    return lines.join("\n");
  }

  function downloadJson(data) {
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "clausebench-audit-" + Date.now() + ".json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 500);
  }

  /* ---------------- Registry ---------------- */

  function filteredDeals() {
    var vertical = $("filter-vertical").value.toLowerCase();
    var posture = $("filter-posture").value.toLowerCase();
    var query = $("filter-search").value.trim().toLowerCase();
    return state.deals.filter(function (d) {
      if (vertical && String(d.vertical).toLowerCase() !== vertical) return false;
      if (posture && String(d.posture).toLowerCase() !== posture) return false;
      if (query) {
        var haystack = [d.title, d.licensor, d.licensee, d.vertical, d.posture, d.summary, d.id]
          .join(" ")
          .toLowerCase();
        if (haystack.indexOf(query) === -1) return false;
      }
      return true;
    });
  }

  function renderRegistry() {
    var deals = filteredDeals();
    var body = $("registry-body");
    $("registry-count").textContent = deals.length + " of " + state.deals.length + " deals";

    if (!deals.length) {
      body.innerHTML =
        '<tr><td colspan="7" class="empty-state">No 2026 deals match these filters.</td></tr>';
      return;
    }

    body.innerHTML = deals
      .map(function (d) {
        var band = scoreBand(num(d.protection_score));
        var expanded = Boolean(state.expanded[d.id]);
        var pills = state.dimensions
          .map(function (dim) {
            var c = d.clauses && d.clauses[dim.id] ? d.clauses[dim.id] : { score: 0, status: "" };
            var s = num(c.score);
            return (
              '<span class="cpill s' +
              s +
              '" title="' +
              escapeHtml(dim.shortLabel + ": " + s + "/2 — " + c.status) +
              '">' +
              s +
              "</span>"
            );
          })
          .join("");

        var detail = state.dimensions
          .map(function (dim) {
            var c = d.clauses && d.clauses[dim.id] ? d.clauses[dim.id] : { score: 0, status: "", evidence: "" };
            return (
              '<div class="detail-item"><dt>' +
              escapeHtml(dim.shortLabel + " · " + num(c.score) + "/2") +
              "</dt><dd>" +
              escapeHtml(c.status) +
              " — " +
              escapeHtml(c.evidence) +
              "</dd></div>"
            );
          })
          .join("");

        return (
          '<tr>' +
          '<td><div class="deal-title">' +
          escapeHtml(d.title) +
          '</div><div class="deal-parties">' +
          escapeHtml(d.licensor) +
          " × " +
          escapeHtml(d.licensee) +
          "</div></td>" +
          '<td><span class="vertical-tag">' +
          escapeHtml(d.vertical) +
          "</span></td>" +
          '<td class="date-cell num">' +
          escapeHtml(d.announced_date) +
          "</td>" +
          '<td><span class="badge ' +
          postureClass(d.posture) +
          '">' +
          escapeHtml(d.posture) +
          "</span></td>" +
          '<td><div class="clause-pills">' +
          pills +
          "</div></td>" +
          '<td class="total-cell num ' +
          band.cell +
          '">' +
          escapeHtml(d.protection_score) +
          '<span class="total-den">/10</span></td>' +
          "<td>" +
          '<button type="button" class="row-toggle" data-toggle="' +
          escapeHtml(d.id) +
          '" aria-expanded="' +
          (expanded ? "true" : "false") +
          '" aria-controls="detail-' +
          escapeHtml(d.id) +
          '">' +
          chevronIcon() +
          "Details</button>" +
          "</td>" +
          "</tr>" +
          '<tr class="detail-row" id="detail-' +
          escapeHtml(d.id) +
          '"' +
          (expanded ? "" : " hidden") +
          "><td colspan=\"7\"><div class=\"detail-inner\">" +
          '<p class="rl-text">' +
          escapeHtml(d.summary) +
          "</p>" +
          '<dl class="detail-grid" style="margin:0">' +
          detail +
          "</dl>" +
          '<div class="detail-foot">' +
          '<a class="source-link" href="' +
          escapeHtml(safeUrl(d.source_url)) +
          '" target="_blank" rel="noopener noreferrer">Primary source: ' +
          escapeHtml(d.source_title) +
          "</a>" +
          '<button type="button" class="btn btn-sm" data-use-target="' +
          escapeHtml(d.id) +
          '">Use as Redline Target</button>' +
          "</div>" +
          "</div></td></tr>"
        );
      })
      .join("");
  }

  function populatePostureFilter() {
    var select = $("filter-posture");
    var seen = {};
    var options = [];
    state.deals.forEach(function (d) {
      if (!seen[d.posture]) {
        seen[d.posture] = true;
        options.push(d.posture);
      }
    });
    select.innerHTML =
      '<option value="">All postures</option>' +
      options
        .map(function (p) {
          return '<option value="' + escapeHtml(p) + '">' + escapeHtml(p) + "</option>";
        })
        .join("");
  }

  function useAsTarget(dealId) {
    var select = $("benchmark-select");
    if (!select.querySelector('option[value="' + dealId + '"]')) return;
    select.value = dealId;
    $("auditor").scrollIntoView({ behavior: "smooth", block: "start" });
    select.focus({ preventScroll: true });
    var deal = findDeal(dealId);
    showStatus(
      '<p class="rl-text">Target benchmark set to <strong>' +
        escapeHtml(deal ? deal.title : dealId) +
        "</strong>. Run the audit to diff against it.</p>"
    );
  }

  /* ---------------- Rubric ---------------- */

  function renderRubric() {
    $("rubric-grid").innerHTML = state.dimensions
      .map(function (dim, index) {
        return (
          '<article class="rubric-card">' +
          '<span class="rubric-idx">CLAUSE 0' +
          (index + 1) +
          "</span>" +
          '<h3 class="rubric-name">' +
          escapeHtml(dim.title) +
          "</h3>" +
          '<p class="rubric-q">' +
          escapeHtml(dim.question) +
          "</p>" +
          "</article>"
        );
      })
      .join("");
  }

  /* ---------------- Wiring ---------------- */

  function wireEvents() {
    $("sample-pills").addEventListener("click", function (event) {
      var btn = event.target.closest(".pill[data-id]");
      if (!btn) return;
      var sample = state.samples.filter(function (s) {
        return s.id === btn.dataset.id;
      })[0];
      if (sample) applySample(sample);
    });

    $("contract-text").addEventListener("input", updateCounter);

    $("run-audit-btn").addEventListener("click", runAudit);

    $("clear-btn").addEventListener("click", function () {
      $("contract-text").value = "";
      state.activeSampleId = null;
      $("contract-source").textContent = "No sample loaded.";
      $("contract-tag").textContent = "";
      Array.prototype.forEach.call(document.querySelectorAll("#sample-pills .pill"), function (btn) {
        btn.classList.remove("is-active");
        btn.setAttribute("aria-pressed", "false");
      });
      $("audit-results").hidden = true;
      showStatus("");
      updateCounter();
      $("contract-text").focus();
    });

    $("filter-vertical").addEventListener("change", renderRegistry);
    $("filter-posture").addEventListener("change", renderRegistry);
    $("filter-search").addEventListener("input", renderRegistry);

    $("registry-body").addEventListener("click", function (event) {
      var toggle = event.target.closest("[data-toggle]");
      if (toggle) {
        var id = toggle.dataset.toggle;
        var open = toggle.getAttribute("aria-expanded") !== "true";
        state.expanded[id] = open;
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
        var row = $("detail-" + id);
        if (row) row.hidden = !open;
        return;
      }
      var targetBtn = event.target.closest("[data-use-target]");
      if (targetBtn) {
        useAsTarget(targetBtn.dataset.useTarget);
      }
    });
  }

  async function init() {
    wireEvents();
    try {
      var results = await Promise.all([
        fetchJson("/api/deals"),
        fetchJson("/api/samples"),
      ]);
      var dealsPayload = results[0];
      var samplesPayload = results[1];
      state.deals = Array.isArray(dealsPayload.deals) ? dealsPayload.deals : [];
      state.dimensions = Array.isArray(dealsPayload.dimensions) ? dealsPayload.dimensions : [];
      state.samples = Array.isArray(samplesPayload.samples) ? samplesPayload.samples : [];

      populateBenchmarkSelect();
      populatePostureFilter();
      renderSamplePills();
      renderRegistry();
      renderRubric();

      var first =
        state.samples.filter(function (s) {
          return s.id === DEFAULT_SAMPLE;
        })[0] || state.samples[0];
      if (first) {
        applySample(first);
      } else {
        updateCounter();
      }
    } catch (err) {
      var message = err && err.message ? err.message : "Failed to load benchmark data";
      $("sample-pills").innerHTML = '<span class="pill">Samples unavailable</span>';
      $("registry-body").innerHTML =
        '<tr><td colspan="7" class="empty-state">' + escapeHtml(message) + "</td></tr>";
      showStatus('<p class="error-banner">' + escapeHtml(message) + "</p>");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
