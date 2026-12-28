# 布丁上工记 · Custard Shift

一题专家级 Cocos 平台跳跃游戏开发与评审工程。引擎为 **Cocos2d-JS v3.12 HTML5 Canvas**。浏览器端离线运行，无需 Cocos Creator、npm 或服务器。Windows 桌面 Chrome 为复验环境，触控仅作浏览器模拟。

![晨烤小径，真实游戏画面](CustardShift/evidence/morning.png)

## 先试玩

从仓库下载 ZIP 并完整解压。在 Chrome 中直接打开 [Custard-Play.html](Custard-Play.html)，也可运行 [源码入口](CustardShift/play/index.html)。试玩单页与包内 Trial.html 相同。请从解压目录打开，GitHub 文件预览只显示源代码。

按方向键或 A / D 移动，空格控制跳高，空中按 X 急坠。先取齐烘焙章，再落上装盒机。水果糖是可选收集。P 暂停，R 重试，L 查班表，I 看帮助。进入逐帧练习后，句点走一帧，K 走五帧。练习不计入成绩。

## 发题与评审分开

| 用途 | 文件 | 内容 |
|---|---|---|
| 发给作答者 | [Custard-Start.zip](Custard-Start.zip) | 独立起点，根目录 CustardStarter，25 文件。解压后可开 start/index.html |
| 评审方持有 | [Custard-Full.zip](Custard-Full.zip) | 完整包，根目录 CustardShift，139 文件，含成品、评审、记录与许可 |
| 逐项查阅 | [CustardShift](CustardShift/) | 与上行解压所得逐字节相同，无须再复制到一起 |
| 独立体验 | [Custard-Play.html](Custard-Play.html) | 单页内含完整实现，仅供评审和体验 |

**盲测时只分发 Custard-Start.zip。** 本仓库还包含参考答案与完整回放。若评测要求保密，请另行隔离评测环境及本仓库链接。

[原始委托](CustardShift/brief/demand.md) · [接口和帧序](CustardShift/brief/controls.md) · [环境与测试](CustardShift/ENVIRONMENT.md) · [试玩方案](CustardShift/brief/agent.md) · [评分量表](CustardShift/brief/rubric.md) · [按键卡](CustardShift/assess/turns.md) · [开发记录](CustardShift/journal/) · [证据](CustardShift/evidence/README.md)

## 复验

在已解压的 CustardShift 目录运行，使用 Python 3.12 和 Node.js 24。以下程序只依赖标准库和本题文件。候选实现应另在隔离副本中检查。可选的浏览器回放另需 Chrome 及 Playwright。

~~~text
python -I -B -X utf8 tools/verify.py
node start/probes.cjs play/entry.js
node assess/grade.cjs
node assess/routes.cjs
node assess/recovery.cjs
node assess/cards.cjs
node assess/windows.cjs
python -I -B -X utf8 assess/verify-motion.py
~~~

程序部分 68 分，另有 32 分需独立评审。评分表列出了总分和必过项条件。未观察的项目留空。

## 下载校验

| 文件 | SHA-256 |
|---|---|
| Custard-Full.zip | `287e2bcab64c6f6176a943b1585f7439d9ad4d059005cf893a201096177e4ad4` |
| Custard-Start.zip | `b50916b6dd9602e519f46d5451ae0c7fab3394079299ae8a076fc47c048d9112` |
| Custard-Play.html | `c718754f02280a00817b71393e74966088ab3cdd93a968dab2deee06ee1a8c25` |

## 使用说明

本题有生成式 AI 辅助。新编图形路径、游戏规则、关卡、程序和文档的可用范围见[来源与授权](CustardShift/TERMS.md)。引擎原有 MIT 文件在 [engine](CustardShift/engine/) 中。公开地址供验收取回文件，原创部分的商业授权遵照约定。
