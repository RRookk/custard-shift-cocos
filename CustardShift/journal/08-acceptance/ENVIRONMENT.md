# 可复现环境

## 运行所需

本地解压到可写的普通目录，保留原有相对路径。请先在原样副本执行完整性核验，再复制到工作目录编辑。文件名使用 ASCII，文本为 UTF-8。打开入口时允许本地 JavaScript、Canvas、Pointer Events、Path2D 和 Web Audio。建议近期桌面 Chrome，100% 缩放。游戏不依赖 Node、Python、npm、在线账号、外部服务、包管理器或字体下载。

若只收到起始题包，打开 `start/index.html` 查看起始素材。若收到评审包，还可以打开 `play/index.html` 或独立的 `Trial.html`。不要在压缩软件的内部预览中启动。若浏览器策略限制 file 协议的本地脚本，可从该包根目录使用已安装的 Python 临时启动仅本机静态服务。操作结束按 Ctrl+C 停止。

```text
python -I -B -m http.server 8765 --bind 127.0.0.1
```

浏览器访问 `http://127.0.0.1:8765/start/index.html`。完整包另有同主机的 `/play/index.html`。本地服务仅是备选方案，勿将题库或评分材料公开部署。不要为文件访问关闭浏览器安全策略。

## 实现环境

- 网页引擎为 **Cocos2d-JS v3.12**，上游标签 Cocos2d-html5-v3.12，使用 Canvas 渲染模式，组合文件及许可已附在 `engine/`。这一题面向 Cocos 网页运行时，未提供 Cocos Creator 项目、编辑器配置、原生插件、Android 或 iOS 构建。若采购范围限定 Creator，请先核对适配性。
- 运行时使用 `cc.game.run`、`cc.Scene`、`cc.Layer`、`cc.Texture2D`、`cc.Sprite`、调度更新与 Cocos 事件管理。浏览器 Canvas 的逻辑尺寸为 960 × 540，画布像素为 1200 × 675。自绘内容作为纹理交给引擎。界面文本、按钮和对话框使用 HTML。
- 音频由首次操作后的浏览器音频环境合成。若宿主禁用音频，仍应能游玩。持久化使用浏览器本地存储。文件协议在不同浏览器、路径或隐私策略下可能具有不同作用域，不能依赖跨来源同步。拒绝读写时退回本次会话的内存。
- 窄屏推荐竖向 390 × 844 或横向 844 × 390。桌面推荐 1440 × 940。书写方向、字宽与一小部分像素抗锯齿受宿主字体和屏幕缩放影响。自动行为检查对物理解算与状态做比对，不比较屏幕像素。

## 可执行检查

开发核验机为 Windows 11 x64，Node.js v24.15.0、Python 3.12.10。评审程序采用 Node.js 内置模块和 Python 标准库。复验优先使用相同版本。Python 代码使用 3.10 以上语法，请使用正常断言模式，禁用优化与字节码缓存。命令均从解压后的项目根目录执行。

```text
python -I -B tools/verify.py
node --max-old-space-size=96 start/probes.cjs start/entry.js
```

未实现的起始接口应令行为测试失败。答题时把最后一个参数换成自己实现的适配器相对路径。请勿对未审查的外部 JavaScript 直接运行判题器。候选工程需在隔离、离线、无个人资料的环境中执行。验收时不要改动题板和测试器。

评审包另含基于 Python Playwright 的可选浏览器实测脚本。该脚本需要已安装 Chrome 和 Python Playwright。本次准备环境的 Playwright 为 1.66.1，具体实测版本以评审包 `evidence/browser.json` 为准。此依赖只用于自动浏览器复查，不随包分发。没有图形测试环境时，仍可完成全部逻辑核对并按手册独立试玩。
