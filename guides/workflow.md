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

With the default plan in **2.1.2**, expect **0 solver calls** and **8 proposed candidates**. These are parameter sets. To see example scores on a separate synthetic problem, run `& $python -m aster dry-demo --samples 64`.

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

Run `& $python -m aster search init --help` for strategy names. For a live study, follow the [AEDT setup guide](install.md#aedt), record physical predictions and confirm the approved Builder and remaining budget. Register a compatible baseline with `search baseline` before `search screen` and `search refine`. Those last two stages can spend solver time.

<a id="parallel"></a>

### Screen candidates in parallel with Aster 2.1.2

Screening defaults to one AEDT session. Only `search screen` supports `--parallel-pids`. Refinement stays serial. To run two candidates at once, start with a study that already has a registered baseline and an approved Builder.

1. [Enable scheduling in AEDT Builder Approver](install.md#scheduling). Use the MCP tool `launch_aedt` to start two dedicated sessions. Run `& $python -m aster session list` in the Aster PowerShell session. Select two distinct, idle managed processes with no projects open. Adopted windows are ineligible.
2. Keep the study's `campaign_id`, `campaign_dir`, `builder_id`, `project_path` and `outdir_root` in `builder.json`. Set `pid` to the first selected PID, remove `port` and point `physics_contract` at the pre-registered JSON file. Each attempt needs its own working directory and project copy.
3. **If the Builder only saves the project**, set `design` in `builder.json` and save the copy inside the attempt directory. For a setup named `Setup1` and an estimated 6 GiB peak, use `{"setup_name":"Setup1","estimated_memory_gb":6}` in `solve.json`. Omit `num_cores` and `num_tasks` for automatic CPU allocation. **If the Builder already solves and exports measurements**, omit `--solve-config solve.json` to avoid solving twice.

Replace `101 202` with the actual PIDs. This command starts live work.

```powershell
& $python -m aster search screen --plan plan.json --config builder.json --parallel-pids 101 202 --solve-config solve.json --resource-wait-s 300
```

Two PIDs allow **up to two** concurrent jobs. MCP checks CPU and memory before each start. The 300-second default limits idle waiting for capacity. Submitted jobs have separate deadlines.

<a id="memory"></a>

### Pause new jobs when memory runs low

[Configure scheduling](install.md#scheduling) with MCP 1.8.9 and point Aster at the same state directory as the queue. This read-only check requires no connection to an AEDT window.

```powershell
& $python -m aster session resources
```

Check `memory_pressure.level`, `reason` and how fast available memory is falling (`drop_gb_s`). If available memory is falling quickly, pause new jobs. Running solves continue.

```powershell
& $python -m aster session protect --reason "Memory is falling quickly"
```

The pause lasts **120 seconds** by default. Set `--duration-s` to **30–600 seconds** to change it. Check resources again for the time left on the pause (`ai_hold.remaining_s`) and the recovery period (`stable_seconds_remaining`). Parallel screening waits while the pause is active or `memory_pressure.blocked` is true, even with free slots.

**Aster never requests a stop automatically.** To request an emergency stop, first confirm that measured memory pressure has reached `critical` and that `eligible_stop.label` identifies your latest solve in a dedicated, managed session. Only then add `--stop-ticket` to the pause command with the exact current `eligible_stop.ticket`. MCP rechecks the job and ticket.

If AEDT 2023 R1 cannot confirm the solve state, MCP only limits new starts. Stop requests leave manually opened windows and other users’ jobs alone.

Check `intervention.status`. A result of `held` confirms a pause. For `requested`, verify the outcome in the run history. A result of `refused` or `unknown` leaves the pause in place and returns exit code 1. If a running solve ends with `MEMORY_PROTECTION_STOP`, it still counts against the budget as a failed attempt.

### Resume a paused queue

| What you see | What to do |
|---|---|
| A resource wait expires, or `RESOURCE_BUSY` with `executed=false` | Press Ctrl+4 in AEDT Builder Approver to check the queue. Aster keeps completed results and pending candidates. Wait for capacity and let submitted jobs finish. |
| `RECOVERY_REQUIRED`, a lost connection or an uncertain timeout | Check the reported `run_id` in the MCP run history, the AEDT process, the project and the solver log. A worker may still be running. Reconcile its result before resubmitting. Only confirmed non-execution frees the reserved attempt. |

Once resolved, repeat the screening command with the same plan, campaign and solver configuration. Omit `--candidates` and `--seeds` so Aster uses the saved queue. If a session must be replaced, select another empty MCP-launched session and update the PID list and the first `pid` in `builder.json`.

## 3. Revisit a decision without losing the original

Keep the run ID, parameters, solver versions, setup and sweep with each export. Aster uses `MEASURED` for documented AEDT results. Laboratory validation is separate. Keep `PREDICTED` values and failed attempts clearly labeled.

- **A tighter S11 threshold** can be checked against the original `result.s1p` if its frequency coverage and resolution are adequate.
- **A different sidelobe rule** needs far-field samples at the requested frequencies and angles. Check `farfield_views.json` and explore `& $python -m aster pattern-study --help`. A screenshot alone cannot supply missing samples.
- **A changed geometry or setup** may need another solve. For a missing export, first check whether the existing solution can supply it. Preserve both verdicts and the rule used for each.

<a id="adaptive"></a>

## Adaptive search and verification introduced in 2.1.0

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
