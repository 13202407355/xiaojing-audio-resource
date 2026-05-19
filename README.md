# 小景资源维护说明

这是一个音频资源站项目，包含前台展示和后台管理。

## 目录

- `frontend/`：客户页面、后台页面、样式和前端脚本
- `backend/`：接口服务、资源数据和上传目录

## 启动

```bash
npm start
```

本地打开：

- 前台：`http://127.0.0.1:5178/index.html`
- 后台：`http://127.0.0.1:5178/login.html`

## 后台密码

后台密码不要写在代码或 README 里。

部署到 Render 时，在 Environment Variables 里添加：

```text
ADMIN_PASSWORD=你自己的强密码
```

如果没有设置 `ADMIN_PASSWORD`，后台登录会被禁用。

## 资料维护

- 资源数据保存到 `backend/data/resources.json`
- 代理申请保存到 `backend/data/agent-applications.json`
- 后台上传文件保存到 `backend/uploads/`
- 大文件建议先上传网盘，再把外部下载链接填进后台

## 免费平台提醒

Render 免费服务可以运行后台，但文件和 JSON 数据不适合作为长期持久存储。免费阶段建议资源文件使用网盘链接。
