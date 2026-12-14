[Aster 首页](../README.zh-CN.md) / [安装指南](install.zh-CN.md) / [研究流程](workflow.zh-CN.md) / **分析工具** · [English](analysis.md)

# 用已有数据复核设计

在包含 Aster 虚拟环境的目录打开 PowerShell。请为报告使用新文件名，并保留原始导出。下方的匹配网络和材料试片均为模拟数据。

```powershell
$python = ".\.venv\Scripts\python.exe"
```

## 1. 旁瓣真的降低了吗？

比较两次运行的原生远场导出。两次运行编号应不同，提取配方、物理量、求解设置、坐标系、辐射球、频点和角度采样应一致。截图无法补足缺少的采样点。

将下面的示例判据保存为 `profile.json`。请根据现有数据调整频点和角度要求。另备两份保留原始运行标识和完整球面数据的原生快照，分别命名为 `candidate.json`、`baseline.json`。

```json
{
  "quantity": "dB(GainTotal)",
  "coordinate_system": "Global",
  "frequencies_ghz": [8, 10],
  "cut_phi_deg": 0,
  "max_step_deg": 5,
  "exclusion_deg": 10,
  "main_window_deg": [75, 105],
  "left_shoulder_deg": [15, 60],
  "right_shoulder_deg": [120, 165],
  "horizon_half_width_deg": 10
}
```

```powershell
& $python -m aster pattern-study --profile profile.json --input candidate.json --baseline baseline.json --output comparison.json
```

旁瓣有三种判法，分别考察峰值排除区外的最大值、零点后的首个局部峰值和固定肩区内的峰值。请按同一判法比较，并同时查看最差水平带裕量和丢失覆盖的方位数。未采样方向的表现仍然未知。

## 2. 匹配网络对天线反射有什么影响？

将下列两段分别存为同名纯文本文件。示例使用理想直通网络。两份文件必须使用相同参考阻抗，实际连接面必须重合。Aster 不会自动移动参考面或转换阻抗。

**fixture.s2p**

```text
# GHz S RI R 50
1 0 0 1 0 1 0 0 0
2 0 0 1 0 1 0 0 0
```

**antenna.s1p**

```text
# GHz S DB R 50
1 -12 30
2 -16 -45
```

```powershell
& $python -m aster cascade fixture.s2p antenna.s1p --port1-plane analyzer --port2-plane feed --antenna-plane feed --fixture-source synthetic --antenna-source synthetic --frequencies-ghz 1 2 --output cascade.json
```

两个采样点的 S11 应保持为 −12 和 −16 dB。打开结果查看 `sampled_pass`。两个频点达标不能证明其间的频段连续达标。

## 3. 这一批材料的差异有多大？

每份文件只记录同一材料、工艺、批次、方向及填充率。将表格存为 `coupons.csv`。

```csv
material,batch,process,direction,infill_percent,coupon_id,frequency_ghz,epsilon_r,loss_tangent,source
polymer,b01,print,XY,60,C1,10,2.0,0.01,simulated
polymer,b01,print,XY,60,C2,10,2.4,0.03,simulated
```

```powershell
& $python -m aster material-calibration coupons.csv --source simulated --frequency-ghz 10 --epsilon-parameter er --loss-parameter tand --output material.json
```

在 10 GHz 下，两片试样的平均相对介电常数为 2.2，平均损耗角正切为 0.02。做公差分析时，每片试样的两项参数应成对保留。只有实物测量数据才使用 `measured` 标记。
