# SunnyConf Web

[简体中文](#简体中文) · [English](#english)

## 简体中文

SunnyConf Web 是 comma 设备（如 C4）的局域网设置客户端。设备需已运行 [SunnyConf 服务](https://github.com/Falseclock/sunnyconf)。网页沿用 [SunnyConf Android 版](https://github.com/Falseclock/sunnyconf-app) 的深色首页、状态卡和分类导航。设置项从设备读取，可按名称或参数键搜索。开关、选项和有明确范围的数值可在设置行内编辑，写入仍受设备的只读和停车条件限制。右上角可切换中英文。

### 快速开始

1. 让电脑或手机与 C4 连到同一局域网。
2. 在 C4 的 **Settings → Device → SunnyConf pairing code** 设置配对码。
3. 选用下面一种方式打开网页，输入 C4 的内网 IP 和配对码。默认端口为 `8765`。

| 运行方式 | 操作 |
| --- | --- |
| **单文件离线版** | 下载仓库中的 [SunnyConf-Offline.html](SunnyConf-Offline.html) 后在浏览器中打开，选择「我的设备 → 手动连接」。页面资源已内嵌，运行时无需外网或 Python。浏览器提示时，允许访问本地网络。 |
| **本地启动版** | 使用 Python 3.9 或更新版本运行 `python3 server.py`，也可在 macOS 双击 [Start-SunnyConf.command](Start-SunnyConf.command)。浏览器打开 [http://127.0.0.1:8676](http://127.0.0.1:8676)，使用期间保持终端窗口开启。系统有 `dns-sd` 时可通过「查找设备」使用 Bonjour 自动发现。 |

本地启动版只监听运行脚本的电脑。单文件版需要手动输入设备地址。若浏览器拦截单文件连接，可在电脑上使用本地启动版。配对令牌随网页会话结束而清除。

### Cloudflare Pages

将 [SunnyConf-Offline.html](SunnyConf-Offline.html) 复制到空目录并改名为 `index.html`，再用 [Cloudflare Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/) 上传该目录。浏览器仍需能访问 C4 的内网地址，并允许所需的本地网络访问。从 HTTPS 页面访问设备 HTTP 接口的行为取决于浏览器。Cloudflare Pages 只托管网页文件。

### 本地开发

- `dist/` 存放前端源码。
- `server.py` 提供本地页面、SunnyConf 接口转发和 Bonjour 发现。
- 修改前端后运行 `python3 build-offline.py`，重新生成单文件版。构建脚本和本地服务均使用 Python 标准库。

## English

SunnyConf Web is a local-network settings client for comma devices such as the C4 running the [SunnyConf daemon](https://github.com/Falseclock/sunnyconf). Its dark dashboard, device card, and category navigation follow the [SunnyConf Android app](https://github.com/Falseclock/sunnyconf-app). Settings are loaded from the device and searchable by name or key. Edit switches, choices, and bounded numeric values inline. The client respects the device’s read-only and parked-only restrictions. Use the toolbar button to switch between English and Simplified Chinese.

### Quick start

1. Connect your computer or phone to the same local network as the C4.
2. Set a code on the C4 under **Settings → Device → SunnyConf pairing code**.
3. Open the web interface using either option below and enter your C4’s local IP address and pairing code. The default device port is `8765`.

| Edition | How to run |
| --- | --- |
| **Standalone offline HTML** | Download [SunnyConf-Offline.html](SunnyConf-Offline.html), open it in your browser, and choose **My Devices → Manual connection**. Page assets are embedded, so the file needs no Internet access or Python. Allow local network access if prompted. |
| **Local launcher** | Run `python3 server.py` with Python 3.9 or newer, or double-click [Start-SunnyConf.command](Start-SunnyConf.command) on macOS. Open [http://127.0.0.1:8676](http://127.0.0.1:8676) and keep the terminal window open. **Find devices** uses Bonjour on systems with `dns-sd`. |

The local launcher listens only on the computer running it. The standalone edition takes the device address manually. If your browser blocks the standalone connection, use the local launcher on a computer. The pairing token is discarded when the page session ends.

### Cloudflare Pages

Copy [SunnyConf-Offline.html](SunnyConf-Offline.html) into an empty directory as `index.html`, then upload that directory with [Cloudflare Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/). The browser still needs a route to the C4’s local address and any required local-network permission. Access from an HTTPS page to the device’s HTTP API depends on browser support. Cloudflare Pages serves the page files.

### Local development

- `dist/` contains the frontend source.
- `server.py` serves the local UI, relays SunnyConf API requests, and provides Bonjour discovery.
- Run `python3 build-offline.py` after frontend changes to regenerate the standalone HTML. The build script and local server use the Python standard library.

## 第三方文案 / Third-party text

部分简体中文设置文案来自 [sunnypilot](https://github.com/sunnypilot/sunnypilot)。Some Simplified Chinese setting labels come from sunnypilot. See [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
