<a href="https://hawse1337.github.io/aster-releases/zh.html"><img width="100%" src="docs/media/banner-zh.png" alt="Aster · 天线设计与多目标优化"></a>

<p align="center">
  <a href="https://hawse1337.github.io/aster-releases/zh.html"><strong>项目主页</strong></a>　·　
  <a href="https://hawse1337.github.io/aster-releases/zh.html#demo">交互演示</a>　·　
  <a href="guides/install.zh-CN.md">安装指南</a>　·　
  <a href="guides/workflow.zh-CN.md">研究流程</a>　·　
  <a href="README.md">English</a>
</p>

**Aster** 是面向天线设计的 Python 库、命令行工具和 AI 助手技能。你可以先检查参数空间的覆盖范围，比较增益和带宽之间的取舍，再把入选方案交给 Ansys Electronics Desktop（AEDT）验证。

比如，S11 验收门限从 −10 dB 收紧到 −12 dB。只要原始扫频覆盖目标频段、采样足够密，就能重新判定已有方案，无需逐个重算。如果改了几何，或者原数据没有覆盖新频段，才需要考虑补算。

**2.1.2 新增**　运行 `aster session resources` [查看内存余量和队列状态](guides/workflow.zh-CN.md#memory)。内存紧张时，用 `aster session protect --reason "可用内存不足"` 暂停新任务，默认 120 秒。正在求解的任务会继续运行。

**并行粗筛**　在多个专用 AEDT 会话中[筛选候选方案](guides/workflow.zh-CN.md#parallel)，资源恢复后可从已保存的队列续跑。粗筛默认串行，精搜始终串行。也可[离线比较自适应搜索策略](guides/workflow.zh-CN.md#adaptive)。

## 下载与安装

**[↓ Aster 2.1.2 · Windows x64](https://github.com/Hawse1337/aster-releases/releases/download/v2.1.2/aster-2.1.2-cp312-cp312-win_amd64.whl)**　 ·　[SHA-256](https://github.com/Hawse1337/aster-releases/releases/download/v2.1.2/SHA256SUMS.txt)　 ·　[发行说明](https://github.com/Hawse1337/aster-releases/releases/tag/v2.1.2)

请使用 **64 位 CPython 3.12**。下载后按[安装指南](guides/install.zh-CN.md)核对 SHA-256。GitHub 自动生成的 Source code 压缩包只包含公开介绍资料，安装请选择 **`.whl`** 文件。核对无误后在下载目录打开 PowerShell。

```powershell
py -3.12 -m venv .venv
$python = ".\.venv\Scripts\python.exe"
& $python -m pip install ".\aster-2.1.2-cp312-cp312-win_amd64.whl[optimizer,surrogate,guard-client]"
& $python -m aster dry-demo --samples 64
```

离线演示无需安装 Ansys。个人和企业均可按 [MIT 许可](LICENSE) 免费使用 Aster，包括商业用途。

## 一个例子，三种取舍

离线示例评估了 **64 个模拟方案**。其中 43 个满足约束，3 个位于帕累托前沿。若带宽至少需要 6.960 GHz，B 是达标方案中增益最高的一个。C 的增益更高，但带宽差了 3 MHz。

| 方案 | 峰值增益 | 带宽 | 适用偏好 |
|:--|--:|--:|:--|
| A | 6.753 dBi | 6.985 GHz | 优先带宽 |
| B | 6.831 dBi | 6.962 GHz | 达到示例门限后争取更高增益 |
| C | 7.141 dBi | 6.957 GHz | 优先增益 |

**[查看全部 64 个候选的交互图 →](https://hawse1337.github.io/aster-releases/zh.html#demo)**　表中为模拟预测值，比命令行多显示一位小数。顶部方向图为示意图，两者均不代表天线实测性能。

## 从参数设计到历史重评

| 阶段 | 关键判断 |
|:--|:--|
| **01　设计** | 定义参数、约束和目标。预检条件变量、联动边界与实际几何，确认关键特征确实有变化。 |
| **02　求解** | 先建立基线并分配预算。在一个或多个专用 AEDT 会话中粗筛，再用一个会话精搜。 |
| **03　归档** | 让运行编号与参数、Touchstone 文件、远场网格和原生报告对应。失败的运行也记录原因。 |
| **04　验收** | 按统一标准验收匹配、增益和旁瓣，明确区分预测、仿真与实物测量。 |
| **05　重评** | 用新判据复核存档。缺数据时先检查原有解能否补导，再决定是否重新仿真。 |

粗筛可以选分层采样或拉丁超立方采样。精搜可以选 NSGA-II、NSGA-III 等进化算法，也可选装 BoTorch 尝试约束贝叶斯优化。比较策略时应统一预算和验收标准。

## 选择你的使用方式

- **[Python 与命令行](guides/workflow.zh-CN.md)** · 用内置案例建立计划，离线预览首批 8 个候选。
- **[AI 助手技能](guides/install.zh-CN.md#skill)** · 从安装包导出技能，让助手检查特征覆盖和缺失的对照。
- **[接入已有 AEDT 窗口](guides/install.zh-CN.md#aedt)** · 选择本人拥有的空闲窗口。真实仿真需获得 AEDT 授权，配置 [ansys-aedt-mcp 1.8.9](https://github.com/Hawse1337/ansys-aedt-mcp/releases/tag/v1.8.9) 并使用已批准的 Builder。
- **[下载 Windows 审批软件](https://github.com/Hawse1337/ansys-aedt-mcp/releases/download/v1.8.9/AEDT.Builder.Approver.exe)** · 在 AEDT Builder Approver 中审查申请，按 Ctrl+4 查看任务排队原因。[更新步骤与校验](guides/install.zh-CN.md#approver) · [配置仿真调度](guides/install.zh-CN.md#scheduling)
- **[离线分析工具](guides/analysis.zh-CN.md)** · 复核多频方向图、级联 S2P 匹配网络与 S1P 天线，或用试片数据校准介质参数。

---

[反馈问题](https://github.com/Hawse1337/aster-releases/issues)　 ·　[MIT](LICENSE)　 ·　[全部发行版](https://github.com/Hawse1337/aster-releases/releases)
