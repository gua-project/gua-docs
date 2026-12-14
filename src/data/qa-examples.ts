// Keep commands that must match the released CLI identical in both guides.
export const examples = {
  install: `dotnet --list-sdks
git --version
dotnet tool install --global Gua.QA.Cli --version 1.0.0
gua-qa --version`,
  sample: `git clone --branch gua-qa-v1.0.0 --depth 1 https://github.com/gua-project/gua-qa.git
cd gua-qa
gua-qa run --ui-project ./examples/Gua.UiTests`,
  run: `gua-qa validate --config ./gua-qa.json
gua-qa run --config ./gua-qa.json --profile desktop`,
  gameTest: `using System;
using System.Diagnostics;
using System.Net.WebSockets;
using System.Threading.Tasks;
using Gua.Testing;
using Gua.Testing.Godot;
using Xunit;

public class SettingsTests
{
    [Fact]
    public async Task OpenSettings()
    {
        var pid = int.Parse(Environment.GetEnvironmentVariable("GUA_QA_PROCESS_ID")!);
        using var game = Process.GetProcessById(pid);
        using var ui = new GuaRemoteContext("ws://127.0.0.1:18765", TimeSpan.FromSeconds(3));
        var startup = Stopwatch.StartNew();
        while (true)
        {
            Assert.False(game.HasExited, "Game exited before the bridge was ready");
            try { ui.GetContextStatus(); break; }
            catch (WebSocketException) when (startup.Elapsed < TimeSpan.FromSeconds(15))
            {
                await Task.Delay(100);
            }
        }
        var limit = TimeSpan.FromSeconds(5);
        GuaAssertions.WaitForVisible(ui, $"open-settings-{game.Id}", limit).Click();
        GuaAssertions.WaitForVisible(ui, "settings-ready", limit);
    }
}`,
  gameBuild: `dotnet new xunit -n Game.UiTests --framework net10.0 --no-restore
dotnet add ./Game.UiTests package Gua.Testing.Godot --version 1.5.0`,
  uiSample: `dotnet build ./Game.UiTests -c Release
$cfg = Get-Content -Raw ./settings-demo/gua-qa.json | ConvertFrom-Json
$cfg.profiles.desktop.test = @{
  type = 'ui'
  assembly = (Resolve-Path ./Game.UiTests/bin/Release/net10.0/Game.UiTests.dll).Path
}
$cfg | ConvertTo-Json -Depth 12 | Out-File ./settings-demo/ui.json -Encoding utf8 -NoClobber
gua-qa validate --config ./settings-demo/ui.json
gua-qa run --config ./settings-demo/ui.json --profile desktop`,
  profile: `$root = 'C:/QA/builds'
$exe = 'Game/Game.exe'
$dll = 'C:/QA/tests/Game.UiTests.dll'
$device = [guid]::NewGuid().ToString()
$sha = (Get-FileHash -Algorithm SHA256 -ErrorAction Stop -LiteralPath (Join-Path $root $exe)).Hash

@{
  schemaVersion = 1
  productRoot = $root
  stateDirectory = 'C:/QA/state'
  profiles = @{
    desktop = @{
      deviceId = $device
      source = @{
        provider = 'existing'
        productPath = $exe
        entryPoint = $exe
        sha256 = $sha
      }
      test = @{ type = 'ui'; assembly = $dll }
      output = 'local'
    }
  }
} | ConvertTo-Json -Depth 8 | Out-File ./gua-qa.json -Encoding utf8 -NoClobber`,
  inspect: `$folder = Read-Host 'Run directory'
$run = Get-Content -Raw -LiteralPath (Join-Path $folder 'envelope.json') | ConvertFrom-Json
$run | Select-Object runId, testType, status, exitCode, commitSha
$run.uiCases | Select-Object passed, failed, skipped
$run.uiCases.failures | Format-List
$run.visualCheckpoints | Format-Table id, status, reason, differentPixels
Get-Content -Raw -LiteralPath (Join-Path $folder 'transfer.json')`,
  visual: `dotnet build ./gua-qa/examples/SettingsVisual -c Release
$config = ./gua-qa/examples/SettingsVisual/New-Profile.ps1 -Directory (Join-Path $PWD 'settings-demo') -Godot 'C:/Godot/Godot_v4.7-stable_win64.exe' -GuaAddon 'C:/Gua/addons/gua'
gua-qa validate --config $config
gua-qa run --config $config --profile desktop`,
  images: `$folder = Read-Host 'Run directory'
$run = Get-Content -Raw -LiteralPath (Join-Path $folder 'envelope.json') | ConvertFrom-Json
$run.visualCheckpoints | Format-Table id, status, reason
$run.visualCheckpoints.artifacts | Where-Object path -like '*/actual.png' | Format-List path, sha256`,
  approve: `$id = 'settings-open'
$point = $run.visualCheckpoints | Where-Object id -eq $id
$png = $point.artifacts | Where-Object path -like '*/actual.png'
gua-qa baseline approve --config $config --profile desktop --run $run.runId --checkpoint $id --reviewed-sha256 $png.sha256`,
  visualChange: `$sample = Get-Content -LiteralPath $config -Raw | ConvertFrom-Json
$sample.profiles.desktop.gameArguments += '--changed'
$sample | ConvertTo-Json -Depth 12 | Out-File ./settings-demo/changed.json -Encoding utf8 -NoClobber
gua-qa run --config ./settings-demo/changed.json --profile desktop`,
  authWindows: `$project = Read-Host 'Project ID'
$runner = Read-Host 'Runner ID'
Read-Host 'Registration credential' -MaskInput | gua-qa cloud-auth store --project $project`,
  authMac: `read -r 'project?Project ID: '
read -r 'runner?Runner ID: '
(IFS= read -rs 'credential?Registration credential: ' && printf '%s\\n' "$credential") | gua-qa cloud-auth store --project "$project"`,
  enable: `gua-qa cloud enable --config ../gua-qa.json --ui-project ./examples/Gua.UiTests --project "$project" --runner-id "$runner"
gua-qa validate --config ../gua-qa.json`,
  enableExisting: `gua-qa cloud enable --config ./gua-qa.json --profile desktop --project "$project" --runner-id "$runner"
gua-qa validate --config ./gua-qa.json`,
  listImages: `$folder = Read-Host 'Run directory'
$run = Get-Content -Raw -LiteralPath (Join-Path $folder 'envelope.json') | ConvertFrom-Json
$run.runId
$run.artifacts | Where-Object kind -eq 'image' | Format-List path, bytes, sha256`,
  send: `$config = './gua-qa.json'
$runId = Read-Host 'Run ID'
$sha = Read-Host 'Reviewed PNG SHA-256'
gua-qa artifacts send --config $config --run $runId --kind image --reviewed-sha256 $sha`,
  retry: `$config = './gua-qa.json'
$runId = Read-Host 'Run ID'
gua-qa runs retry --config $config --run $runId`,
  githubProfile: `{
  "source": {
    "provider": "godot",
    "repository": "https://github.com/owner/game",
    "trustedRef": "refs/heads/main",
    "commitSha": "0123456789abcdef0123456789abcdef01234567",
    "editor": "C:/Godot/Godot_v4.7-stable_win64.exe",
    "preset": "Windows Desktop"
  },
  "allowGitHubSource": true,
  "output": "cloud"
}`,
  import: `gua-qa baseline import --config ./gua-qa.json --profile desktop --png ./baseline.png --approval ./approval.json --checkpoint settings-open
gua-qa run --config ./gua-qa.json --profile desktop`,
};
