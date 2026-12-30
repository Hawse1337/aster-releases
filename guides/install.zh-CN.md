[Aster 首页](../README.zh-CN.md) / **安装指南** / [研究流程](workflow.zh-CN.md) / [分析工具](analysis.zh-CN.md) · [English](install.md)

# 安装 Aster 2.1.2

个人和企业可按 [MIT 许可](../LICENSE) 免费使用，包括商业用途。安装完成后可直接运行离线演示。只有真实仿真需要 AEDT 授权。

[连接 AEDT](#aedt) · [配置仿真调度](#scheduling) · [内存保护](workflow.zh-CN.md#memory) · [安装 AI 技能](#skill)

## 在 Windows 上安装

[下载安装包](https://github.com/Hawse1337/aster-releases/releases/download/v2.1.2/aster-2.1.2-cp312-cp312-win_amd64.whl) · [SHA-256](https://github.com/Hawse1337/aster-releases/releases/download/v2.1.2/SHA256SUMS.txt)

请使用 **Windows x64 版 CPython 3.12**。在发布页的 **Assets** 中下载 `aster-2.1.2-cp312-cp312-win_amd64.whl` 和 SHA-256 校验清单。GitHub 自动生成的 **Source code** 压缩包只包含公开指南和发行网站文件。安装 Aster 请使用 **`.whl`** 文件。

在下载目录打开 PowerShell，运行下列命令。第一条应显示 `CPython 3.12.x AMD64 64`，其中补丁版本号可不同。将第二条的结果与校验清单中对应文件的摘要逐字核对。如果不一致，请停止安装。

```powershell
py -3.12 -c "import platform, struct; print(platform.python_implementation(), platform.python_version(), platform.machine(), struct.calcsize('P') * 8)"
Get-FileHash -Algorithm SHA256 ".\aster-2.1.2-cp312-cp312-win_amd64.whl"
```

为 Aster 创建独立环境。首次安装时需要从 Python 软件包索引下载依赖。

```powershell
py -3.12 -m venv .venv
$python = ".\.venv\Scripts\python.exe"
& $python -m pip install ".\aster-2.1.2-cp312-cp312-win_amd64.whl[optimizer,surrogate,guard-client]"
& $python -m aster version
```

最后一条命令应输出 `2.1.2`。以下示例请在同一个 PowerShell 窗口中执行。

### 选装贝叶斯优化与绘图功能

使用 BoTorch 搜索时，请增加 `acquisition` 选项，它会安装 PyTorch、BoTorch 和 GPyTorch。`plot` 选项会安装 Matplotlib。以下命令会在同一环境中安装两项功能，可按需删去其中一项。

```powershell
& $python -m pip install ".\aster-2.1.2-cp312-cp312-win_amd64.whl[optimizer,surrogate,guard-client,acquisition,plot]"
```

## 离线体验多目标搜索

```powershell
& $python -m aster dry-demo --samples 64
```

示例会用模拟的增益和带宽评估 64 个候选方案。首先会显示 `dry demo: 64 candidates`，随后列出帕累托最优解的数量和候选参数。你可以比较哪些方案增益更高，哪些方案带宽更宽。这些数值只用于演示流程，不能当作真实天线的测量结果。

运行 `& $python -m aster search --help` 了解后续步骤。`preflight` 可离线检查搜索计划。`screen` 粗筛和 `refine` 精搜需要配置求解器并取得 Builder 审批。

<a id="approver"></a>

## 更新 Windows 审批软件

[下载 AEDT Builder Approver 1.8.9](https://github.com/Hawse1337/ansys-aedt-mcp/releases/download/v1.8.9/AEDT.Builder.Approver.exe) · [SHA-256 校验值](https://github.com/Hawse1337/ansys-aedt-mcp/releases/download/v1.8.9/v1.8.9.SHA256SUMS.txt) · [界面预览](https://github.com/Hawse1337/ansys-aedt-mcp/blob/v1.8.9/docs/approver.png)

1. 在下载目录运行 `Get-FileHash -Algorithm SHA256 -LiteralPath .\AEDT.Builder.Approver.exe`，对照校验文件中同名的一行。
2. 退出旧版审批程序，再打开新版。只更新审批界面时可以保持 AEDT 窗口打开，也无需重装 Aster。离线演示可跳过这一步。
3. 按 Ctrl+F 搜索申请，双击待审批项进入审查。在审批历史中按处理状态筛选。在审批历史和优化运行中，可按 Ctrl+A 全选当前列表，再按 Delete 确认删除。待审批项会保留。移除运行记录仅影响本账号的列表。按 F1 查看快捷键。

<a id="aedt"></a>

## 让 Aster 连接 AEDT

实际仿真需要另行取得 Ansys Electronics Desktop 授权。请为 [ansys-aedt-mcp 1.8.9](https://github.com/Hawse1337/ansys-aedt-mcp/releases/tag/v1.8.9) 创建独立虚拟环境。与 Aster 配合进行跨进程报告处理时，MCP 端也请使用 **CPython 3.12 x64**。请在 MCP 目录执行 `py -3.12 -m venv .venv`，再按 [MCP 安装指南](https://github.com/Hawse1337/ansys-aedt-mcp/blob/v1.8.9/README.md#quick-start) 完成后续步骤。

回到 Aster 的 PowerShell 窗口。根据提示，分别输入包含 `mcp_server.py` 的目录和 **MCP 虚拟环境**中 Python 解释器的完整路径。

```powershell
$env:ASTER_GUARD_REPO = Read-Host "MCP 服务目录的完整路径"
$env:ASTER_VENV_PYTHON = Read-Host "MCP 环境中 python.exe 的完整路径"
& $env:ASTER_VENV_PYTHON -c "import platform, struct; print(platform.python_implementation(), platform.python_version(), platform.machine(), struct.calcsize('P') * 8)"
& $python -m aster doctor
& $python -m aster session list
```

核对检测到的 AEDT 程序路径和版本。若电脑上有多个版本，可用 `ASTER_AEDT_EXE` 和 `ASTER_AEDT_VERSION` 指定目标版本。若 MCP 客户端使用了自定义状态目录，请将 `ASTER_GUARD_STATE_DIR` 设为同一目录。

列出会话不会连接 AEDT。若要[并行粗筛](#scheduling)，请跳过下面的接管步骤，改用 MCP 启动的专用会话。

### 使用已打开的窗口

选择自己账户下的**一个空闲窗口**，从同一行复制 `pid` 和完整的 `create_time`。

```powershell
$aedtPid = Read-Host "所选窗口的 AEDT 进程号"
$created = Read-Host "完整的 create_time"
& $python -m aster session adopt --pid $aedtPid --expected-create-time $created
```

在 Windows 弹窗中核对进程号后确认。如果窗口正在求解，请等待求解完成。返回 `read_only` 时，可通过 [MCP 客户端](https://github.com/Hawse1337/ansys-aedt-mcp/blob/v1.8.9/docs/CLIENTS.md) 调用 `read_existing_report`，传入该 PID 即可列出当前设计已有的报告。返回 `guarded` 时，建模和仿真仍需遵守原有的 Builder 审批与求解规则。

在空闲的 `guarded` 窗口中，`export_report_image` 可用 `report_specs` 导出当前 HFSS 设计的自定义报表图片。请使用新报表名和新的本地图片路径。若 `run_approved_builder` 返回 `BUILDER_PROJECT_PREFLIGHT`，脚本尚未运行。保留原窗口，改用空窗口，或省略 `pid` 和 `port` 让 MCP 启动独立会话。

使用完毕后，执行以下命令解除授权。工程和 AEDT 窗口将保持打开。

```powershell
& $python -m aster session release --pid $aedtPid --expected-create-time $created
```

<a id="scheduling"></a>

## 按 CPU 和内存余量调度仿真

**默认一次只运行一个任务。** 如需并行粗筛或使用内存保护，请将审批软件和 MCP 服务一并更新至 1.8.9。在客户端重新加载 MCP，等旧版后台进程空闲后再切换。请让审批软件、服务和后台进程使用相同的 MCP 状态目录，以共享队列。

1. 在 AEDT Builder Approver 按 **Ctrl+4** 打开「仿真调度」，查看 CPU 负载、可用内存、预留量和等待中的任务。
2. 在 AEDT 和 HPC 许可允许的范围内，可先将最大并发数设为 2。设置 CPU 阈值、默认核数、系统保留内存和每项任务预计占用的内存（GiB）。估算时给网格自适应阶段的峰值留足余量。调度器在启动前检查这些估值，实际内存占用可能更高。
3. 勾选「允许并发」，点击「应用设置」。选中排队任务可查看等待原因。「暂停新任务」会让运行中的任务继续完成。

运行 `& $python -m aster session resources` 或调用 MCP 工具 `get_resource_status`，可查看剩余名额（`available_slots`）、任务（`jobs`）和等待原因（`reason`）。即使队列为空，其他程序也可能占用 CPU 和内存。[查看调度界面](https://github.com/Hawse1337/ansys-aedt-mcp/blob/v1.8.9/docs/resource-scheduling-demo.png) · [启动和恢复并行粗筛](workflow.zh-CN.md#parallel) · [内存紧张时暂停新任务](workflow.zh-CN.md#memory)

## 常见问题

**Python 启动器找不到 3.12 怎么办？** 如果 `python` 命令可以启动 CPython 3.12 x64，可将版本检查和创建环境命令中的 `py -3.12` 替换为 `python`。创建两个环境之前都请核对版本。

**为什么 pip 提示当前平台不支持这个 wheel？** 请确认 Aster 所在虚拟环境使用 CPython 3.12 x64。若版本或架构不符，请用正确的 Python 新建虚拟环境，并保留下载文件的原名。

**离线示例已成功，为什么 `doctor` 仍提示缺少路径？** 离线示例无需求解器。运行真实研究时，除上面的 MCP 配置外，请用 `ASTER_REFERENCE_PROJECT` 指定参考工程，用 `ASTER_CAMPAIGN_ROOT` 指定可写的输出目录。PowerShell 环境变量只在当前窗口中生效。

**解除授权后还能继续操作 AEDT 吗？** 可以，工程仍会保持打开。若需重新接管，请先等待正在进行的仿真结束。

<a id="skill"></a>

## 为 AI 助手安装使用指南

在创建 Aster 虚拟环境的目录下打开 PowerShell。如果你的助手支持本地技能，执行以下命令将指南安装到指定目录。请使用一个新的空目录，随后让助手读取其中的 `SKILL.md`，并指定上面创建的 Python 环境。

```powershell
$python = ".\.venv\Scripts\python.exe"
& $python -m aster skill install --dest ".\skills\aster"
```
