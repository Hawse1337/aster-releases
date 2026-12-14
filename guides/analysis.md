[Aster home](../README.md) / [Installation](install.md) / [Workflow](workflow.md) / **Analysis** · [中文](analysis.zh-CN.md)

# Three ways to reuse existing data

Open PowerShell in the folder containing the Aster environment. Each example writes a new report. Choose an unused filename and keep the original exports. The network and coupon examples use synthetic data.

```powershell
$python = ".\.venv\Scripts\python.exe"
```

## 1. Did the sidelobes change?

Compare native far-field exports from two different runs. Match the measurement recipe, quantity, solution, coordinate system, sphere, frequencies and angular samples. A plot image cannot supply the missing samples.

Save the following illustrative criteria as `profile.json`. Use frequencies and angular limits covered by your own exports. Supply native snapshots as `candidate.json` and `baseline.json`, with their original run identities and full-sphere data.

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

Compare like definitions. Excluding the peak region, finding the first peak after a null and inspecting fixed shoulder windows answer different questions. Review the worst horizontal margin as well as the number of azimuths that lost coverage. Treat unobserved directions as unknown.

## 2. What does the matching network change?

Save these two blocks as plain text with the indicated names. The example uses an ideal through connection. The reference impedance and the physical connection planes must match. Aster does not move a plane or convert impedances.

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

S11 should stay at −12 and −16 dB at the two samples. Check `sampled_pass` in the output. Two points alone cannot establish continuous bandwidth.

## 3. How much does a material batch vary?

Keep material, process, batch, orientation and infill fixed within a file. Save this table as `coupons.csv`.

```csv
material,batch,process,direction,infill_percent,coupon_id,frequency_ghz,epsilon_r,loss_tangent,source
polymer,b01,print,XY,60,C1,10,2.0,0.01,simulated
polymer,b01,print,XY,60,C2,10,2.4,0.03,simulated
```

```powershell
& $python -m aster material-calibration coupons.csv --source simulated --frequency-ghz 10 --epsilon-parameter er --loss-parameter tand --output material.json
```

At 10 GHz the two coupons give a mean relative permittivity of 2.2 and a mean loss tangent of 0.02. Keep each coupon’s two values together for tolerance analysis. Use `measured` only for physical measurements.
