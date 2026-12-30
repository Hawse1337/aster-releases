[Aster home](../README.md) / **Installation** / [Workflow](workflow.md) / [Analysis](analysis.md) · [中文](install.zh-CN.md)

# Install Aster 2.1.2

Individuals and businesses can use Aster free of charge under the [MIT license](../LICENSE), including for commercial work. Run the synthetic demo without Ansys. Live simulations require a separate AEDT license.

[Connect to AEDT](#aedt) · [Schedule parallel jobs](#scheduling) · [Protect memory](workflow.md#memory) · [Install the agent skill](#skill)

## Install on Windows

[Download wheel](https://github.com/Hawse1337/aster-releases/releases/download/v2.1.2/aster-2.1.2-cp312-cp312-win_amd64.whl) · [SHA-256](https://github.com/Hawse1337/aster-releases/releases/download/v2.1.2/SHA256SUMS.txt)

Use **CPython 3.12 for Windows x64**. Under **Assets** on the release page, download `aster-2.1.2-cp312-cp312-win_amd64.whl` and the SHA-256 checksum list. GitHub's automatic **Source code** archives contain public guides and the release website. The installer is the **`.whl`** file.

Open PowerShell in the download folder. Check that the first command reports `CPython 3.12.x AMD64 64` (the patch number can vary). Compare the second command's hash with the wheel's entry in the checksum list. Stop if they differ.

```powershell
py -3.12 -c "import platform, struct; print(platform.python_implementation(), platform.python_version(), platform.machine(), struct.calcsize('P') * 8)"
Get-FileHash -Algorithm SHA256 ".\aster-2.1.2-cp312-cp312-win_amd64.whl"
```

Create a separate environment for Aster. The first install needs access to a Python package index for dependencies.

```powershell
py -3.12 -m venv .venv
$python = ".\.venv\Scripts\python.exe"
& $python -m pip install ".\aster-2.1.2-cp312-cp312-win_amd64.whl[optimizer,surrogate,guard-client]"
& $python -m aster version
```

The last command should print `2.1.2`. Run the remaining examples in the same PowerShell session.

### Optional Bayesian optimization and plotting

For BoTorch-based search, add the `acquisition` extra. It installs PyTorch, BoTorch and GPyTorch. The `plot` extra adds Matplotlib. The following command installs both in the same environment. You can omit either extra if you do not need it.

```powershell
& $python -m pip install ".\aster-2.1.2-cp312-cp312-win_amd64.whl[optimizer,surrogate,guard-client,acquisition,plot]"
```

## Try a search offline

```powershell
& $python -m aster dry-demo --samples 64
```

The demo scores 64 candidates on synthetic gain and bandwidth. Look for `dry demo: 64 candidates` followed by the Pareto count and candidate parameters. Each listed design trades gain against bandwidth. The values illustrate the workflow and do not represent measured antenna performance.

To explore your next step, run `& $python -m aster search --help`. The `preflight` command checks a search plan offline. The `screen` and `refine` stages require a configured solver and an approved Builder.

<a id="approver"></a>

## Update the Windows approval app

[Download AEDT Builder Approver 1.8.9](https://github.com/Hawse1337/ansys-aedt-mcp/releases/download/v1.8.9/AEDT.Builder.Approver.exe) · [SHA-256 checksums](https://github.com/Hawse1337/ansys-aedt-mcp/releases/download/v1.8.9/v1.8.9.SHA256SUMS.txt) · [Preview](https://github.com/Hawse1337/ansys-aedt-mcp/blob/v1.8.9/docs/approver.png)

1. In the download directory, run `Get-FileHash -Algorithm SHA256 -LiteralPath .\AEDT.Builder.Approver.exe` and compare the result with the matching filename in the checksum file.
2. Exit the old approval app and open the new one. You can keep AEDT open and your existing Aster installation. Skip this step for the offline demo.
3. Press Ctrl+F to search requests. Double-click a pending request to review it or filter history by decision. Press F1 for shortcuts. In approval history and optimization runs, use Ctrl+A to select visible rows and Delete to review a batch removal. Pending requests stay visible. Removing run entries only changes your own list.

<a id="aedt"></a>

## Connect Aster to AEDT

Real simulations require a separate Ansys Electronics Desktop license. Set up [ansys-aedt-mcp 1.8.9](https://github.com/Hawse1337/ansys-aedt-mcp/releases/tag/v1.8.9) in its own virtual environment. For cross-process reporting with Aster, create the MCP environment with **CPython 3.12 x64** as well. In the [MCP setup guide](https://github.com/Hawse1337/ansys-aedt-mcp/blob/v1.8.9/README.md#quick-start), use `py -3.12 -m venv .venv` in the MCP directory, then follow the remaining installation steps.

Return to the Aster PowerShell session. Enter the directory containing `mcp_server.py` and the Python executable from the **MCP environment** when prompted.

```powershell
$env:ASTER_GUARD_REPO = Read-Host "Full path to the MCP server directory"
$env:ASTER_VENV_PYTHON = Read-Host "Full path to the MCP server's python.exe"
& $env:ASTER_VENV_PYTHON -c "import platform, struct; print(platform.python_implementation(), platform.python_version(), platform.machine(), struct.calcsize('P') * 8)"
& $python -m aster doctor
& $python -m aster session list
```

Check the detected AEDT executable and version. If you have several installations, set `ASTER_AEDT_EXE` and `ASTER_AEDT_VERSION` to match the intended one. If your MCP client uses a custom state directory, set `ASTER_GUARD_STATE_DIR` to the same directory.

Listing sessions does not connect to AEDT. For [parallel screening](#scheduling), skip the adoption steps and use dedicated sessions launched by MCP.

### Use an existing window

Choose **one idle window** you own and copy its exact `pid` and `create_time` from the same row.

```powershell
$aedtPid = Read-Host "Selected AEDT PID"
$created = Read-Host "Exact create_time"
& $python -m aster session adopt --pid $aedtPid --expected-create-time $created
```

Confirm the PID in the Windows prompt. If a solve is running, leave the window alone. With `read_only` access, use the [MCP client](https://github.com/Hawse1337/ansys-aedt-mcp/blob/v1.8.9/docs/CLIENTS.md) tool `read_existing_report` with that PID to list reports on the active design. With `guarded` access, normal Builder approvals and solve checks still apply.

On an idle `guarded` window, `export_report_image` accepts `report_specs` for the active HFSS design. Choose unused report names and fresh local image paths. If `run_approved_builder` returns `BUILDER_PROJECT_PREFLIGHT`, the script has not run. Leave the window open and choose an empty one, or omit both `pid` and `port` for a separate session.

When finished, withdraw the grant. The project and AEDT window stay open.

```powershell
& $python -m aster session release --pid $aedtPid --expected-create-time $created
```

<a id="scheduling"></a>

## Schedule jobs by CPU and memory

**By default, the scheduler runs one job at a time.** For parallel screening or memory protection, update both the approval app and the MCP server to 1.8.9. Reload the server in your MCP client and let old workers finish before switching them over. Use the same MCP state directory for the app, server and workers so they share one queue.

1. Press **Ctrl+4** in AEDT Builder Approver to open **仿真调度** (simulation scheduling). Check CPU load, available memory, reservations and waiting jobs.
2. Set the concurrency limit to two jobs if your AEDT and HPC licenses permit. Set the CPU threshold, default cores, memory reserved for the system and estimated peak memory per job in GiB. Allow for mesh refinement peaks. The scheduler checks these estimates before starting work. Actual memory use can be higher.
3. Select **允许并发** (allow concurrency) and **应用设置** (apply settings). Select a queued job to see why it is waiting. **暂停新任务** (pause new jobs) leaves running jobs alone.

Run `& $python -m aster session resources` or call the MCP tool `get_resource_status` to check `available_slots`, `jobs` and `reason`. Other applications can reduce available CPU and memory even when the queue is empty. [See the scheduling panel](https://github.com/Hawse1337/ansys-aedt-mcp/blob/v1.8.9/docs/resource-scheduling-demo.png) · [Start and resume parallel screening](workflow.md#parallel) · [Pause new jobs under memory pressure](workflow.md#memory)

## Common questions

**What if the Python launcher cannot find 3.12?** If the `python` command starts CPython 3.12 x64, replace `py -3.12` with `python` in the version check and environment creation commands. Verify the version before creating either environment.

**Why does pip say the wheel is unsupported?** Check that the Aster environment uses CPython 3.12 x64. If it uses a different interpreter, create a fresh virtual environment with the correct Python version. Keep the downloaded filename intact.

**Why does `doctor` report missing paths after the demo worked?** The offline demo needs no solver. For a real campaign, configure the MCP paths above, `ASTER_REFERENCE_PROJECT` for the reference project and `ASTER_CAMPAIGN_ROOT` for the writable output directory. PowerShell environment settings apply to the current session.

**Can I keep using AEDT when I release a session?** Yes. Releasing access leaves the project open. Wait for any running simulation to finish before requesting access again.

<a id="skill"></a>

## Install the guide for your AI assistant

In the folder containing the Aster `.venv`, open PowerShell. For assistants that support local skills, choose an empty destination directory. Point your assistant to the installed `SKILL.md` and the Python environment created above.

```powershell
$python = ".\.venv\Scripts\python.exe"
& $python -m aster skill install --dest ".\skills\aster"
```
