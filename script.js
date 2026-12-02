/* The site reads content/site.json and content/posts/*.md. Edit them from /admin, not here. */
const _h = location.hostname, _seg = location.pathname.split("/")[1] || "", _gh = _h.endsWith("github.io");
const OWNER = _gh ? _h.split(".")[0] : "Areeba79";
const REPO = _gh && _seg && !/\.(html?|js)$/.test(_seg) && _seg !== "admin" ? _seg : `${OWNER}.github.io`;

const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = d => isNaN(new Date(d)) ? "" : new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
const li = a => `<ul>${(a || []).map(x => `<li>${esc(x.title)}${x.sub ? `<small>${esc(x.sub)}</small>` : ""}</li>`).join("")}</ul>`;
const safeUrl = u => /^(https?:\/\/|\/|[\w.-]+\/|#)/i.test(u || "") ? u : "#";

fetch("content/site.json").then(r => r.json()).then(init).catch(() => {
  document.body.insertAdjacentHTML("afterbegin", `<p style="padding:2rem">Content could not load. Open the site from its web address, not as a local file.</p>`);
});

function portrait(el, C) {
  const initials = C.name.split(" ").map(w => w[0]).join("");
  el.innerHTML = `<img src="${esc(C.photo)}" alt="Portrait of ${esc(C.name)}">`;
  el.firstChild.onerror = () => { el.innerHTML = `<div class="ph">${esc(initials)}</div>`; };
}

let lbList = [], current = 0;
function init(C) {
  document.title = `${C.name} – AI for Biology`;
  $("#logo").textContent = C.name;
  $("#role").textContent = C.role;
  $("#tagline").textContent = C.tagline;
  $("#intro").textContent = C.intro;
  $("#now").textContent = C.now;
  $("#cv").href = C.cv || "#";
  portrait($("#heroPhoto"), C);
  portrait($("#photo"), C);
  $("#aboutText").innerHTML = `<h2>About me</h2>${(C.about || []).map(p => `<p>${esc(p)}</p>`).join("")}<h3>Education</h3>${li(C.education)}<h3>Honours and service</h3>${li(C.honors)}`;
  $("#mail").textContent = C.email;
  $("#mail").href = `mailto:${C.email}`;
  $("#socials").innerHTML = (C.socials || []).map(s => `<a href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener">${esc(s.label)}</a>`).join("");
  $("#copy").textContent = `© ${new Date().getFullYear()} ${C.name}`;

  $("#timeline").innerHTML = (C.research || []).map(r => `
    <article class="tl"><time>${esc(r.when)}</time><div><h3>${esc(r.role)}</h3><p class="org">${esc(r.org)}</p><p>${esc(r.text)}</p></div></article>`).join("");
  $("#projects").innerHTML = (C.projects || []).map(p => {
    const body = `<div><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p><div class="tags">${(p.tags || []).map(t => `<span>${esc(t)}</span>`).join("")}</div>${p.url ? `<span class="go">View on GitHub</span>` : ""}</div>`;
    return p.url ? `<a class="card" href="${esc(safeUrl(p.url))}" target="_blank" rel="noopener">${body}</a>` : `<article class="card">${body}</article>`;
  }).join("");
  $("#skillGrid").innerHTML = (C.skills || []).map(s => `<div class="skill"><h3>${esc(s.group)}</h3><div class="chips">${(s.items || []).map(i => `<span>${esc(i)}</span>`).join("")}</div></div>`).join("");

  $("#pubs").innerHTML = (C.publications || []).map(p => `
    <article class="pubitem">
      <span class="status">${esc(p.status)}</span>
      <h3>${esc(p.title)}</h3>
      <p class="org">${esc(p.authors || "")}${p.venue ? " · " + esc(p.venue) : ""}${p.year ? " · " + esc(p.year) : ""}</p>
      <p>${esc(p.text || "")}</p>
      ${p.link ? `<a class="go" href="${esc(safeUrl(p.link))}" target="_blank" rel="noopener">Read the paper</a>` : ""}
    </article>
  `).join("") || `<p class="muted">Publications will appear here.</p>`;


  /* Gallery: Research, Events, Wildlife Photography */
  const gal = (C.gallery || []).map(g => ({
    ...g,
    src: g.src?.startsWith("/images/")
      ? g.src.slice(1)
      : g.src
  }));
  const cats = ["All", "Research", "Events", "Wildlife Photography"];
  let shown = gal;
  $("#filters").innerHTML = cats.map((c, i) => `<button aria-pressed="${i === 0}">${esc(c)}</button>`).join("");
  const draw = cat => {
    shown = gal.filter(g => cat === "All" || g.cat === cat);
    $("#grid").innerHTML = shown.length ? shown.map((g, i) => `<button data-i="${i}" aria-label="Open ${esc(g.title)}"><img src="${esc(g.src)}" alt="${esc(g.title)}" loading="lazy"><span><b>${esc(g.title)}</b>${esc(g.text || "")}
${g.date ? `<p class="gallery-date">${esc(g.date)}</p>` : ""}</span></button>`).join("") : `<p class="muted">No photos here yet.</p>`;
  };
  draw("All");
  $("#filters").addEventListener("click", e => {
    if (e.target.tagName !== "BUTTON") return;
    document.querySelectorAll("#filters button").forEach(b => b.setAttribute("aria-pressed", b === e.target));
    draw(e.target.textContent);
  });
  $("#grid").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { lbList = shown; openPhoto(+b.dataset.i); } });
}

/* Lightbox and dialogs */
const lb = $("#lightbox");
function openPhoto(i) {
  current = (i + lbList.length) % lbList.length;
  lb.querySelector("img").src = lbList[current].src;
  lb.querySelector("img").alt = lbList[current].title;
  lb.querySelector("figcaption").innerHTML = `<b>${esc(lbList[current].title)}</b>${lbList[current].text ? `<span>${esc(lbList[current].text)}</span>` : ""}`;
  if (!lb.open) lb.showModal();
}
lb.querySelector(".prev").onclick = () => openPhoto(current - 1);
lb.querySelector(".next").onclick = () => openPhoto(current + 1);
lb.addEventListener("keydown", e => { if (e.key === "ArrowLeft") openPhoto(current - 1); if (e.key === "ArrowRight") openPhoto(current + 1); });
document.querySelectorAll("[data-close]").forEach(b => b.onclick = () => b.closest("dialog").close());
document.querySelectorAll("dialog").forEach(d => d.addEventListener("click", e => { if (e.target === d || e.target.tagName === "FIGURE") d.close(); }));

/* Beyond the Abstract: markdown files in content/posts, written from /admin */
let posts = [];
function parsePost(txt, name) {
  const m = txt.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return null;
  const d = {};
  m[1].split(/\r?\n/).forEach(l => { const i = l.indexOf(":"); if (i > 0) d[l.slice(0, i).trim()] = l.slice(i + 1).trim().replace(/^["']|["']$/g, ""); });
  return { ...d, body: m[2], name };
}
const mins = b => Math.max(1, Math.round((b || "").split(/\s+/).length / 200));
const excerpt = b => (b || "").replace(/[#*_>`!\[\]()]/g, "").replace(/\s+/g, " ").slice(0, 170) + "…";
function drawPosts(cat) {
  const list = posts.filter(p => cat === "All" || p.category === cat);
  $("#posts").innerHTML = list.map(p => `
    <article class="post" data-n="${esc(p.name)}" tabindex="0">
      <p class="meta"><b>${esc(p.category || "")}</b> ${p.category ? "·" : ""} ${fmt(p.date)} · ${mins(p.body)} min read</p>
      <h3>${esc(p.title)}</h3><p>${esc(excerpt(p.body))}</p></article>`).join("");
}
async function loadPosts() {
  const box = $("#posts");
  try {
    const r = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/contents/content/posts`);
    if (r.status === 404) { box.innerHTML = `<p class="muted">The first article is on its way.</p>`; return; }
    if (!r.ok) throw new Error(r.status);
    const files = (await r.json()).filter(f => f.name.endsWith(".md"));
    posts = (await Promise.all(files.map(async f => parsePost(await (await fetch(f.download_url)).text(), f.name))))
      .filter(p => p && p.draft !== "true").sort((a, b) => new Date(b.date) - new Date(a.date));
    if (!posts.length) { box.innerHTML = `<p class="muted">The first article is on its way.</p>`; return; }
    const cats = ["All", ...new Set(posts.map(p => p.category).filter(Boolean))];
    $("#catFilters").innerHTML = cats.map((c, i) => `<button aria-pressed="${i === 0}">${esc(c)}</button>`).join("");
    $("#catFilters").onclick = e => {
      if (e.target.tagName !== "BUTTON") return;
      document.querySelectorAll("#catFilters button").forEach(b => b.setAttribute("aria-pressed", b === e.target));
      drawPosts(e.target.textContent);
    };
    drawPosts("All");
  } catch {
    box.innerHTML = `<p class="muted">Articles couldn’t load right now. Please try again shortly.</p>`;
  }
}
function openPost(n) {
  const p = posts.find(x => x.name === n); if (!p) return;
  const paper = p.paper || p.link ? `<p class="paper"><strong>The paper.</strong> ${esc(p.paper || "")} ${p.link ? `<a href="${esc(safeUrl(p.link))}" target="_blank" rel="noopener">Open the paper</a>` : ""}</p>` : "";
  $("#readerBody").innerHTML = DOMPurify.sanitize(`<h1>${esc(p.title)}</h1><time>${esc(p.category || "")} · ${fmt(p.date)} · ${mins(p.body)} min read</time>${paper}` + marked.parse(p.body || ""), { ADD_ATTR: ["target", "rel"] });
  $("#reader").showModal();
}
$("#posts").addEventListener("click", e => { const a = e.target.closest(".post"); if (a) openPost(a.dataset.n); });
$("#posts").addEventListener("keydown", e => { if (e.key === "Enter") { const a = e.target.closest(".post"); if (a) openPost(a.dataset.n); } });
loadPosts();
