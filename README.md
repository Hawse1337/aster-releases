<a href="https://hawse1337.github.io/aster-releases/"><img width="100%" src="docs/media/banner.png" alt="Aster · Antenna design and optimization"></a>

<p align="center">
  <a href="https://hawse1337.github.io/aster-releases/"><strong>Project home</strong></a>　·　
  <a href="https://hawse1337.github.io/aster-releases/#demo">Interactive demo</a>　·　
  <a href="guides/install.md">Installation</a>　·　
  <a href="guides/workflow.md">Workflow</a>　·　
  <a href="README.zh-CN.md">简体中文</a>
</p>

**Aster** is a Python library, command-line tool and AI agent skill for antenna design. Explore the parameter space, balance gain against bandwidth and verify selected designs in Ansys Electronics Desktop (AEDT).

Suppose the S11 limit changes from −10 dB to −12 dB. If your archived sweep covers the band with enough resolution, you can recheck every design without running the solver again. A new geometry or an unsampled band may need another solve.

**New in 2.1.1**　[Screen candidates in parallel](guides/workflow.md#parallel) across dedicated AEDT sessions. Set CPU and memory limits for starting jobs in AEDT Builder Approver. If resources run out, resume the saved queue when capacity returns. Screening defaults to one session and refinement stays serial.

**Introduced in 2.1.0**　Use paired controls to check whether a design variable has the intended effect. Try adaptive search and see how much coverage changes during shortlisting and verification. Generate parameter, evaluation and scoring files in a standalone workspace. [Try the offline comparison](guides/workflow.md#adaptive)

## Get Aster

**[↓ Aster 2.1.1 · Windows x64](https://github.com/Hawse1337/aster-releases/releases/download/v2.1.1/aster-2.1.1-cp312-cp312-win_amd64.whl)**　 ·　[SHA-256](https://github.com/Hawse1337/aster-releases/releases/download/v2.1.1/SHA256SUMS.txt)　 ·　[Release notes](https://github.com/Hawse1337/aster-releases/releases/latest)

Use **64-bit CPython 3.12**. Download the wheel and verify its checksum with the [installation guide](guides/install.md). The GitHub source archives contain public project materials. Install the **`.whl`** file. In PowerShell, from the download folder, run the following commands.

```powershell
py -3.12 -m venv .venv
$python = ".\.venv\Scripts\python.exe"
& $python -m pip install ".\aster-2.1.1-cp312-cp312-win_amd64.whl[optimizer,surrogate,guard-client]"
& $python -m aster dry-demo --samples 64
```

The offline demo needs no Ansys installation. Individuals and businesses can use Aster free of charge under the [MIT license](LICENSE).

## One example, three trade-offs

The demo evaluates **64 synthetic designs**. Of the 43 feasible candidates, three reach the Pareto front. If you require at least 6.960 GHz of bandwidth, B offers the highest gain. C misses that threshold by just 3 MHz.

| Design | Peak gain | Bandwidth | What you get |
|:--|--:|--:|:--|
| A | 6.753 dBi | 6.985 GHz | Widest bandwidth |
| B | 6.831 dBi | 6.962 GHz | More gain while meeting the example limit |
| C | 7.141 dBi | 6.957 GHz | Highest gain |

**[Explore all 64 points →](https://hawse1337.github.io/aster-releases/#demo)**　The table shows synthetic predictions with an extra decimal place compared with the CLI. The banner is an illustration. Neither represents measured antenna performance.

## From design to reassessment

| Stage | What to check |
|:--|:--|
| **01　Design** | Define variables, constraints and objectives. Preview geometries and check conditional ranges before committing a solve. |
| **02　Solve** | Set a baseline and a budget. Screen candidates in one or more dedicated AEDT sessions, then refine the shortlist in one session. |
| **03　Archive** | Keep run IDs, parameters and available Touchstone files, far-field samples and native reports. Log why a run failed. |
| **04　Verify** | Check matching, gain and sidelobes against the same criteria. Keep predictions separate from solver evidence. |
| **05　Reassess** | Apply changed criteria to the archive. Check the original solution for missing exports before requesting another solve. |

For screening, try stratified sampling or Latin hypercube sampling. For refinement, compare evolutionary search such as NSGA-II and NSGA-III with optional constrained Bayesian optimization using BoTorch. Keep budgets and criteria fixed across comparisons.

## Choose a starting point

- **[Python & CLI](guides/workflow.md)** · Prepare a study and preview the first eight candidates offline.
- **[Agent skill](guides/install.md#skill)** · Install the bundled skill and ask an agent to check feature coverage and missing controls.
- **[Existing AEDT window](guides/install.md#aedt)** · Select an idle window you own. Real solves require licensed AEDT, [ansys-aedt-mcp 1.8.8](https://github.com/Hawse1337/ansys-aedt-mcp/releases/tag/v1.8.8) and an approved Builder.
- **[Download AEDT Builder Approver for Windows](https://github.com/Hawse1337/ansys-aedt-mcp/releases/download/v1.8.8/AEDT.Builder.Approver.exe)** · Review requests and press Ctrl+4 to see why jobs are waiting. [Update and verify](guides/install.md#approver) · [Configure scheduling](guides/install.md#scheduling)
- **[Offline analysis](guides/analysis.md)** · Compare multi-frequency patterns, cascade S2P and S1P files or calibrate dielectric properties from coupon data.

---

[Report a problem](https://github.com/Hawse1337/aster-releases/issues)　 ·　[MIT](LICENSE)　 ·　[All releases](https://github.com/Hawse1337/aster-releases/releases)
