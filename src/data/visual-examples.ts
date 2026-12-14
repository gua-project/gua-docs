export const checkpointExample = `using System;
using System.IO;
using System.Threading.Tasks;
using Gua.Testing;
using Gua.Testing.Visual;
using NUnit.Framework;

public class MenuVisualTests
{
    [Test]
    public async Task TitleAndSettings()
    {
        using var game = new GuaWebSocketContext("ws://127.0.0.1:18765");
        var wait = TimeSpan.FromSeconds(5);
        var options = new ScreenshotOptions
        {
            BaselineDirectory = Path.Combine(
                TestContext.CurrentContext.TestDirectory, "baselines"),
            BaselineVariant = "windows-godot-640x360"
        };

        var open = await GuaAssertions.WaitForVisibleAsync(game, "open-settings", wait);
        var title = await GuaVisualAssertions.CompareCheckpointAsync(
            game, "title", options);

        open.Click();
        await GuaAssertions.WaitForVisibleAsync(game, "settings-ready", wait);
        var settings = await GuaVisualAssertions.CompareCheckpointAsync(
            game, "settings-open", options);

        Assert.Multiple(() =>
        {
            foreach (var point in new[] { title, settings })
            {
                Assert.That(point.Outcome, Is.EqualTo(ScreenshotComparisonOutcome.Matched),
                    $"{point.CheckpointId} — {point.Comparison.ArtifactPath}");
            }
        });
    }
}`;
