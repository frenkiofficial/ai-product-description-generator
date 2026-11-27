/* AI Product Description Generator — generation logic + page wiring.
   The generator is pure functions over the brief; the DOM code only reads
   inputs and renders the result. No server, no API calls. */

(function () {
  "use strict";

  var DATA = (typeof PRODUCT_DATA !== "undefined") ? PRODUCT_DATA : null;

  /* ---------- small helpers ---------- */

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function words(str) {
    var t = String(str || "").trim();
    return t ? t.split(/\s+/).length : 0;
  }

  function fill(template, vars) {
    return String(template).replace(/\{(\w+)\}/g, function (_, key) {
      return (key in vars) ? vars[key] : "{" + key + "}";
    });
  }

  function pick(arr, seed) {
    if (!arr || !arr.length) return "";
    return arr[((seed % arr.length) + arr.length) % arr.length];
  }

  function lowerFirst(str) {
    var s = String(str || "").trim();
    if (!s) return s;
    /* Leave acronyms alone: "BPA-free" stays "BPA-free", not "bPA-free". */
    if (s.length > 1 && /[A-Z]/.test(s.charAt(1))) return s;
    return s.charAt(0).toLowerCase() + s.slice(1);
  }

  function trimToWords(str, maxChars) {
    var s = String(str || "").trim();
    if (s.length <= maxChars) return s;
    var cut = s.slice(0, Math.max(0, maxChars - 1));
    var lastSpace = cut.lastIndexOf(" ");
    return (lastSpace > 10 ? cut.slice(0, lastSpace) : cut).replace(/[.,;:]+$/, "") + "…";
  }

  /* ---------- lookups ---------- */

  function categoryOf(value) {
    for (var i = 0; i < DATA.categories.length; i++) {
      if (DATA.categories[i].value === value) return DATA.categories[i];
    }
    return DATA.categories[0];
  }

  function toneOf(value) {
    return DATA.tones[value] || DATA.tones.professional;
  }

  /* ---------- feature -> benefit ---------- */

  function benefitFor(feature, seed) {
    var f = String(feature || "");
    for (var i = 0; i < DATA.benefitRules.length; i++) {
      if (DATA.benefitRules[i].match.test(f)) return DATA.benefitRules[i].benefit;
    }
    return pick(DATA.genericBenefits, seed || 0);
  }

  function shortFeature(feature, maxChars) {
    var f = String(feature || "").trim().replace(/\s+/g, " ");
    f = f.charAt(0).toUpperCase() + f.slice(1);
    return trimToWords(f, maxChars || 24);
  }

  /* "a" vs "an" for the word that follows. Spelling alone is not enough:
     "one" and "once" sound like they start with "w" ("a one-off"),
     "unique"/"user" sound like "yoo" ("a unique feature"), while "hour"
     and "honest" start with a silent "h" ("an hour"). */
  function articleFor(word) {
    var w = String(word || "").trim().toLowerCase();
    if (/^(one|once|uni|use|user|euro|eulogy)/.test(w)) return "a";
    if (/^(hour|honest|heir|herb)/.test(w)) return "an";
    return /^[aeiou]/.test(w) ? "an" : "a";
  }

  /* Turn a feature phrase into a clause that fits after "It …".
     Features are typed freely ("Leak-proof flip cap", "1-litre, fits car
     cup holders"), so this normalises them into verbs or "has/is" clauses. */
  function verbify(part) {
    var p = String(part || "").trim().replace(/[.!?]+$/, "");
    var clauses = p.split(",").map(function (s) { return s.trim(); });
    if (clauses.length > 1 && /^\d/.test(clauses[0])) {
      p = clauses.slice(1).join(", "); /* "1-litre, fits car cup holders" -> verb part */
    } else if (clauses.length > 1) {
      p = clauses[0];
    }
    p = lowerFirst(p);
    if (/^(keeps?|fits?|has|have|comes?|offers?|provides?|features?|includes?|works?|lasts?|charges?|pairs?|connects?|delivers?|supports?|runs?|holds?|stores?|protects?|blocks?|removes?|cleans?|heats?|cools?|folds?|weighs?|measures?|gives?|lets?|helps?|makes?|uses?|is|are|can|will|does|do)\b/.test(p)) return p;
    if (/^free\b/.test(p)) return "includes " + p;
    if (/powered|enabled|ready$/.test(p)) return "is " + p;
    if (/^(ipx|ip\d)/i.test(p)) return "is " + p;
    if (/^(wireless|bluetooth|wi-?fi)\b/i.test(p)) return "supports " + p;
    if (/^\d/.test(p)) {
      return /hour|battery|capacity|litre|liter|\bml\b|\bgb\b|\bmah\b/i.test(p) ? "has a " + p : "is " + p;
    }
    if (/safe$/.test(p)) return "is " + p;
    if (/\b(steel|fabric|material|leather|glass|plastic|aluminium|aluminum|silicone|nylon|body|finish|coating|build)\b/i.test(p)) return "is " + p;
    return "has " + articleFor(p.split(/\s+/)[0]) + " " + p;
  }

  /* ---------- validation ---------- */

  function validateBrief(brief) {
    var errors = {};
    if (!brief || !String(brief.name || "").trim()) {
      errors.name = "Give your product a name — even a working title is fine.";
    } else if (String(brief.name).trim().length > 80) {
      errors.name = "Keep the name under 80 characters — long names get cut off in search results.";
    }
    if (!brief || !brief.features || !brief.features.length) {
      errors.features = "Add at least one key feature — the generator needs something to sell.";
    } else if (brief.features.length > 6) {
      errors.features = "Six features is the limit — keep the strongest ones.";
    }
    return errors;
  }

  function isValid(errors) {
    return !errors || Object.keys(errors).length === 0;
  }

  /* ---------- the three variants ---------- */

  function featureSentence(features, count) {
    var parts = features.slice(0, count || 2).map(function (f) {
      return verbify(f);
    });
    if (parts.length === 1) return "It " + parts[0] + ".";
    return "It " + parts.slice(0, -1).join(", ") + " and " + parts[parts.length - 1] + ".";
  }

  function generateShort(brief, seed) {
    var tone = toneOf(brief.tone);
    var cat = categoryOf(brief.category);
    var vars = { name: brief.name, noun: cat.noun, a: articleFor(cat.noun) };
    var text = fill(pick(tone.shortOpeners, seed), vars);
    text += " " + featureSentence(brief.features, 2);
    text += " " + pick(tone.closers, seed + 1);
    return text.replace(/\s+/g, " ").trim();
  }

  function generateDetailed(brief, seed) {
    var tone = toneOf(brief.tone);
    var cat = categoryOf(brief.category);
    var buyer = brief.buyer || ("anyone who wants " + articleFor(cat.noun) + " " + cat.noun + " that works as hard as they do");
    var vars = { name: brief.name, noun: cat.noun, buyer: buyer, a: articleFor(cat.noun) };
    var p1 = fill(pick(tone.detailedOpeners, seed), vars);
    p1 += " " + featureSentence(brief.features, 3);
    var p2 = "Specs at a glance: " + brief.features.map(function (f) {
      return f.replace(/[.!?]+$/, "");
    }).join("; ") + ".";
    if (brief.price) {
      p2 += " At " + brief.price + ", it is priced for everyday use — not a one-off treat.";
    }
    return { p1: p1.replace(/\s+/g, " ").trim(), p2: p2.replace(/\s+/g, " ").trim() };
  }

  function generatePersuasive(brief, seed) {
    var tone = toneOf(brief.tone);
    var cat = categoryOf(brief.category);
    var buyer = brief.buyer || ("people who want " + articleFor(cat.noun) + " " + cat.noun + " that works as hard as they do");
    var vars = { name: brief.name, noun: cat.noun, buyer: buyer, a: articleFor(cat.noun) };
    var text = fill(pick(tone.persuasiveOpeners, seed), vars);
    var topBenefit = benefitFor(brief.features[0], seed)
      .replace(/^so\s+/i, "")
      .replace(/\.$/, "");
    text += " That means " + lowerFirst(topBenefit) + ".";
    if (brief.features.length > 1) {
      text += " " + featureSentence(brief.features.slice(1), 2);
    }
    text += " " + fill(tone.cta, { name: brief.name });
    return text.replace(/\s+/g, " ").trim();
  }

  /* ---------- selling points ---------- */

  function buildBullets(brief, seed) {
    return brief.features.slice(0, 6).map(function (feature, i) {
      var benefit = benefitFor(feature, seed + i);
      return fill(pick(DATA.bulletLeads, seed + i), {
        feature: feature.replace(/[.!?]+$/, ""),
        benefit: benefit
      });
    });
  }

  /* ---------- SEO titles ---------- */

  function titleVerdict(len) {
    if (len >= 50 && len <= 60) return { label: "Ideal length", cls: "good" };
    if ((len >= 40 && len < 50) || (len > 60 && len <= 65)) return { label: "Good — close to ideal", cls: "good" };
    if (len < 40) return { label: "Short — add a detail or keyword", cls: "warn" };
    return { label: "Long — may be cut off in search", cls: "warn" };
  }

  /* Short adjectives for titles (the tone banks' adjectives can be long). */
  var TITLE_ADJECTIVES = { professional: "reliable", friendly: "handy", premium: "refined" };
  var SHORT_BENEFITS = ["Built to Last", "Quality You Can Feel", "The Smarter Choice", "Ready When You Are"];

  /* Drop trailing segment pairs until the title fits 70 characters;
     if only the name is left and it is still too long, shorten the name. */
  function fitSegments(segs, name) {
    function join(list) { return list.join(""); }
    while (segs.length > 3 && join(segs).length > 70) segs = segs.slice(0, -2);
    var title = join(segs);
    if (title.length <= 70) return title;
    var idx = segs.indexOf(name);
    if (idx !== -1) {
      var room = 70 - (title.length - name.length);
      if (room >= 12) {
        segs[idx] = trimToWords(name, room);
        title = join(segs);
      }
    }
    if (title.length > 70) title = trimToWords(title, 70);
    return title;
  }

  function seoTitles(brief, seed) {
    var cat = categoryOf(brief.category);
    var buyer = brief.buyer || "everyday buyers";
    var buyerShort = buyer;
    if (buyer.length > 24) buyerShort = buyer.split(/\s+/).slice(0, 2).join(" ");
    var benefitShort = fill(pick(DATA.titleBenefits, seed + 1), { buyer: buyer });
    if (benefitShort.length > 24) benefitShort = pick(SHORT_BENEFITS, seed);
    var short = shortFeature(brief.features[0], 24);
    var titleAdj = TITLE_ADJECTIVES[brief.tone] || "reliable";

    var candidates = [
      [brief.name, " | ", benefitShort, " | ", cat.label],
      ["Buy ", brief.name, " — ", short, " for ", buyerShort],
      [brief.name, " for ", buyerShort, ": ", benefitShort],
      [brief.name, " – ", titleAdj, " ", cat.noun, " with ", short],
      [brief.name, " | ", cat.label, " | ", benefitShort]
    ];
    var out = [];
    for (var k = 0; k < 3; k++) {
      var title = fitSegments(candidates[(seed + k) % candidates.length].slice(), brief.name);
      if (out.indexOf(title) === -1) out.push(title);
    }
    var j = 0;
    while (out.length < 3 && j < candidates.length) {
      var t = fitSegments(candidates[j].slice(), brief.name);
      if (out.indexOf(t) === -1) out.push(t);
      j++;
    }
    return out.slice(0, 3).map(function (t) {
      return { title: t, chars: t.length, verdict: titleVerdict(t.length) };
    });
  }

  /* ---------- one call, everything ---------- */

  function generateAll(brief, seed) {
    var clean = {
      name: String(brief.name || "").trim(),
      category: brief.category || "home",
      features: (brief.features || []).map(function (f) { return String(f).trim(); })
        .filter(function (f) { return f.length > 0; }).slice(0, 6),
      buyer: String(brief.buyer || "").trim(),
      price: String(brief.price || "").trim(),
      tone: brief.tone || "professional"
    };
    var s = seed || 0;
    var detailed = generateDetailed(clean, s);
    var variants = {
      short: generateShort(clean, s),
      detailed: detailed.p1 + "\n\n" + detailed.p2,
      persuasive: generatePersuasive(clean, s)
    };
    return {
      brief: clean,
      variants: variants,
      bullets: buildBullets(clean, s),
      seoTitles: seoTitles(clean, s),
      stats: {
        short: words(variants.short),
        detailed: words(variants.detailed),
        persuasive: words(variants.persuasive)
      }
    };
  }

  /* ---------- exports (Node smoke tests) ---------- */

  var api = {
    escapeHtml: escapeHtml, words: words, fill: fill,
    benefitFor: benefitFor, shortFeature: shortFeature,
    verbify: verbify, articleFor: articleFor,
    validateBrief: validateBrief, isValid: isValid,
    generateAll: generateAll, seoTitles: seoTitles, buildBullets: buildBullets,
    categoryOf: categoryOf, toneOf: toneOf
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;

  /* ---------- DOM wiring (browser only) ---------- */

  if (typeof document === "undefined") return;

  var state = {
    features: [],
    tone: "professional",
    variant: "short",
    seed: 0,
    lastResult: null
  };

  function $(id) { return document.getElementById(id); }

  function show(el, visible) { el.style.display = visible ? "" : "none"; }

  function copyText(text, stateEl, doneLabel) {
    function done() {
      if (stateEl) {
        stateEl.textContent = doneLabel || "Copied!";
        setTimeout(function () { stateEl.textContent = ""; }, 2000);
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
    } else {
      fallbackCopy(text); done();
    }
  }

  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) { /* clipboard unavailable */ }
    document.body.removeChild(ta);
  }

  function renderChips() {
    var wrap = $("featureChips");
    wrap.innerHTML = "";
    state.features.forEach(function (f, i) {
      var chip = document.createElement("span");
      chip.className = "chip";
      chip.textContent = f;
      var x = document.createElement("button");
      x.type = "button";
      x.className = "chip-x";
      x.setAttribute("aria-label", "Remove feature: " + f);
      x.textContent = "×";
      x.addEventListener("click", function () {
        state.features.splice(i, 1);
        renderChips();
      });
      chip.appendChild(x);
      wrap.appendChild(chip);
    });
    $("featureCount").textContent = state.features.length + " / 6";
  }

  function addFeature() {
    var input = $("featureInput");
    var value = input.value.trim();
    var err = $("featureError");
    err.textContent = "";
    if (!value) return;
    if (state.features.length >= 6) {
      err.textContent = "Six features is the limit — remove one to add another.";
      return;
    }
    if (state.features.some(function (f) { return f.toLowerCase() === value.toLowerCase(); })) {
      err.textContent = "That feature is already listed.";
      return;
    }
    state.features.push(value);
    input.value = "";
    input.focus();
    renderChips();
  }

  function readBrief() {
    return {
      name: $("productName").value.trim(),
      category: $("categorySelect").value,
      features: state.features.slice(),
      buyer: $("buyerInput").value.trim(),
      price: $("priceInput").value.trim(),
      tone: state.tone
    };
  }

  function renderVariant() {
    var r = state.lastResult;
    if (!r) return;
    var text = r.variants[state.variant];
    var body = $("variantText");
    body.innerHTML = text.split(/\n\n+/).map(function (p) {
      return "<p>" + escapeHtml(p) + "</p>";
    }).join("");
    $("variantWords").textContent = r.stats[state.variant] + " words";
    $("variantChars").textContent = text.length + " characters";
    document.querySelectorAll("#variantTabs button").forEach(function (b) {
      var active = b.getAttribute("data-variant") === state.variant;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", active ? "true" : "false");
    });
  }

  function renderResults(result) {
    state.lastResult = result;
    show($("emptyState"), false);
    show($("resultsCard"), true);
    show($("bulletsCard"), true);
    show($("seoCard"), true);
    renderVariant();

    var bl = $("bulletsList");
    bl.innerHTML = "";
    result.bullets.forEach(function (b) {
      var li = document.createElement("li");
      li.textContent = b;
      bl.appendChild(li);
    });
    $("bulletCount").textContent = result.bullets.length + " selling points";

    var sl = $("seoList");
    sl.innerHTML = "";
    result.seoTitles.forEach(function (item) {
      var row = document.createElement("li");
      row.className = "seo-row";
      var titleEl = document.createElement("span");
      titleEl.className = "seo-title";
      titleEl.textContent = item.title;
      var meta = document.createElement("span");
      meta.className = "seo-meta";
      var len = document.createElement("span");
      len.className = "seo-len " + item.verdict.cls;
      len.textContent = item.chars + " chars · " + item.verdict.label;
      var copy = document.createElement("button");
      copy.type = "button";
      copy.className = "btn-ghost btn-mini";
      copy.textContent = "Copy";
      copy.addEventListener("click", function () { copyText(item.title, null); copy.textContent = "Copied!"; setTimeout(function () { copy.textContent = "Copy"; }, 2000); });
      meta.appendChild(len);
      meta.appendChild(copy);
      row.appendChild(titleEl);
      row.appendChild(meta);
      sl.appendChild(row);
    });
  }

  function generate(fromSample) {
    var brief = readBrief();
    var errors = validateBrief(brief);
    $("productNameError").textContent = errors.name || "";
    $("featureError").textContent = errors.features || "";
    $("productName").classList.toggle("invalid", !!errors.name);
    if (!isValid(errors)) {
      show($("resultsCard"), false);
      show($("bulletsCard"), false);
      show($("seoCard"), false);
      show($("emptyState"), true);
      if (errors.name) $("productName").focus();
      return;
    }
    if (!fromSample) state.seed = 0;
    renderResults(generateAll(brief, state.seed));
  }

  function loadSample(index) {
    var s = DATA.samples[index];
    if (!s) return;
    $("productName").value = s.name;
    $("categorySelect").value = s.category;
    $("buyerInput").value = s.buyer;
    $("priceInput").value = s.price || "";
    state.features = s.features.slice();
    renderChips();
    $("productNameError").textContent = "";
    $("featureError").textContent = "";
    state.seed = index + 1;
    generate(true);
    $("resultsCard").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function init() {
    var catSel = $("categorySelect");
    DATA.categories.forEach(function (c) {
      var opt = document.createElement("option");
      opt.value = c.value;
      opt.textContent = c.label;
      catSel.appendChild(opt);
    });

    $("addFeatureBtn").addEventListener("click", addFeature);
    $("featureInput").addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); addFeature(); }
    });

    document.querySelectorAll("#toneSeg button").forEach(function (b) {
      b.addEventListener("click", function () {
        state.tone = b.getAttribute("data-value");
        document.querySelectorAll("#toneSeg button").forEach(function (x) {
          x.classList.toggle("active", x === b);
        });
      });
    });

    document.querySelectorAll("#variantTabs button").forEach(function (b) {
      b.addEventListener("click", function () {
        state.variant = b.getAttribute("data-variant");
        renderVariant();
      });
    });

    $("generateBtn").addEventListener("click", function () { generate(false); });
    $("regenBtn").addEventListener("click", function () {
      if (!state.lastResult) return;
      state.seed += 1;
      renderResults(generateAll(readBrief(), state.seed));
    });
    $("copyVariantBtn").addEventListener("click", function () {
      if (!state.lastResult) return;
      copyText(state.lastResult.variants[state.variant], $("copyVariantState"));
    });
    $("copyAllBtn").addEventListener("click", function () {
      if (!state.lastResult) return;
      var r = state.lastResult;
      var all = "SHORT\n" + r.variants.short + "\n\nDETAILED\n" + r.variants.detailed +
        "\n\nPERSUASIVE\n" + r.variants.persuasive +
        "\n\nSELLING POINTS\n- " + r.bullets.join("\n- ") +
        "\n\nSEO TITLES\n- " + r.seoTitles.map(function (t) { return t.title; }).join("\n- ");
      copyText(all, $("copyAllState"), "All copied!");
    });
    document.querySelectorAll("[data-sample]").forEach(function (b) {
      b.addEventListener("click", function () {
        loadSample(parseInt(b.getAttribute("data-sample"), 10));
      });
    });
    renderChips();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
