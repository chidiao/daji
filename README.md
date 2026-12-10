# 项目命令

使用 pn 安装依赖：

```bash
pn install
```

本地启动：

```bash
pn start
```

## EAS 云构建

安装 EAS CLI 并登录、配置项目：

```bash
pn add --global eas-cli
eas login
eas build:configure
```

构建不同版本：

```bash
eas build --platform android --profile development
eas build --platform android --profile preview
eas build --platform android --profile production
```

将 `--platform android` 替换为 `ios`，或使用 `all` 同时构建两个平台。Development 用于开发客户端；Preview 生成内部测试包；Production 用于正式发布。

## 配置文件

- `eas.json`：EAS 云构建配置和构建环境。
- `app.json`：应用名称、图标、启动画面、平台标识和 Expo 项目 ID。
- `app.config.js`：根据 `APP_VARIANT` 设置 Development 应用名和独立标识。
- `package.json`：依赖和常用命令。
- `pnpm-lock.yaml`：依赖版本锁文件。
- `src/config/icons.ts`：图标名称配置。
- `src/data/markets.ts`：村庄赶集日期配置。
- `src/app/`：应用页面和导航路由。
