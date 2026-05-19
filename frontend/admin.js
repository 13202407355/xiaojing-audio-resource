const categoryLabels = {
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
let agents = [];

const form = document.querySelector("#resourceForm");
const adminTable = document.querySelector("#adminTable");
const adminSummary = document.querySelector("#adminSummary");
const formMessage = document.querySelector("#formMessage");
const adminSearch = document.querySelector("#adminSearch");
const newResource = document.querySelector("#newResource");
const logoutButton = document.querySelector("#logoutButton");
const agentSearch = document.querySelector("#agentSearch");
const agentTable = document.querySelector("#agentTable");

function handleUnauthorized(response) {
  if (response.status === 401) {
    window.location.href = "/login.html";
    return true;
  }
  return false;
}

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function uploadFile(file) {
  if (!file) return "";
  const response = await fetch("/api/upload", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      name: file.name,
      type: file.type,
      contentBase64: await fileToBase64(file),
    }),
  });
  if (handleUnauthorized(response)) throw new Error("unauthorized");
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "upload_failed");
  return data.url;
}

async function loadResources() {
  const response = await fetch("/api/resources");
  if (handleUnauthorized(response)) return;
  resources = await response.json();
  renderTable();
}

async function loadAgents() {
  const response = await fetch("/api/agents");
  if (handleUnauthorized(response)) return;
  agents = await response.json();
  renderAgents();
}

function renderTable() {
  const query = adminSearch.value.trim().toLowerCase();
  const rows = resources.filter((item) => {
    const text = [item.title, item.description, item.category, ...(item.tags || [])].join(" ").toLowerCase();
    return !query || text.includes(query);
  });

  adminSummary.textContent = `共 ${resources.length} 条资料，当前显示 ${rows.length} 条`;
  adminTable.innerHTML = rows
    .map((item) => `
      <article class="admin-row">
        <div>
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.description)}</p>
        </div>
        <div>${escapeHtml(categoryLabels[item.category] || item.category)}</div>
        <div>${escapeHtml(item.status === "published" ? "上架" : "草稿")} · ${escapeHtml(item.price || item.access || "免费")}</div>
        <div class="admin-row__actions">
          <button type="button" data-edit="${escapeHtml(item.id)}">编辑</button>
          <button type="button" data-delete="${escapeHtml(item.id)}">删除</button>
        </div>
      </article>
    `)
    .join("");
}

function formatDate(value) {
  const date = value ? new Date(value) : new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function renderAgents() {
  const query = agentSearch.value.trim().toLowerCase();
  const rows = agents.filter((item) => {
    const text = [item.name, item.contact, item.channel, item.audience, item.plan, item.status].join(" ").toLowerCase();
    return !query || text.includes(query);
  });

  agentTable.innerHTML = rows.length
    ? rows
        .map((item) => `
          <article class="admin-row admin-row--agent">
            <div>
              <h3>${escapeHtml(item.name)} · ${escapeHtml(item.contact)}</h3>
              <p>${escapeHtml(item.channel || "未填写渠道")} / ${escapeHtml(item.audience || "未填写客户基础")}</p>
              <p>${escapeHtml(item.plan || "未填写合作想法")}</p>
            </div>
            <div>${escapeHtml(formatDate(item.createdAt))}</div>
            <div>
              <select data-agent-status="${escapeHtml(item.id)}">
                <option value="new" ${item.status === "new" ? "selected" : ""}>新申请</option>
                <option value="contacted" ${item.status === "contacted" ? "selected" : ""}>已联系</option>
                <option value="approved" ${item.status === "approved" ? "selected" : ""}>已通过</option>
                <option value="rejected" ${item.status === "rejected" ? "selected" : ""}>不合适</option>
              </select>
            </div>
            <div class="admin-row__actions">
              <button type="button" data-agent-delete="${escapeHtml(item.id)}">删除</button>
            </div>
          </article>
        `)
        .join("")
    : `<div class="empty-state">暂无代理申请。</div>`;
}

function fillForm(item) {
  form.elements.id.value = item.id || "";
  form.elements.title.value = item.title || "";
  form.elements.category.value = item.category || "samples";
  form.elements.access.value = item.access || "VIP免费";
  form.elements.price.value = item.price || "";
  form.elements.status.value = item.status || "published";
  form.elements.description.value = item.description || "";
  form.elements.tags.value = (item.tags || []).join(", ");
  form.elements.downloadUrl.value = item.downloadUrl || "";
  form.scrollIntoView({ behavior: "smooth", block: "start" });
}

function resetForm() {
  form.reset();
  form.elements.id.value = "";
  formMessage.textContent = "";
}

async function saveResource(event) {
  event.preventDefault();
  formMessage.textContent = "正在保存...";

  try {
    const coverUrl = await uploadFile(form.elements.coverFile.files[0]);
    const assetUrl = await uploadFile(form.elements.assetFile.files[0]);
    const id = form.elements.id.value;
    const existing = resources.find((item) => item.id === id) || {};
    const payload = {
      title: form.elements.title.value.trim(),
      category: form.elements.category.value,
      access: form.elements.access.value,
      price: form.elements.price.value.trim(),
      status: form.elements.status.value,
      description: form.elements.description.value.trim(),
      tags: form.elements.tags.value.split(",").map((tag) => tag.trim()).filter(Boolean),
      downloadUrl: assetUrl || form.elements.downloadUrl.value.trim() || existing.downloadUrl || "",
      coverUrl: coverUrl || existing.coverUrl || "",
      downloads: existing.downloads || 0,
    };

    const response = await fetch(id ? `/api/resources/${id}` : "/api/resources", {
      method: id ? "PUT" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (handleUnauthorized(response)) return;
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "save_failed");

    formMessage.textContent = "已保存，前台会自动读取最新资料。";
    resetForm();
    await loadResources();
  } catch (error) {
    formMessage.textContent = `保存失败：${error.message}`;
  }
}

async function deleteResource(id) {
  const item = resources.find((resource) => resource.id === id);
  if (!item) return;
  if (!confirm(`确定删除「${item.title}」吗？`)) return;

  const response = await fetch(`/api/resources/${id}`, { method: "DELETE" });
  if (handleUnauthorized(response)) return;
  if (!response.ok) {
    formMessage.textContent = "删除失败。";
    return;
  }
  await loadResources();
}

async function updateAgentStatus(id, status) {
  const response = await fetch(`/api/agents/${id}`, {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ status }),
  });
  if (handleUnauthorized(response)) return;
  await loadAgents();
}

async function deleteAgent(id) {
  const item = agents.find((agent) => agent.id === id);
  if (!item) return;
  if (!confirm(`确定删除「${item.name}」的代理申请吗？`)) return;
  const response = await fetch(`/api/agents/${id}`, { method: "DELETE" });
  if (handleUnauthorized(response)) return;
  await loadAgents();
}

adminTable.addEventListener("click", (event) => {
  const edit = event.target.closest("[data-edit]");
  if (edit) {
    const item = resources.find((resource) => resource.id === edit.dataset.edit);
    if (item) fillForm(item);
  }

  const remove = event.target.closest("[data-delete]");
  if (remove) deleteResource(remove.dataset.delete);
});

form.addEventListener("submit", saveResource);
form.addEventListener("reset", () => setTimeout(resetForm, 0));
adminSearch.addEventListener("input", renderTable);
newResource.addEventListener("click", resetForm);
agentSearch.addEventListener("input", renderAgents);
agentTable.addEventListener("change", (event) => {
  const select = event.target.closest("[data-agent-status]");
  if (select) updateAgentStatus(select.dataset.agentStatus, select.value);
});
agentTable.addEventListener("click", (event) => {
  const remove = event.target.closest("[data-agent-delete]");
  if (remove) deleteAgent(remove.dataset.agentDelete);
});
logoutButton.addEventListener("click", async () => {
  await fetch("/api/auth/logout", { method: "POST" });
  window.location.href = "/login.html";
});

Promise.all([loadResources(), loadAgents()]).catch(() => {
  adminSummary.textContent = "后台服务未启动。请运行 node server.js 后再使用资料维护功能。";
});
