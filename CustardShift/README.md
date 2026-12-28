# 布丁上工记　｜　完整评审包

**B2 · Cocos · 平台跳跃 · 专家**　　Custard Shift

甜点工坊正在交班。你是一只刚刚脱模的小布丁，要穿过三班流水线，带齐烘焙章赶到装盒机。柔软的蛋白霜可以借力，糖脆可以先站再击碎。越到后面，越要分清应该把跳键按到底，还是轻轻点一下。

本次同类可供量为 **1 道完整开发题**。12 个关卡、源码、起始样例、证明程序、试玩页和开发阶段属于同一作品。无批量或独占承诺。引擎为 **Cocos2d-JS v3.12 网页版**。不含 Cocos Creator 编辑器工程、原生构建和移动设备安装包。

## 先试玩

解压后双击 [Trial.html](Trial.html) 即可离线运行。也可以打开 [源码入口](play/index.html)。两个入口共用游戏逻辑与素材，独立页额外内嵌引擎、许可和使用边界。文件路径变化可能形成独立存档域。

- 按左右或 A、D 移动。空格跳起，短按低跳，长按高跳。空中按 X 急坠。触屏时可同时按住方向和动作按钮。
- 先收烘焙章，再踩到装盒机下的蛋糕。每班有 3 颗可选水果糖。小旗只记录第一次踩到时的世界状态。出局后失去旗后收集，计时和失误保留。遗漏了无法返回的订单可按 R 从头重试。
- P 暂停，M 静音，L 班表，I 说明。12 班均开放。进入逐帧练习后按住动作，按句点前进 1 帧，按 K 前进 5 帧，查看高度、速度、宽限与预输入。练习不计入正式成绩。
- 首次体验建议先玩第一班，再试第三班和第五班，最后挑战第十一班的折返订单或第十二班的双层糖脆。完整按键路径仅供评审复查。

## 发题与验收

单独发放 **Custard-Start.zip**。该包内有原始题面、固定题板、Cocos 运行时、程序纹理、可交互备料台、适配器空桩、公开测试与验收说明。**请保留完整评审包、参考试玩页与测试证据，避免提前泄露解法。**

| 要核对的内容 | 入口 |
|---|---|
| 原始需求 J01–J12 与设计意图 | [需求](brief/demand.md) · [草案](brief/concept.md) |
| 开发者起始工程和素材 | [发题指南](start/README.md) · [备料台](start/index.html) · [素材脚本](pantry/confection.js) |
| 手感数值、判碰规则及评审接口 | [运动约定](brief/controls.md) · [题板](pantry/courses.js) |
| 参考成品的内核、表现与输入 | [运动](play/motor.js) · [存档](play/entry.js) · [场景](play/view.js) · [控制](play/shift.js) |
| 环境、引擎与授权 | [复现条件](ENVIRONMENT.md) · [授权说明](TERMS.md) · [第三方来源](engine/source.json) |
| 验收步骤与达标条件 | [百分制 rubric](brief/rubric.md) · [Agent 试玩](brief/agent.md) · [空白评审表](brief/review.blank.json) |
| 专家难度及普通按键见证 | [证明与边界](assess/proof.md) · [逐段按键练习卡](assess/turns.md) |
| 改版、AI 轨迹和测试反馈 | [真实阶段](journal/README.md) · [测试证据](evidence/README.md) |

## 先验证，再编辑

在刚解压的根目录运行以下命令。游戏本身只需浏览器。Node 测试不依赖 npm，Python 检查使用标准库。

```text
python -I -B tools/verify.py
node start/probes.cjs play/entry.js
node assess/grade.cjs
node assess/routes.cjs
node assess/recovery.cjs
node assess/cards.cjs
node assess/windows.cjs
python -I -B assess/verify-motion.py
python -I -B tools/export.py
```

前十五项公开自动测试合计 54 分。全关、复活、零糖和扰动对照使自动上限达到 68 分。剩下 32 分需要独立试玩与工程审查。**自动分不是验收总分。** 未提交真实评审表时，脚本只报告自动项和待评清单。按 [评分说明](brief/rubric.md) 提交八项记录后才计算百分制与必过项。

### 可选的浏览器回归

在已安装 Chrome 与 Python Playwright 的隔离环境里，执行下列命令。输出目录须尚不存在并位于包外。脚本仅启动一个临时无头 Chrome、一个上下文、一个标签，使用本地文件地址并阻止外部资源。前台窗口、个人账号或已有会话不在流程内。Windows 启动前会检查可用内存。资源紧张时可添加 `--quick` 仅跑两条练习路径，完整复核请省略该参数。

```text
python -I -B assess/browser.py --out ../custard-ui-check
```

此脚本针对参考入口控件编写。评估不同布局的候选作品请按 Agent 手册操作。真实时间下的按键可能受系统繁忙影响，脚本容许首关重试一次，报告会保留两次尝试。逻辑验收按固定步长重放，不依赖机器帧率。

### 重新生成

`tools/export.py` 默认只核对已有单页。编辑工作副本后加 `--write` 可导出新页面。生成新内容后，已有实测报告和摘要不能直接沿用。下面的命令面向尚未改动的完整解压件，用来复现两份 ZIP 和试玩页。

```text
python -I -B tools/release.py --out ../custard-rebuilt
```

按相对路径排序写入，ZIP 使用末次阶段记录的本地时刻，精度为两秒。每个包根目录内有单独的 SHA256SUMS.txt，行格式为小写 SHA-256、两个空格、相对路径，清单自身不入列。使用相同 Python 与 zlib 可比对成品字节。不同压缩器版本可按解包内容和清单比对。

## 使用边界

本题使用生成式 AI 辅助设计、编程、程序绘图、测试和文档。成交并按约付款后，在有权许可范围内非独占允许约定的训练、评测、标注与商业改写加工。保留上游限制，不含利用生成输出开发与 OpenAI 竞争模型的用途。Cocos 保留其原有 MIT 许可。使用前请读 [完整说明](TERMS.md)。
