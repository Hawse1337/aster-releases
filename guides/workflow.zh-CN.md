[Aster 首页](../README.zh-CN.md) / [安装指南](install.zh-CN.md) / **研究流程** · [English](workflow.md)

# 从设计目标到候选方案

假设你希望提高增益、拓宽匹配带宽，同时把旁瓣压到指定上限以内。先问两个问题。**哪些方案满足旁瓣要求？在这些方案里，提高增益要牺牲多少带宽？** 这决定了该比较哪些设计，也决定了仿真时要保留哪些数据。

## 1. 离线预览第一批候选

完成[安装](install.zh-CN.md)后，在包含 `.venv` 的文件夹打开 PowerShell。请确认下列两个文件名尚未使用。示例采用内置案例，无需启动 AEDT。

```powershell
$python = ".\.venv\Scripts\python.exe"
& $python -m aster cases
& $python -m aster search init --case lens28_var --out plan.json
& $python -m aster search preflight --plan plan.json --seed 7 --out coverage.json

$preview = Get-Content -Raw -Encoding UTF8 .\coverage.json | ConvertFrom-Json
$preview.solver_calls
$preview.selected.Count
$preview.coverage.features
```

使用 **2.1.2** 的默认计划，前两项应显示 **0 次求解、8 个候选**。此时只有参数组合，尚无性能结论。要体验带评分的独立模拟示例，可运行 `& $python -m aster dry-demo --samples 64`。

| 预览里看到的现象 | 下一步 |
|---|---|
| 某项特征几乎不变 | 检查变量是否真的改变了几何。比如除了看阵元间距，还要看阵列总长度有没有变化。 |
| `coverage.missing_anchors` 中出现必要的对照方案 | 先补齐对照，再比较各个设计。 |
| `selection.rejection_reasons` 中同一个原因反复出现 | 核对单位、边界和加工限制，用相同的随机种子和新的报告文件名再次预检。 |

## 2. 安排仿真预算

沿用已注册案例中的变量和单位，设定加工允许的步长，标明每个变量何时生效、边界如何随其他变量变化。例如，改变阵元数量后，仍应保证所有阵元都能放进可用长度内。把必须满足的约束与希望改善的目标分开记录。

在 `plan.json` 里分别安排粗筛候选数（`screening_candidates`）、精搜评估次数（`optimizer_evaluations`）和最终全模型验证次数（`full_model_runs`）。基线另计。预检不会占用求解资源。

| 阶段 | 如何选择 |
|---|---|
| 粗筛 | 优先覆盖不同设计时可用 `stratified_maximin`，连续变量可用 `lhs`。保留有代表性的不同结构和成对对照。需要按结果分批调整时，可考虑 `mome` 或 `surrogate_qd`。 |
| 精搜 | 先用 `auto`。需要指定进化算法时，可比较 NSGA-II 和 NSGA-III。若单次仿真昂贵、以连续变量为主且已有足够的训练样本，可选装 `acquisition` 尝试约束贝叶斯搜索。 |
| 入选 | 从满足约束的帕累托前沿中选方案。若一个增益更高，另一个带宽更宽，可以把两者都留到验证阶段。比较不同策略时保持预算和验收规则一致。 |

运行 `& $python -m aster search init --help` 可查看策略名称。开始真实研究前，先按 [AEDT 接入指南](install.zh-CN.md#aedt)完成配置，写下物理预期，确认已批准的 Builder 和剩余预算。用 `search baseline` 登记可比较的基线，之后再进入 `search screen` 和 `search refine`。后两个阶段会消耗仿真预算。

<a id="parallel"></a>

### 用 Aster 2.1.2 并行粗筛

粗筛默认使用一个 AEDT 会话。仅 `search screen` 支持 `--parallel-pids`，精搜仍按串行执行。下面以同时评估两个候选为例，研究应已登记基线并取得 Builder 审批。

1. [在审批软件中开启并发](install.zh-CN.md#scheduling)。用 MCP 工具 `launch_aedt` 启动两个专用会话，在 Aster 的 PowerShell 窗口运行 `& $python -m aster session list`。选择两个不同的托管进程，确认两者都空闲且没有打开工程。并行粗筛不能使用接管的窗口。
2. 在 `builder.json` 中保留研究的 `campaign_id`、`campaign_dir`、`builder_id`、`project_path` 和 `outdir_root`。将 `pid` 设为第一个进程号，移除 `port`，让 `physics_contract` 指向预注册的 JSON 文件。每次尝试都要使用独立目录和工程副本。
3. **如果 Builder 只建模并保存工程**，请在 `builder.json` 中填写 `design`，让 Builder 把副本存入本次尝试目录。假设求解设置名为 `Setup1`，预计内存峰值为 6 GiB，可将 `solve.json` 写为 `{"setup_name":"Setup1","estimated_memory_gb":6}`。省略 `num_cores` 和 `num_tasks` 可自动分配核数。**如果 Builder 已完成求解并导出指标**，请删去命令中的 `--solve-config solve.json`，避免重复求解。

把 `101 202` 换成实际进程号。以下命令会启动真实仿真。

```powershell
& $python -m aster search screen --plan plan.json --config builder.json --parallel-pids 101 202 --solve-config solve.json --resource-wait-s 300
```

指定两个 PID 表示**最多同时运行两项任务**。MCP 在每次启动前检查 CPU 和内存余量。默认的 300 秒用于限制空闲时等待资源的时间。已提交任务另有各自的超时设置。

<a id="memory"></a>

### 内存紧张时，先暂停新任务

按照[调度指南](install.zh-CN.md#scheduling)配置 MCP 1.8.9，并让 Aster 与队列使用同一个状态目录。下面的命令只查看资源，无需接管 AEDT 窗口。

```powershell
& $python -m aster session resources
```

查看 `memory_pressure.level`、`reason` 和可用内存下降速度 `drop_gb_s`。如果可用内存正在快速下降，可临时暂停新任务。正在求解的任务会继续运行。

```powershell
& $python -m aster session protect --reason "可用内存快速下降"
```

默认暂停 **120 秒**，可用 `--duration-s` 指定 **30 至 600 秒**。再次查询资源，查看暂停剩余时间 `ai_hold.remaining_s` 和内存恢复后还需稳定的秒数 `stable_seconds_remaining`。暂停期间或 `memory_pressure.blocked` 为真时，即使有空位，并行粗筛也会等待。

**Aster 不会自动请求停算。** 如需紧急停算，先确认实测内存压力已达到 `critical`，且 `eligible_stop.label` 对应你在专用托管会话中最近启动的求解任务。满足这两个条件后，才可在暂停命令中加上 `--stop-ticket` 并传入当前的 `eligible_stop.ticket`。MCP 会复核任务与票据。

若 AEDT 2023 R1 无法确认求解状态，MCP 只限制新任务启动。手动打开的窗口和其他用户的任务不受停算请求影响。

检查 `intervention.status`。`held` 表示已暂停新任务，`requested` 表示已发出停算请求，请到运行记录核实结果。`refused` 或 `unknown` 会保留暂停，命令退出码为 1。若已执行的求解以 `MEMORY_PROTECTION_STOP` 结束，本次失败仍计入预算。

### 恢复暂停的队列

| 遇到的情况 | 处理方法 |
|---|---|
| 资源等待超时，或返回 `RESOURCE_BUSY` 且 `executed=false` | 按 Ctrl+4 查看排队原因。Aster 已保存完成的结果和待执行的候选。等已提交的任务完成、资源恢复后再续跑。 |
| 返回 `RECOVERY_REQUIRED`、连接中断或超时后无法判断任务是否已执行 | 根据返回的 `run_id` 核对 MCP 运行记录、AEDT 进程、工程和求解日志。后台任务可能仍在运行，应先核实结果再提交。只有确认未执行的尝试才会释放预留预算。 |

问题解决后，沿用原计划、研究目录和求解配置，再次运行粗筛命令。省略 `--candidates` 和 `--seeds`，让 Aster 继续处理已保存的队列。如需更换会话，请选择另一个由 MCP 启动的空闲、无工程会话，同时更新 PID 列表和 `builder.json` 中的首个 `pid`。

## 3. 需求变化后，怎样复用已有结果

每次导出都保留运行编号、参数、求解器版本、求解设置和扫频范围。Aster 中的 `MEASURED` 表示有原始数据支持的 AEDT 仿真结果，实物测试需另行验证。预测值保留 `PREDICTED` 标记，失败记录也要注明原因。

- **收紧 S11 门限**时，若原始 `result.s1p` 的频段和频率分辨率足够，可直接重新判定。
- **改变旁瓣判据**时，检查 `farfield_views.json` 是否覆盖所需频率和角度。运行 `& $python -m aster pattern-study --help` 查看分析入口。只有报告截图时，无法补出缺失的采样点。
- **改变几何或求解设置**时，可能需要重新仿真。如果只是缺少导出文件，先检查已有解能否补导。新旧判定和各自的规则都应留下。

<a id="adaptive"></a>

## 2.1.0 引入的自适应搜索与复核选点

请使用新文件名。前两条命令预览设计空间。后两条命令在独立的解析示例中比较 NSGA-II 和自适应策略，每组预留 6 个模拟时间单位供 3 次复核。整个示例不调用 AEDT。

```powershell
& $python -m aster search init --case lens28_var --screening surrogate_qd --optimizer adaptive --out adaptive-plan.json
& $python -m aster search preflight --plan adaptive-plan.json --seed 7 --out adaptive-preview.json
& $python -m aster compare-strategies --demo --challenger adaptive --seconds 24 --reserve-seconds 6 --seed 17 --promotion marginal_hv --output comparison.json
& $python -m aster compare-strategies --report comparison.json --breakdown
```

查看两组的 `final_breakdown`。`selection_loss` 较大时，检查入选设计是否集中在相近的性能区域。`verification_loss` 较大时，查看复核拒绝、超时和目标值变化。`marginal_hv` 优先补足未覆盖的目标区域，只影响这次对照，已有工程的默认选点方式保持不变。

实际运行中，若审批软件显示等待审批或预检受阻，先处理提示，再恢复原任务。未经执行且有明确回执的暂停不占求解预算。普通超时或执行失败仍计入预算。新建评价工作区可使用 `aster.interop.create_workspace`，无需外部优化框架。旧模板需要在新目录重新生成，保留原工程作为对照。

## 与 AI 助手协作

安装[随包提供的技能](install.zh-CN.md)后，可以先给助手这样一条指令。

> 离线预检我的搜索计划，列出没有变化的特征、缺失的对照方案，以及候选被排除的主要原因。在现有预算内建议一组成对对照。完成后停下，暂时不要连接 AEDT。
