(function () {
  "use strict";

  const config = window.LINGVEX_CONFIG;
  const I18N = window.LINGVEX_I18N;
  const LANGS = ["uz", "ru", "en"];
  const STORAGE_KEY = "lingvex.lang";
  const contacts = config.contacts;
  const phones = [contacts.phone, contacts.phone2].filter(Boolean);
  const telegramUrl = contacts.telegramBot || contacts.telegram;

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  let lang = initialLang();
  let result = null;   // { type: "ok" | "error" | "manual", data }
  let sending = false;
  const errors = {};   // field -> i18n key

  function initialLang() {
    const fromUrl = new URLSearchParams(location.search).get("lang");
    if (LANGS.includes(fromUrl)) return fromUrl;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (LANGS.includes(saved)) return saved;
    } catch (e) { /* storage blocked */ }
    return "uz";
  }

  function t(path) {
    return path.split(".").reduce((node, key) => (node == null ? node : node[key]), I18N[lang]);
  }

  function el(tag, attrs, ...children) {
    const node = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([key, value]) => {
      if (key === "class") node.className = value;
      else if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
      else node.setAttribute(key, value);
    });
    node.append(...children.filter((c) => c != null));
    return node;
  }

  const telHref = (phone) => "tel:" + phone.replace(/[^\d+]/g, "");
  const external = (href, text, cls) => el("a", { href, target: "_blank", rel: "noopener", class: cls || "" }, text);
  const localized = (value) => (value && value[lang]) || "";
  const docName = (id) => t("documents.items")[id].name;
  const langName = (code) => {
    const found = config.languages.find((l) => l.code === code);
    return found ? found.name[lang] : "";
  };

  /* ---------- icons ---------- */

  const ICONS = {
    passport: "M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM12 7a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM9 17.5h6",
    diploma: "M2 9l10-5 10 5-10 5zM6 11.5V16c3 2.500 9 2.500 12 0v-4.500M22 9v6",
    civil: "M9 9a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM15 9a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM9.5 5h5",
    criminal: "M12 3l8 3v6c0 4.500-3.500 7.500-8 9-4.500-1.500-8-4.500-8-9V6zM8.5 12l2.500 2.500 4.500-5",
    bank: "M3 10l9-6 9 6zM5 10v8M9.5 10v8M14.500 10v8M19 10v8M3 20h18",
    poa: "M4 20h16M14.500 4.500l4 4L10 17H6v-4z",
    medical: "M9 4h6v5h5v6h-5v5H9v-5H4V9h5z",
    license: "M3 6h18v12H3zM7 10h4M7 14h3M16 9.500a2 2 0 1 0 0 4 2 2 0 0 0 0-4z",
    s0: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6",
    s1: "M12 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM8.5 14L7 21l5-2.500 5 2.500-1.500-7",
    s2: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18-3-3-3-15 0-18",
    s3: "M4 8h16v12H4zM9 8V5h6v3M4 13h16",
    s4: "M13 2L5 13h6l-1 9 9-12h-6z",
    s5: "M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3",
  };

  function icon(name) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("class", "ic");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    const line = document.createElementNS(ns, "path");
    line.setAttribute("d", ICONS[name]);
    svg.append(line);
    return svg;
  }

  /* ---------- rendering ---------- */

  function renderCtas() {
    $("#introCta").hidden = !telegramUrl; // without Telegram it would only link to itself
    $$("[data-cta]").forEach((a) => {
      a.textContent = t(telegramUrl ? "cta.telegram" : "cta.order");
      if (telegramUrl) { a.href = telegramUrl; a.target = "_blank"; a.rel = "noopener"; }
    });
  }

  function renderStats() {
    const list = $("#statList");
    list.hidden = !config.stats.length;
    list.replaceChildren(...config.stats.map((s) =>
      el("li", {}, el("strong", {}, s.value), el("span", {}, localized(s.label)))));
  }

  function renderMock() {
    $("#mockSteps").replaceChildren(...t("mock.steps").map((text, i) =>
      el("li", { class: i === 0 ? "is-done" : i === 1 ? "is-active" : "" }, el("span", { class: "dot", "aria-hidden": "true" }), text)));
  }

  function renderDocuments() {
    $("#docList").replaceChildren(...config.documents.map((id) => {
      const info = t("documents.items")[id];
      return el("li", {},
        el("a", { href: "#calc", class: "card doc", "data-doc": id, onclick: () => selectDoc(id) },
          el("span", { class: "chip" }, icon(id)),
          el("span", { class: "doc__name" }, info.name),
          el("span", { class: "doc__desc" }, info.desc)));
    }));
  }

  function renderServices() {
    $("#serviceList").replaceChildren(...t("services.items").map((item, i) =>
      el("li", { class: "card service" },
        el("span", { class: "chip" }, icon("s" + i)),
        el("div", {}, el("h3", {}, item.title), el("p", {}, item.text)))));
  }

  function fillSelect(select, placeholder, options) {
    const current = select.value;
    select.replaceChildren(
      ...(placeholder ? [el("option", { value: "" }, placeholder)] : []),
      ...options.map(([value, label]) => el("option", { value }, label)));
    if (current) select.value = current;
  }

  function renderOptions() {
    const docs = config.documents.concat("other").map((id) => [id, docName(id)]);
    const langs = config.languages.map((l) => [l.code, l.name[lang]]);
    const firstRender = !$("#cLang").options.length;
    fillSelect($("#cDoc"), null, docs);
    fillSelect($("#cLang"), null, langs);
    if (firstRender) $("#cLang").value = "en";
    fillSelect($("#fDoc"), t("form.chooseDoc"), docs);
    fillSelect($("#fLang"), t("form.chooseLang"), langs);
  }

  function renderSteps() {
    $("#stepList").replaceChildren(...t("how.items").map((item, i) =>
      el("li", { class: "card" },
        el("span", { class: "step__num", "aria-hidden": "true" }, String(i + 1)),
        el("h3", {}, item.title),
        el("p", {}, item.text))));
  }

  function renderLanguages() {
    $("#langList").replaceChildren(...config.languages.map((l) =>
      el("li", {}, el("span", { "aria-hidden": "true" }, l.code.toUpperCase()), l.name[lang])));
  }

  function renderReviews() {
    $("#reviews").hidden = !config.testimonials.length;
    $("#reviewList").replaceChildren(...config.testimonials.map((r) =>
      el("li", { class: "card" },
        el("blockquote", {}, typeof r.text === "string" ? r.text : localized(r.text)),
        el("p", { class: "review__name" }, r.name))));
  }

  function renderFaq() {
    const open = $$("#faqList details").map((d) => d.open);
    const payment = config.paymentMethods.length
      ? t("faq.payKnown").replace("{methods}", config.paymentMethods.join(", "))
      : t("faq.payUnknown");
    $("#faqList").replaceChildren(...t("faq.items").map((item, i) => {
      const details = el("details", { class: "card" }, el("summary", {}, item.q), el("p", {}, item.payment ? payment : item.a));
      details.open = Boolean(open[i]);
      return details;
    }));
  }

  // missing values are simply not rendered
  function renderContacts() {
    const handle = (url) => "@" + url.split("/").filter(Boolean).pop();
    const row = (label, ...content) => el("div", { class: "contact" }, el("span", {}, label), ...content);
    const rows = [];
    if (phones.length) rows.push(row(t("contacts.phone"), ...phones.map((p) => el("a", { href: telHref(p) }, p))));
    if (contacts.telegramBot) rows.push(row(t("contacts.bot"), external(contacts.telegramBot, handle(contacts.telegramBot))));
    if (contacts.telegram) rows.push(row("Telegram", external(contacts.telegram, handle(contacts.telegram))));
    if (contacts.instagram) rows.push(row("Instagram", external(contacts.instagram, handle(contacts.instagram))));
    if (contacts.email) rows.push(row("Email", el("a", { href: "mailto:" + contacts.email }, contacts.email)));
    if (localized(config.address)) rows.push(row(t("contacts.address"), el("p", {}, localized(config.address))));
    if (localized(config.landmark)) rows.push(row(t("contacts.landmark"), el("p", {}, localized(config.landmark))));
    if (localized(config.hours)) rows.push(row(t("contacts.hours"), el("p", {}, localized(config.hours))));
    if (config.mapUrl) rows.push(external(config.mapUrl, t("contacts.map"), "maplink"));
    $("#contacts").replaceChildren(el("h3", {}, t("contacts.title")),
      ...(rows.length ? rows : [el("p", { class: "soon" }, t("contacts.soon"))]));

    const links = phones.map((p) => el("a", { href: telHref(p) }, p))
      .concat([["Telegram", contacts.telegram || contacts.telegramBot], ["Instagram", contacts.instagram]]
        .filter(([, url]) => url).map(([label, url]) => external(url, label)));
    $("#footerContacts").replaceChildren(...links.map((a) => el("li", {}, a)));
  }

  function renderMeta() {
    const meta = t("meta");
    document.documentElement.lang = lang;
    document.title = meta.title;
    $('meta[name="description"]').content = meta.description;
    $('meta[property="og:title"]').content = meta.title;
    $('meta[property="og:description"]').content = meta.description;
    $('meta[property="og:locale"]').content = meta.ogLocale;
    renderJsonLd(meta);
  }

  function renderJsonLd(meta) {
    const data = {
      "@context": "https://schema.org",
      "@type": "ProfessionalService",
      name: "Lingvex",
      description: meta.description,
      url: location.protocol.startsWith("http") ? location.origin + location.pathname : "",
      legalName: config.legalName,
      telephone: phones.map((p) => p.replace(/[^\d+]/g, "")),
      email: contacts.email,
      address: localized(config.address)
        ? { "@type": "PostalAddress", streetAddress: localized(config.address), addressLocality: "Tashkent", addressCountry: "UZ" }
        : "",
      hasMap: config.mapUrl,
      sameAs: [contacts.telegram, contacts.instagram].filter(Boolean),
    };
    Object.keys(data).forEach((key) => { if (!data[key] || !data[key].length && Array.isArray(data[key])) delete data[key]; });
    $("#jsonld").textContent = JSON.stringify(data);
  }

  function render() {
    renderMeta();
    $$("[data-i18n]").forEach((node) => { node.textContent = t(node.dataset.i18n); });
    $$("[data-i18n-label]").forEach((node) => node.setAttribute("aria-label", t(node.dataset.i18nLabel)));
    $$(".lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    renderCtas();
    renderStats();
    renderMock();
    renderDocuments();
    renderServices();
    renderOptions();
    renderCalc();
    renderSteps();
    renderLanguages();
    renderReviews();
    renderFaq();
    renderContacts();
    Object.keys(errors).forEach(showError);
    if (sending) $("#submitBtn").textContent = t("form.sending");
    renderResult();
  }

  function setLang(next) {
    if (!LANGS.includes(next)) return;
    lang = next;
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* storage blocked */ }
    const url = new URL(location.href);
    if (url.searchParams.has("lang")) {
      url.searchParams.set("lang", lang);
      history.replaceState(null, "", url);
    }
    render();
  }

  /* ---------- calculator ---------- */

  const pricing = config.pricing;
  const formatSum = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");

  function calcState() {
    return {
      doc: $("#cDoc").value,
      lang: $("#cLang").value,
      qty: Math.min(100, Math.max(1, parseInt($("#cQty").value, 10) || 1)),
      urgency: ($('input[name="urgency"]:checked') || {}).value || "standard",
      notary: $("#cNotary").checked,
    };
  }

  function renderCalc() {
    const s = calcState();
    const base = pricing.documents[s.doc];
    const priced = pricing.enabled && base > 0;
    const total = priced ? (base * pricing.urgency[s.urgency] + (s.notary ? pricing.notary : 0)) * s.qty : 0;
    $("#calcLabel").hidden = !priced;
    $("#calcValue").textContent = priced ? formatSum(total) + " " + t("calc.currency") : t("calc.onRequest");
    $("#calcHint").hidden = priced;
  }

  function selectDoc(id) {
    $("#cDoc").value = id;
    $("#fDoc").value = id;
    setError("doc", null);
    renderCalc();
  }

  $("#calcForm").addEventListener("input", renderCalc);
  $("#calcForm").addEventListener("change", renderCalc);
  $("#calcForm").addEventListener("submit", (e) => e.preventDefault());
  $("#cQty").addEventListener("blur", () => { $("#cQty").value = calcState().qty; });

  $("#calcSend").addEventListener("click", () => {
    const s = calcState();
    $("#fDoc").value = s.doc;
    $("#fLang").value = s.lang;
    setError("doc", null);
    $("#fComment").value = t("calc.summary")
      .replace("{qty}", s.qty)
      .replace("{urgency}", t("calc.urgencyItems." + s.urgency))
      .replace("{notary}", t(s.notary ? "calc.yes" : "calc.no"));
    result = null;
    renderResult();
  });

  /* ---------- mobile bottom bar ---------- */

  // hidden while the order form or footer is on screen, so it never covers them
  if ("IntersectionObserver" in window) {
    const visible = new Map();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => visible.set(entry.target, entry.isIntersecting));
      $("#bar").classList.toggle("is-hidden", Array.from(visible.values()).some(Boolean));
    });
    [$("#order"), $(".footer")].forEach((node) => observer.observe(node));
  }

  /* ---------- mobile menu ---------- */

  const burger = $("#burger");
  const nav = $("#nav");

  function setMenu(open) {
    burger.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
  }

  burger.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && burger.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      burger.focus();
    }
  });
  document.addEventListener("click", (e) => { if (!e.target.closest(".header")) setMenu(false); });
  $$(".lang button").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.lang)));

  /* ---------- order form ---------- */

  const form = $("#leadForm");
  const fields = { name: $("#fName"), phone: $("#fPhone"), doc: $("#fDoc") };
  const ERROR_KEYS = { name: "form.errName", phone: "form.errPhone", doc: "form.errDoc" };

  function phoneDigits(raw) {
    let digits = raw.replace(/\D/g, "");
    // pasted or autofilled full number
    if (digits.startsWith("998") && (raw.trim().startsWith("+") || digits.length >= 12)) digits = digits.slice(3);
    return digits;
  }

  function formatPhone(digits) {
    return [digits.slice(0, 2), digits.slice(2, 5), digits.slice(5, 7), digits.slice(7, 9)].filter(Boolean).join(" ");
  }

  fields.phone.addEventListener("input", () => {
    const input = fields.phone;
    const before = input.value.slice(0, input.selectionStart).replace(/\D/g, "").length;
    const all = input.value.replace(/\D/g, "").length;
    const digits = phoneDigits(input.value).slice(0, 9);
    input.value = formatPhone(digits);
    if (before < all) { // keep the caret in place when editing in the middle
      let pos = 0;
      for (let seen = 0; pos < input.value.length && seen < before; pos++) {
        if (/\d/.test(input.value[pos])) seen++;
      }
      input.setSelectionRange(pos, pos);
    }
  });

  function showError(field) {
    const key = errors[field];
    $('[data-error="' + field + '"]').textContent = key ? t(key) : "";
    fields[field].setAttribute("aria-invalid", String(Boolean(key)));
  }

  function setError(field, key) {
    errors[field] = key;
    showError(field);
  }

  Object.entries(fields).forEach(([name, input]) =>
    input.addEventListener("input", () => { if (errors[name]) setError(name, null); }));

  function validate() {
    const valid = {
      name: fields.name.value.trim().length >= 2,
      phone: phoneDigits(fields.phone.value).length === 9,
      doc: fields.doc.value !== "",
    };
    Object.entries(valid).forEach(([name, ok]) => setError(name, ok ? null : ERROR_KEYS[name]));
    const firstBad = Object.keys(valid).find((name) => !valid[name]);
    if (firstBad) fields[firstBad].focus();
    return !firstBad;
  }

  function buildMessage(data) {
    return [
      t("form.messageHead"),
      t("form.name") + ": " + data.name,
      t("form.phone") + ": " + data.phone,
      t("form.doc") + ": " + docName(data.document),
      data.language ? t("form.lang") + ": " + langName(data.language) : null,
      data.comment ? t("form.comment") + ": " + data.comment : null,
    ].filter(Boolean).join("\n");
  }

  function copyText(area, button) {
    const done = () => { button.textContent = t("form.copied"); };
    const legacy = () => {
      area.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { /* unsupported */ }
      button.textContent = t(ok ? "form.copied" : "form.copyFail");
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(area.value).then(done, legacy);
    else legacy();
  }

  function contactButtons() {
    return [
      telegramUrl ? external(telegramUrl, t("form.telegram"), "btn btn--primary") : null,
      phones.length ? el("a", { href: telHref(phones[0]), class: "btn btn--ghost" }, t("form.call")) : null,
    ].filter(Boolean);
  }

  function renderResult() {
    const box = $("#formResult");
    box.hidden = !result;
    form.hidden = Boolean(result) && result.type !== "error";
    if (!result) { box.replaceChildren(); return; }

    const back = el("button", { type: "button", class: "linklike", onclick: () => { result = null; renderResult(); fields.name.focus(); } }, t("form.again"));

    if (result.type === "ok") {
      box.replaceChildren(el("h3", {}, t("form.okTitle")), el("p", {}, t("form.okText")), back);
    } else if (result.type === "error") {
      box.replaceChildren(el("h3", {}, t("form.errTitle")), el("p", {}, t("form.errText")),
        el("div", { class: "result__actions" }, ...contactButtons()));
    } else {
      const area = el("textarea", { readonly: "", rows: "7", "aria-label": t("form.messageLabel") });
      area.value = buildMessage(result.data);
      const copy = el("button", { type: "button", class: "btn btn--ghost" }, t("form.copy"));
      copy.addEventListener("click", () => copyText(area, copy));
      box.replaceChildren(el("h3", {}, t("form.manualTitle")),
        el("p", {}, t(telegramUrl || phones.length ? "form.manualText" : "form.noContactText")), area,
        el("div", { class: "result__actions" }, copy, ...contactButtons()), back);
    }
  }

  function finish(type, data) {
    result = { type, data };
    renderResult();
    $("#formResult").focus({ preventScroll: true });
    $("#formResult").scrollIntoView({ block: "nearest" });
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (sending || !validate()) return;

    // honeypot: bots fill hidden fields; pretend everything went fine
    if ($("#fWebsite").value) { form.reset(); finish("ok"); return; }

    const data = {
      name: fields.name.value.trim(),
      phone: "+998" + phoneDigits(fields.phone.value),
      document: fields.doc.value,
      language: $("#fLang").value,
      comment: $("#fComment").value.trim(),
      lang,
      source: "website",
    };

    if (!config.LEAD_ENDPOINT) { finish("manual", data); return; }

    const button = $("#submitBtn");
    sending = true;
    button.disabled = true;
    button.textContent = t("form.sending");
    result = null;
    renderResult();

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    let ok = false;
    try {
      const response = await fetch(config.LEAD_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: controller.signal,
      });
      ok = response.ok;
    } catch (e) {
      ok = false;
    }
    clearTimeout(timer);
    sending = false;
    button.disabled = false;
    button.textContent = t("form.submit");
    if (ok) form.reset();
    finish(ok ? "ok" : "error", data);
  });

  $("#year").textContent = new Date().getFullYear();
  render();
})();
