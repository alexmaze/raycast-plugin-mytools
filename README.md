# 我的工具

给 [Tinycast](https://tinycast.dev) 用的个人插件。Tinycast 原生运行 Raycast 格式扩展，所以这个项目按 Raycast 扩展来写。

## 命令

| 命令 | 模式 | 说明 |
| --- | --- | --- |
| 我的工具 | view | 工具列表，回车进入对应命令 |
| 字符串转换 | view | 驼峰、下划线、URL、Base64、MD5、SHA1。搜索框是输入 |
| 时间转换 | view | 空输入为当前时间。10 位数字按 Unix 秒，其余纯数字按毫秒 |
| 验证码 | view | 内置 TOTP，读取 `~/.config/gauth.csv`，不调用 gauth |

验证码配置是明文的 `name:secret`，也支持 `otpauth://totp/...`。密钥留在本机配置文件里，不写入插件。可选偏好可以改配置路径；留空时先看环境变量 `GAUTH_CONFIG`。加密的 `gauth.csv` 不会解密。

## 开发

需要 Node.js 22.14（当前锁定 `@raycast/api@1.103.10`，因为 1.104 起要求 Node ≥ 22.22）。

```bash
npm install
npm run lint
npm run build
```

`npm run dev` 会在已安装的 Raycast 里热重载。Tinycast 不接这个开发服务，改完后重新构建，再安装一次 `dist`。

新增命令：在 `src/` 加一个入口文件，并在 `package.json` 的 `commands` 里登记。`name` 对应文件名，例如 `"name": "paste-plain"` 对应 `src/paste-plain.tsx`。

## 安装到 Tinycast

1. 设置 → Extensions，打开 Enable extensions。
2. Install → Add from folder，选这个项目里的 `dist` 目录（里面要有构建好的 `package.json` 和命令 js）。
3. 在启动器里搜「我的工具」。

从文件夹安装的扩展不会自动更新。改完代码后重新 `npm run build`，再安装一次 `dist`。
