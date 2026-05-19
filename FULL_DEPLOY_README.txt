小景资源完整后台部署说明

后台地址：
https://你的域名/login.html
或
https://你的域名/admin.html

安全要求：
不要把后台密码写进 GitHub。
部署到 Render 时，必须在 Environment Variables 里添加：
ADMIN_PASSWORD=你自己的强密码

如果没有设置 ADMIN_PASSWORD，后台登录会被禁用。

Render 配置：
Build Command: npm install
Start Command: npm start

重要说明：
1. 只上传静态文件，只能展示网站，后台上传和保存资料不能用。
2. 要使用后台管理，服务器必须支持 Node.js。
3. 免费平台文件保存不稳定，大文件建议放网盘，后台只填下载链接。
4. 后台新增资料会保存到 backend/data/resources.json。
5. 后台上传文件会保存到 backend/uploads/。
