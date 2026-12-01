# MusicFree 多平台聚合音乐插件

面向 **Android 版 / 桌面版 MusicFree** 开发的开源多平台音乐插件，整合 **QQ 音乐、酷狗音乐、网易云音乐** 公开官方接口，支持跨平台聚合搜索、自动音源切换、多音质选择、歌词获取、排行榜与歌单导入。无需部署任何后端服务器，可直接导入使用。

## 交付文件说明

| 文件 | 说明 | 体积 |
| --- | --- | --- |
| `dist/plugin.js` | **多平台聚合插件**（推荐，内置三平台搜索、跨平台免费音源自动切换与歌词回退） | 57.1 KB |
| `dist/qq.js` | QQ 音乐独立插件 | 20.0 KB |
| `dist/kugou.js` | 酷狗音乐独立插件 | 22.4 KB |
| `dist/netease.js` | 网易云音乐独立插件 | 21.1 KB |
| `plugins.json` | 插件集合订阅配置文件 | - |

## 核心特性

1. **三平台支持**：独立封装 `qq`、`kugou`、`netease` 三个 Provider，互不耦合，易于扩展新平台。
2. **跨平台聚合搜索**：并发请求三平台搜索接口并交错聚合结果，任一平台超时或异常不影响其余平台返回。
3. **合法免费音源优先 & 自动切换**：
   - 严格过滤试听/片段音频（如网易云 `freeTrialInfo != null`、酷狗 `/preview/` 片段、时长过短的铃声），绝不以试听片段充当完整播放。
   - 当某首歌曲在原平台为会员专享或接口不可用时，自动在其他平台匹配同歌曲名、歌手与时长的合法免费版本。
4. **授权会员播放（可选）**：支持在插件设置中填入个人网易云 `netease_cookie`（含 `MUSIC_U`）或 QQ 音乐 `qq_cookie`（含 `uin` 与 `qqmusic_key`），仅直接发送至对应官方域名，不经过任何第三方中转。
5. **Android 运行环境兼容**：
   - 仅依赖 MusicFree 内置模块（`axios`、`qs`、`crypto-js`），无 Node.js 专有 API（无 `Buffer`、`TextDecoder`、`fs`、`process`）。
   - 显式设置 `8000ms` 请求超时（规避 Android 默认 2 秒超时）与桌面端 `User-Agent`（规避 `okhttp` 被拦截）。
   - 内置内存 TTL 缓存与有界重试机制。

## 安装方法（Android 版 MusicFree）

### 方式一：本地导入 `.js` 文件（推荐）

1. 将 `dist/plugin.js`（或单独需要的 `dist/qq.js`、`dist/kugou.js`、`dist/netease.js`）传输到手机存储目录。
2. 打开 Android 版 **MusicFree** → 左上角菜单 → **插件管理** → 右上角 **+** → **从本地文件安装**。
3. 选择 `plugin.js` 完成安装。

### 方式二：通过 `plugins.json` 网络订阅

将本仓库托管到 GitHub / Gitee 后，在 **插件管理 → 从网络安装插件** 中填入 `plugins.json` 的 Raw 直链即可一键订阅全部 4 个插件。

## 可选配置（用户变量）

在插件列表中点击插件右侧设置按钮，可按需填写（仅在播放对应平台 VIP 歌曲时需要，不填亦可正常使用免费音源与跨平台切换）：

- `netease_cookie`：网易云音乐网页端 Cookie（包含 `MUSIC_U`）
- `qq_cookie`：QQ 音乐网页端 Cookie（包含 `uin` 与 `qqmusic_key`）

## 本地开发与构建

```bash
npm install
npm run build   # 使用 esbuild 打包生成 dist/*.js 与 plugins.json
npm test        # 运行 52 首曲目真实联网自动化测试
```

## 合规与限制说明

- 本插件直接调用三大平台公开 Web/移动端接口，不绕过 DRM、付费鉴权或平台访问控制，不依赖来历不明的公共解析中转服务。
- 对于全平台均严格限制为付费/VIP 且无任何公开免费版本的歌曲（如部分最新数字专辑/版权独播曲目），在未配置对应平台授权 Cookie 时会诚实返回无可用音源，不会返回 30 秒试听片段。
