const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");

const backendRoot = __dirname;
const projectRoot = path.join(backendRoot, "..");
const frontendRoot = path.join(projectRoot, "frontend");
const dataDir = path.join(backendRoot, "data");
const uploadDir = path.join(backendRoot, "uploads");
const dataFile = path.join(dataDir, "resources.json");
const agentFile = path.join(dataDir, "agent-applications.json");
const vipFile = path.join(dataDir, "vip-orders.json");
const tuningFile = path.join(dataDir, "tuning-appointments.json");
const port = Number(process.env.PORT || 5178);
const adminPassword = process.env.ADMIN_PASSWORD || "";
const sessions = new Set();

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".zip": "application/zip",
  ".rar": "application/vnd.rar",
  ".7z": "application/x-7z-compressed",
  ".wav": "audio/wav",
  ".mp3": "audio/mpeg",
  ".flac": "audio/flac",
  ".mp4": "video/mp4",
  ".pdf": "application/pdf",
};

const streamableTypes = new Set([".mp4", ".mp3", ".wav", ".flac"]);

const seedResources = [
  {
    id: "seed-vocal-chain",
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
    updatedAt: "2026-05-17T00:00:00.000Z",
  },
  {
    id: "seed-free-soundcard-checklist",
    title: "声卡调试前检查清单",
    category: "soundcard",
    access: "免费",
    price: "免费",
    description: "整理声卡驱动、采样率、麦克风增益、监听、OBS采集等基础检查项，适合新用户调试前自查。",
    tags: ["免费", "声卡", "检查清单"],
    downloadUrl: "#",
    coverUrl: "",
    downloads: 8600,
    status: "published",
    createdAt: "2026-05-09T00:00:00.000Z",
    updatedAt: "2026-05-09T00:00:00.000Z",
  },
  {
    id: "seed-free-vocal-eq",
    title: "人声EQ入门参数参考",
    category: "vocal",
    access: "免费",
    price: "免费",
    description: "提供男声、女声、口播、K歌常见 EQ 调整方向，帮助普通用户理解闷、刺、薄、糊的处理思路。",
    tags: ["免费", "人声", "EQ"],
    downloadUrl: "#",
    coverUrl: "",
    downloads: 7900,
    status: "published",
    createdAt: "2026-05-08T00:00:00.000Z",
    updatedAt: "2026-05-08T00:00:00.000Z",
  },
  {
    id: "seed-free-obs-audio",
    title: "OBS直播声音设置教程",
    category: "routing",
    access: "免费",
    price: "免费",
    description: "适合直播新手的 OBS 声音采集设置说明，包含桌面声、麦克风、监听和常见无声问题排查。",
    tags: ["免费", "OBS", "直播"],
    downloadUrl: "#",
    coverUrl: "",
    downloads: 7300,
    status: "published",
    createdAt: "2026-05-07T00:00:00.000Z",
    updatedAt: "2026-05-07T00:00:00.000Z",
  },
  {
    id: "seed-soundcard-routing",
    title: "直播声卡路由配置资料包",
    category: "routing",
    access: "VIP免费",
    price: "",
    description: "覆盖 OBS、Voicemeeter、Studio One 监听与直播输出路由，适合直播间快速排查声音链路。",
    tags: ["声卡", "直播路由", "OBS", "Voicemeeter"],
    downloadUrl: "#",
    coverUrl: "",
    downloads: 5800,
    status: "published",
    createdAt: "2026-05-13T00:00:00.000Z",
    updatedAt: "2026-05-13T00:00:00.000Z",
  },
  {
    id: "seed-vocal-tuning",
    title: "K歌人声精修调音预设",
    category: "vocal",
    access: "VIP免费",
    price: "",
    description: "包含亮声、厚声、通透、温柔、直播K歌多种人声方向，可用于快速建立个人音色。",
    tags: ["人声", "K歌", "调音预设"],
    downloadUrl: "#",
    coverUrl: "",
    downloads: 5200,
    status: "published",
    createdAt: "2026-05-12T00:00:00.000Z",
    updatedAt: "2026-05-12T00:00:00.000Z",
  },
  {
    id: "seed-podcast-chain",
    title: "播客配音降噪与响度模板",
    category: "broadcast",
    access: "积分",
    price: "28积分",
    description: "适合播客、口播、课程录制和短视频旁白，包含降噪、压缩、响度标准和导出建议。",
    tags: ["播客", "配音", "降噪", "响度"],
    downloadUrl: "#",
    coverUrl: "",
    downloads: 4300,
    status: "published",
    createdAt: "2026-05-11T00:00:00.000Z",
    updatedAt: "2026-05-11T00:00:00.000Z",
  },
  {
    id: "seed-mastering-template",
    title: "流行歌曲混音母带参考模板",
    category: "mixing",
    access: "付费",
    price: "¥49",
    description: "包含总线处理、参考响度、低频控制和母带导出流程，适合发布前统一歌曲质感。",
    tags: ["混音", "母带", "总线"],
    downloadUrl: "#",
    coverUrl: "",
    downloads: 3900,
    status: "published",
    createdAt: "2026-05-10T00:00:00.000Z",
    updatedAt: "2026-05-10T00:00:00.000Z",
  },
  {
    id: "seed-drum-samples",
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
    updatedAt: "2026-05-16T00:00:00.000Z",
  },
  {
    id: "seed-ai-cover-course",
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
    updatedAt: "2026-05-15T00:00:00.000Z",
  },
  {
    id: "seed-studio-one-template",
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
    updatedAt: "2026-05-14T00:00:00.000Z",
  },
];

async function ensureStorage() {
  await fs.mkdir(dataDir, { recursive: true });
  await fs.mkdir(uploadDir, { recursive: true });
  try {
    await fs.access(dataFile);
  } catch {
    await writeResources(seedResources);
  }
  try {
    await fs.access(agentFile);
  } catch {
    await writeAgents([]);
  }
  try {
    await fs.access(vipFile);
  } catch {
    await writeJsonFile(vipFile, []);
  }
  try {
    await fs.access(tuningFile);
  } catch {
    await writeJsonFile(tuningFile, []);
  }
}

async function readResources() {
  await ensureStorage();
  return JSON.parse((await fs.readFile(dataFile, "utf8")).replace(/^\uFEFF/, ""));
}

async function writeResources(resources) {
  await fs.mkdir(dataDir, { recursive: true });
  await fs.writeFile(dataFile, `${JSON.stringify(resources, null, 2)}\n`, "utf8");
}

async function readAgents() {
  await ensureStorage();
  return JSON.parse((await fs.readFile(agentFile, "utf8")).replace(/^\uFEFF/, ""));
}

async function writeAgents(applications) {
  await writeJsonFile(agentFile, applications);
}

async function readJsonFile(file) {
  await ensureStorage();
  return JSON.parse((await fs.readFile(file, "utf8")).replace(/^\uFEFF/, ""));
}

async function writeJsonFile(file, payload) {
  await fs.mkdir(dataDir, { recursive: true });
  await fs.writeFile(file, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

function parseCookies(req) {
  return Object.fromEntries(
    String(req.headers.cookie || "")
      .split(";")
      .map((item) => item.trim())
      .filter(Boolean)
      .map((item) => {
        const index = item.indexOf("=");
        return [decodeURIComponent(item.slice(0, index)), decodeURIComponent(item.slice(index + 1))];
      }),
  );
}

function isAuthed(req) {
  const token = parseCookies(req).xj_admin_session;
  return Boolean(token && sessions.has(token));
}

function requireAuth(req, res) {
  if (isAuthed(req)) return true;
  sendJson(res, 401, { error: "unauthorized" });
  return false;
}

function redirect(res, location) {
  res.writeHead(302, { location });
  res.end();
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 60 * 1024 * 1024) {
        reject(new Error("payload_too_large"));
        req.destroy();
      }
    });
    req.on("end", () => resolve(body));
    req.on("error", reject);
  });
}

function safeUploadName(name) {
  const ext = path.extname(name || "").toLowerCase();
  const base = path.basename(name || "upload", ext).replace(/[^\w.-]+/g, "-").slice(0, 60) || "upload";
  return `${Date.now()}-${crypto.randomBytes(4).toString("hex")}-${base}${ext}`;
}

async function handleApi(req, res, url) {
  if (url.pathname === "/api/public/resources" && req.method === "GET") {
    const resources = await readResources();
    sendJson(res, 200, resources.filter((item) => item.status === "published"));
    return true;
  }

  if (url.pathname === "/api/public/agent-applications" && req.method === "POST") {
    const payload = JSON.parse(await readBody(req));
    const name = String(payload.name || "").trim();
    const contact = String(payload.contact || "").trim();
    if (!name || !contact) {
      sendJson(res, 400, { error: "name_and_contact_required" });
      return true;
    }
    const now = new Date().toISOString();
    const applications = await readAgents();
    const application = {
      id: crypto.randomUUID(),
      name,
      contact,
      channel: String(payload.channel || "").trim(),
      audience: String(payload.audience || "").trim(),
      plan: String(payload.plan || "").trim(),
      note: String(payload.note || "").trim(),
      status: "new",
      createdAt: now,
      updatedAt: now,
    };
    applications.unshift(application);
    await writeAgents(applications);
    sendJson(res, 201, { ok: true, application });
    return true;
  }

  if (url.pathname === "/api/public/vip-orders" && req.method === "POST") {
    const payload = JSON.parse(await readBody(req));
    const name = String(payload.name || "").trim();
    const contact = String(payload.contact || "").trim();
    const plan = String(payload.plan || "").trim();
    if (!name || !contact || !plan) {
      sendJson(res, 400, { error: "missing_required_fields" });
      return true;
    }
    const now = new Date().toISOString();
    const orders = await readJsonFile(vipFile);
    const order = {
      id: crypto.randomUUID(),
      name,
      contact,
      plan,
      note: String(payload.note || "").trim(),
      status: "new",
      createdAt: now,
      updatedAt: now,
    };
    orders.unshift(order);
    await writeJsonFile(vipFile, orders);
    sendJson(res, 201, { ok: true, order });
    return true;
  }

  if (url.pathname === "/api/public/tuning-appointments" && req.method === "POST") {
    const payload = JSON.parse(await readBody(req));
    const name = String(payload.name || "").trim();
    const contact = String(payload.contact || "").trim();
    if (!name || !contact) {
      sendJson(res, 400, { error: "name_and_contact_required" });
      return true;
    }
    const now = new Date().toISOString();
    const appointments = await readJsonFile(tuningFile);
    const appointment = {
      id: crypto.randomUUID(),
      name,
      contact,
      device: String(payload.device || "").trim(),
      usage: String(payload.usage || "").trim(),
      problem: String(payload.problem || "").trim(),
      goal: String(payload.goal || "").trim(),
      status: "new",
      createdAt: now,
      updatedAt: now,
    };
    appointments.unshift(appointment);
    await writeJsonFile(tuningFile, appointments);
    sendJson(res, 201, { ok: true, appointment });
    return true;
  }

  if (url.pathname === "/api/auth/login" && req.method === "POST") {
    if (!adminPassword) {
      sendJson(res, 503, { error: "admin_password_not_configured" });
      return true;
    }
    const payload = JSON.parse(await readBody(req));
    if (payload.password !== adminPassword) {
      sendJson(res, 401, { error: "password_incorrect" });
      return true;
    }
    const token = crypto.randomBytes(32).toString("hex");
    sessions.add(token);
    res.writeHead(200, {
      "content-type": "application/json; charset=utf-8",
      "set-cookie": `xj_admin_session=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=86400`,
    });
    res.end(JSON.stringify({ ok: true }));
    return true;
  }

  if (url.pathname === "/api/auth/logout" && req.method === "POST") {
    const token = parseCookies(req).xj_admin_session;
    if (token) sessions.delete(token);
    res.writeHead(200, {
      "content-type": "application/json; charset=utf-8",
      "set-cookie": "xj_admin_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0",
    });
    res.end(JSON.stringify({ ok: true }));
    return true;
  }

  if (url.pathname === "/api/auth/me" && req.method === "GET") {
    sendJson(res, isAuthed(req) ? 200 : 401, { ok: isAuthed(req) });
    return true;
  }

  if (url.pathname === "/api/resources" && req.method === "GET") {
    if (!requireAuth(req, res)) return true;
    sendJson(res, 200, await readResources());
    return true;
  }

  if (url.pathname === "/api/agents" && req.method === "GET") {
    if (!requireAuth(req, res)) return true;
    sendJson(res, 200, await readAgents());
    return true;
  }

  if (url.pathname === "/api/vip-orders" && req.method === "GET") {
    if (!requireAuth(req, res)) return true;
    sendJson(res, 200, await readJsonFile(vipFile));
    return true;
  }

  if (url.pathname === "/api/tuning-appointments" && req.method === "GET") {
    if (!requireAuth(req, res)) return true;
    sendJson(res, 200, await readJsonFile(tuningFile));
    return true;
  }

  const agentMatch = url.pathname.match(/^\/api\/agents\/([^/]+)$/);
  if (agentMatch && req.method === "PUT") {
    if (!requireAuth(req, res)) return true;
    const id = decodeURIComponent(agentMatch[1]);
    const payload = JSON.parse(await readBody(req));
    const applications = await readAgents();
    const index = applications.findIndex((item) => item.id === id);
    if (index === -1) {
      sendJson(res, 404, { error: "not_found" });
      return true;
    }
    applications[index] = {
      ...applications[index],
      status: payload.status || applications[index].status,
      note: typeof payload.note === "string" ? payload.note : applications[index].note,
      updatedAt: new Date().toISOString(),
    };
    await writeAgents(applications);
    sendJson(res, 200, applications[index]);
    return true;
  }

  if (agentMatch && req.method === "DELETE") {
    if (!requireAuth(req, res)) return true;
    const id = decodeURIComponent(agentMatch[1]);
    const applications = await readAgents();
    await writeAgents(applications.filter((item) => item.id !== id));
    sendJson(res, 200, { ok: true });
    return true;
  }

  if (url.pathname === "/api/resources" && req.method === "POST") {
    if (!requireAuth(req, res)) return true;
    const payload = JSON.parse(await readBody(req));
    const now = new Date().toISOString();
    const resources = await readResources();
    const resource = {
      id: crypto.randomUUID(),
      title: payload.title,
      category: payload.category,
      access: payload.access || "VIP免费",
      price: payload.price || "",
      description: payload.description || "",
      tags: Array.isArray(payload.tags) ? payload.tags : [],
      downloadUrl: payload.downloadUrl || "",
      coverUrl: payload.coverUrl || "",
      downloads: Number(payload.downloads || 0),
      status: payload.status || "published",
      createdAt: now,
      updatedAt: now,
    };
    resources.unshift(resource);
    await writeResources(resources);
    sendJson(res, 201, resource);
    return true;
  }

  const resourceMatch = url.pathname.match(/^\/api\/resources\/([^/]+)$/);
  if (resourceMatch && req.method === "PUT") {
    if (!requireAuth(req, res)) return true;
    const id = decodeURIComponent(resourceMatch[1]);
    const payload = JSON.parse(await readBody(req));
    const resources = await readResources();
    const index = resources.findIndex((item) => item.id === id);
    if (index === -1) {
      sendJson(res, 404, { error: "not_found" });
      return true;
    }
    resources[index] = {
      ...resources[index],
      ...payload,
      id,
      downloads: Number(payload.downloads || resources[index].downloads || 0),
      updatedAt: new Date().toISOString(),
    };
    await writeResources(resources);
    sendJson(res, 200, resources[index]);
    return true;
  }

  if (resourceMatch && req.method === "DELETE") {
    if (!requireAuth(req, res)) return true;
    const id = decodeURIComponent(resourceMatch[1]);
    const resources = await readResources();
    const next = resources.filter((item) => item.id !== id);
    await writeResources(next);
    sendJson(res, 200, { ok: true });
    return true;
  }

  if (url.pathname === "/api/upload" && req.method === "POST") {
    if (!requireAuth(req, res)) return true;
    const payload = JSON.parse(await readBody(req));
    if (!payload.contentBase64 || !payload.name) {
      sendJson(res, 400, { error: "missing_file" });
      return true;
    }
    const filename = safeUploadName(payload.name);
    const target = path.join(uploadDir, filename);
    await fs.writeFile(target, Buffer.from(payload.contentBase64, "base64"));
    sendJson(res, 201, { url: `/uploads/${filename}`, filename });
    return true;
  }

  return false;
}

async function serveStatic(req, res, url) {
  const requested = url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname);
  if ((requested === "/admin.html" || requested === "/admin.js") && !isAuthed(req)) {
    redirect(res, "/login.html");
    return;
  }
  if (requested === "/login.html" && isAuthed(req)) {
    redirect(res, "/admin.html");
    return;
  }
  const staticRoot = requested.startsWith("/uploads/") ? backendRoot : frontendRoot;
  const target = path.normalize(path.join(staticRoot, requested));
  if (!target.startsWith(staticRoot)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }
  try {
    const stat = await fs.stat(target);
    const file = stat.isDirectory() ? path.join(target, "index.html") : target;
    const ext = path.extname(file).toLowerCase();
    const fileStat = await fs.stat(file);
    const contentType = mimeTypes[ext] || "application/octet-stream";
    const range = req.headers.range;
    if (range && streamableTypes.has(ext)) {
      const match = range.match(/bytes=(\d*)-(\d*)/);
      const start = match && match[1] ? Number(match[1]) : 0;
      const end = match && match[2] ? Number(match[2]) : fileStat.size - 1;
      if (Number.isNaN(start) || Number.isNaN(end) || start > end || end >= fileStat.size) {
        res.writeHead(416, { "content-range": `bytes */${fileStat.size}` });
        res.end();
        return;
      }
      const handle = await fs.open(file, "r");
      try {
        const buffer = Buffer.alloc(end - start + 1);
        await handle.read(buffer, 0, buffer.length, start);
        res.writeHead(206, {
          "content-type": contentType,
          "content-length": buffer.length,
          "content-range": `bytes ${start}-${end}/${fileStat.size}`,
          "accept-ranges": "bytes",
        });
        res.end(buffer);
      } finally {
        await handle.close();
      }
      return;
    }
    res.writeHead(200, {
      "content-type": contentType,
      "content-length": fileStat.size,
      "accept-ranges": streamableTypes.has(ext) ? "bytes" : "none",
    });
    res.end(await fs.readFile(file));
  } catch {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    res.end("Not found");
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  try {
    if (await handleApi(req, res, url)) return;
    await serveStatic(req, res, url);
  } catch (error) {
    sendJson(res, 500, { error: error.message });
  }
});

ensureStorage().then(() => {
  server.listen(port, "0.0.0.0", () => {
    console.log(`Xiaojing resource site running on port ${port}`);
  });
});
