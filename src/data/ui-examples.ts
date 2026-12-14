export const openSettingsTest = `using Gua.Testing;
using static Gua.Testing.GuaAssertions;

using var game = new GuaWebSocketContext(
    "ws://127.0.0.1:18765");
GetByRole(game, "button", "Open settings").Click();
await WaitForVisibleAsync(game, "settings-ready");`;

export const buttonFrame = `using System;
using Gua.Core;
using Gua.Runtime;

using var runtime = new GuaRuntime();
runtime.SetAdapterVersion("custom_ui", "1.0.0");
runtime.BeginFrame("title");
runtime.RegisterNode(new GuaNodeDescriptor(
    "open-settings", "button", "Open settings",
    new GuaBounds(220, 156, 200, 48),
    Visible: true, Enabled: true));
runtime.EndFrame();

Console.WriteLine(runtime.GetUiTreeJson());`;
