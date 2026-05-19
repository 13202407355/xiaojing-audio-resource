const categoryLabels = {
  all: "全部资源",
  samples: "采样音色",
  presets: "混音预设",
  projects: "工程模板",
  courses: "教程课程",
  plugins: "插件工具",
  soundcard: "声卡调试",
  routing: "直播路由",
  vocal: "人声调音",
  "ai-cover": "AI翻唱",
  recording: "录音棚",
  broadcast: "播客配音",
  mixing: "混音母带",
};

let resources = [];
let activeFilter = "all";
let activeQuery = "";
let activeAccess = "all";

const resourceGrid = document.querySelector("#resourceGrid");
const latestList = document.querySelector("#latestList");
const rankList = document.querySelector("#rankList");
const statusLine = document.querySelector("#statusLine");
const categoryStats = document.querySelector("#categoryStats");
const searchForm = document.querySelector("#searchForm");
const searchInput = document.querySelector("#searchInput");
const backTop = document.querySelector("#backTop");
const dialog = document.querySelector("#resourceDialog");
const dialogContent = document.querySelector("#dialogContent");
const dialogClose = document.querySelector("#dialogClose");
const sideContact = document.querySelector(".side-contact");
let sideContactTimer;

const fallbackResources = [
  {
    id: "demo-1",
    title: "直播人声混音预设链合集",
    category: "presets",
    access: "VIP免费",
    price: "",
    description: "适合 Studio One、Cubase、FL Studio 的直播人声处理链，包含降噪、EQ、压缩、混响和延迟参数说明。",
    tags: ["人声", "直播", "Studio One", "Waves"],
    downloadUrl: "#",
    coverUrl: "",
    downloads: 12600,
    status: "published",
    createdAt: "2026-05-17T00:00:00.000Z",
  },
  {
    id: "demo-2",
    title: "流行编曲鼓组采样包",
    category: "samples",
    access: "积分",
    price: "38积分",
    description: "包含 Kick、Snare、Clap、Hi-hat、Fill 和 FX，上手即可用于流行、说唱、短视频配乐。",
    tags: ["鼓组", "采样", "编曲"],
    downloadUrl: "#",
    coverUrl: "",
    downloads: 9800,
    status: "published",
    createdAt: "2026-05-16T00:00:00.000Z",
  },
  {
    id: "demo-3",
    title: "AI翻唱工程环境搭建课程",
    category: "courses",
    access: "付费",
    price: "¥69",
    description: "从声卡路由、伴奏分离、模型推理到后期修音，适合想做 AI 翻唱和直播互动的用户。",
    tags: ["AI翻唱", "课程", "声卡路由"],
    downloadUrl: "#",
    coverUrl: "",
    downloads: 7100,
    status: "published",
    createdAt: "2026-05-15T00:00:00.000Z",
  },
  {
    id: "demo-4",
    title: "Studio One 流行歌工程模板",
    category: "projects",
    access: "VIP免费",
    price: "",
    description: "包含轨道分组、总线、效果发送、主唱和和声处理链，适合快速开新工程。",
    tags: ["Studio One", "工程模板", "流行歌"],
    downloadUrl: "#",
    coverUrl: "",
    downloads: 6500,
    status: "published",
    createdAt: "2026-05-14T00:00:00.000Z",
  },
];

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatDate(value) {
  const date = value ? new Date(value) : new Date();
  return `${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function getVisibleResources() {
  return resources.filter((item) => {
    if (item.status !== "published") return false;
    const haystack = [item.title, item.description, item.category, ...(item.tags || [])].join(" ").toLowerCase();
    const matchesFilter = activeFilter === "all" || item.category === activeFilter;
    const matchesAccess = activeAccess === "all" || item.access === "免费";
    const matchesQuery = !activeQuery || haystack.includes(activeQuery);
    return matchesFilter && matchesAccess && matchesQuery;
  });
}

function renderCategoryStats() {
  const published = resources.filter((item) => item.status === "published");
  categoryStats.innerHTML = Object.entries(categoryLabels)
    .filter(([key]) => key !== "all")
    .map(([key, label]) => {
      const count = published.filter((item) => item.category === key).length;
      return `<div class="category-stat"><span>${label}</span><b>${count}</b></div>`;
    })
    .join("");
}

function renderCoverArt(item) {
  if (item.coverUrl) {
    return `
      <img src="${escapeHtml(item.coverUrl)}" alt="${escapeHtml(item.title)}封面" />
      <span class="thumb__badge">${escapeHtml(categoryLabels[item.category] || item.category)}</span>
    `;
  }

  const label = categoryLabels[item.category] || "音频资源";
  const title = escapeHtml(item.title);
  const access = escapeHtml(item.price || item.access || "精选资源");
  return `
    <div class="cover-art">
      <div class="cover-art__grain"></div>
      <div class="cover-art__top">
        <span>小景资源</span>
        <b>${escapeHtml(label)}</b>
      </div>
      <strong>${title}</strong>
      <div class="cover-art__visual" aria-hidden="true">
        <i></i><i></i><i></i><i></i><i></i>
      </div>
      <div class="cover-art__bottom">
        <span>Audio Library</span>
        <em>${access}</em>
      </div>
    </div>
  `;
}

function renderResources() {
  const visible = getVisibleResources();
  statusLine.textContent = `当前显示 ${visible.length} 条资料，共 ${resources.length} 条资源。`;
  resourceGrid.innerHTML = visible
    .map((item) => {
      const tags = (item.tags || []).slice(0, 3).map((tag) => `<span>${escapeHtml(tag)}</span>`).join("");
      const cover = renderCoverArt(item);
      return `
        <article class="resource-card">
          <div class="thumb thumb--${escapeHtml(item.category)}">${cover}</div>
          <div class="resource-card__body">
            <h3>${escapeHtml(item.title)}</h3>
            <p>${escapeHtml(item.description)}</p>
            <div class="tag-list">${tags}</div>
            <div class="resource-meta">
              <span>${escapeHtml(categoryLabels[item.category] || item.category)}</span>
              <b>${escapeHtml(item.price || item.access || "免费")}</b>
            </div>
            <div class="resource-actions">
              <button type="button" data-detail="${escapeHtml(item.id)}">详情</button>
              <a href="${escapeHtml(item.downloadUrl || "#")}" target="_blank" rel="noreferrer">下载</a>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderLatest() {
  latestList.innerHTML = resources
    .filter((item) => item.status === "published")
    .slice()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 4)
    .map((item) => `
      <article>
        <time>${formatDate(item.createdAt)}</time>
        <div>
          <h3><a href="#resources" data-detail="${escapeHtml(item.id)}">${escapeHtml(item.title)}</a></h3>
          <p>${escapeHtml(item.description)}</p>
        </div>
      </article>
    `)
    .join("");
}

function renderRank() {
  rankList.innerHTML = resources
    .filter((item) => item.status === "published")
    .slice()
    .sort((a, b) => (b.downloads || 0) - (a.downloads || 0))
    .slice(0, 6)
    .map((item) => `<li><a href="#resources" data-detail="${escapeHtml(item.id)}">${escapeHtml(item.title)}</a><span>${Number(item.downloads || 0).toLocaleString()}</span></li>`)
    .join("");
}

function renderAll() {
  renderCategoryStats();
  renderResources();
  renderLatest();
  renderRank();
}

function showDetail(id) {
  const item = resources.find((resource) => resource.id === id);
  if (!item) return;
  dialogContent.innerHTML = `
    <div class="dialog-content">
      <h2>${escapeHtml(item.title)}</h2>
      <p>${escapeHtml(item.description)}</p>
      <div class="tag-list">${(item.tags || []).map((tag) => `<span>${escapeHtml(tag)}</span>`).join("")}</div>
      <p><b>分类：</b>${escapeHtml(categoryLabels[item.category] || item.category)}</p>
      <p><b>权限：</b>${escapeHtml(item.access || "免费")} ${item.price ? ` / ${escapeHtml(item.price)}` : ""}</p>
      <p><b>下载次数：</b>${Number(item.downloads || 0).toLocaleString()}</p>
      <a class="button button--primary" href="${escapeHtml(item.downloadUrl || "#")}" target="_blank" rel="noreferrer">打开下载地址</a>
    </div>
  `;
  dialog.showModal();
}

async function loadResources() {
  try {
    const response = await fetch("/api/public/resources");
    if (!response.ok) throw new Error("api unavailable");
    resources = await response.json();
  } catch (error) {
    resources = fallbackResources;
    statusLine.textContent = "当前显示精选资源，完整资源库请稍后刷新。";
  }
  renderAll();
}

function setFilter(value) {
  activeFilter = value;
  activeAccess = "all";
  document.querySelectorAll("[data-filter]").forEach((button) => {
    button.classList.toggle("active", button.dataset.filter === value);
  });
  document.querySelectorAll("[data-access]").forEach((button) => button.classList.remove("active"));
  renderResources();
}

function setAccess(value) {
  activeAccess = value;
  activeFilter = "all";
  document.querySelectorAll("[data-filter]").forEach((button) => {
    button.classList.toggle("active", button.dataset.filter === "all");
  });
  document.querySelectorAll("[data-access]").forEach((button) => {
    button.classList.toggle("active", button.dataset.access === value);
  });
  renderResources();
}

document.addEventListener("click", (event) => {
  const filterButton = event.target.closest("[data-filter]");
  if (filterButton) setFilter(filterButton.dataset.filter);

  const accessButton = event.target.closest("[data-access]");
  if (accessButton) setAccess(accessButton.dataset.access);

  const detailTarget = event.target.closest("[data-detail]");
  if (detailTarget) {
    event.preventDefault();
    showDetail(detailTarget.dataset.detail);
  }
});

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  activeQuery = searchInput.value.trim().toLowerCase();
  renderResources();
  resourceGrid.scrollIntoView({ behavior: "smooth", block: "start" });
});

searchInput.addEventListener("input", () => {
  activeQuery = searchInput.value.trim().toLowerCase();
  renderResources();
});

window.addEventListener("scroll", () => {
  backTop.classList.toggle("show", window.scrollY > 520);
  if (!sideContact) return;
  sideContact.classList.add("side-contact--hidden");
  clearTimeout(sideContactTimer);
  sideContactTimer = setTimeout(() => {
    sideContact.classList.remove("side-contact--hidden");
  }, 420);
});

backTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

dialogClose.addEventListener("click", () => dialog.close());

loadResources();
