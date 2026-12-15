[Aster](../README.md) / [Install](install.md) / **Workflow** · [简体中文](workflow.zh-CN.md)

# From a design question to a defensible shortlist

Suppose you want more gain and a wider matched band, with a limit on sidelobes. **Which designs satisfy the limit, and how much bandwidth would you trade for gain?** Start with that question. It determines which designs to compare and which solver exports to keep.

## 1. Preview the first batch offline

After [installation](install.md), open PowerShell in the folder containing `.venv`. Use a fresh pair of file names. This example uses a built-in case and requires no AEDT session.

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

With the default plan in **2.1.0**, expect **0 solver calls** and **8 proposed candidates**. These are parameter sets. To see example scores on a separate synthetic problem, run `& $python -m aster dry-demo --samples 64`.

| What to inspect in the preview | What to do next |
|---|---|
| A feature barely varies | Check whether the parameter actually changes the geometry. For example, inspect total array length as well as element spacing. |
| `coverage.missing_anchors` contains a required control | Include the control before comparing alternatives. |
| `selection.rejection_reasons` repeats the same failure | Check units, bounds and manufacturing limits. Preview again with the same seed and a new report name. |

## 2. Decide where to spend solver time

Use the registered case's variables and units. Set manufacturable increments, record when each variable applies and make dependent limits explicit. An array's spacing, for example, must fit the available length at each element count. Separate hard constraints from objectives to optimize.

Divide the budget in `plan.json` among screening (`screening_candidates`), refinement (`optimizer_evaluations`) and final verification (`full_model_runs`). Account for the baseline separately. A preview never reserves solver capacity.

| Stage | Decision |
|---|---|
| Screen | Start with `stratified_maximin` for broad coverage or `lhs` for continuous variables. Keep representative alternatives and paired controls. Adaptive options include `mome` and `surrogate_qd`. |
| Refine | Begin with `auto`. For an explicit comparison, try NSGA-II or NSGA-III. For costly continuous studies with sufficient training data, consider constrained Bayesian search with the `acquisition` extra. |
| Select | Compare feasible designs on the Pareto front. If one has higher gain and the other more bandwidth, carry the trade-off into verification. Use the same budget and acceptance criteria when comparing strategies. |

Run `& $python -m aster search init --help` for strategy names. For a live study, follow the [AEDT setup guide](install.md), record physical predictions, verify one idle session and confirm the approved Builder and remaining budget. Register a compatible baseline with `search baseline` before `search screen` and `search refine`. Those last two stages can spend solver time.

## 3. Revisit a decision without losing the original

Keep the run ID, parameters, solver versions, setup and sweep with each export. Aster uses `MEASURED` for documented AEDT results. Laboratory validation is separate. Keep `PREDICTED` values and failed attempts clearly labeled.

- **A tighter S11 threshold** can be checked against the original `result.s1p` if its frequency coverage and resolution are adequate.
- **A different sidelobe rule** needs far-field samples at the requested frequencies and angles. Check `farfield_views.json` and explore `& $python -m aster pattern-study --help`. A screenshot alone cannot supply missing samples.
- **A changed geometry or setup** may need another solve. For a missing export, first check whether the existing solution can supply it. Preserve both verdicts and the rule used for each.

<a id="adaptive"></a>

## Adaptive search and verification in 2.1.0

Use fresh filenames. The first two commands preview the design space. The last two compare NSGA-II and adaptive search on a separate analytic example with six modelled time units for three verification attempts per arm. These commands do not call AEDT.

```powershell
& $python -m aster search init --case lens28_var --screening surrogate_qd --optimizer adaptive --out adaptive-plan.json
& $python -m aster search preflight --plan adaptive-plan.json --seed 7 --out adaptive-preview.json
& $python -m aster compare-strategies --demo --challenger adaptive --seconds 24 --reserve-seconds 6 --seed 17 --promotion marginal_hv --output comparison.json
& $python -m aster compare-strategies --report comparison.json --breakdown
```

Read `final_breakdown` for both arms. High `selection_loss` can indicate several shortlisted designs covering the same trade-off. For high `verification_loss`, check rejections, timeouts and changes in objective values. The `marginal_hv` option favors additional objective coverage in this comparison. Existing projects keep their default selection policy.

For live work, clear any approval or preflight hold in AEDT Builder Approver before resuming the saved task. Pauses with confirmed non-execution consume no solver budget. Timeouts and failed attempts still count. Use `aster.interop.create_workspace` to generate standalone evaluation files. Regenerate legacy templates in a fresh directory and keep the original project for comparison.

## Working with an AI assistant

Install the [bundled skill](install.md) and give the assistant this first task.

> Preview my search plan offline. Show which features stayed fixed, which controls are missing and why proposals were rejected. Suggest one paired comparison within the current budget. Stop before connecting to AEDT.
