export const stepGameTime = `using var owner = bridge.CreateGuardedDispatchSession();
using var control = owner.AcquireGameTime(15000);
var start = control.Acquired.Paused ? control.Acquired : control.Pause();
var end = await control.StepAsync(10, TimeSpan.FromSeconds(3));
Assert.That(end.AdvancedTicks, Is.EqualTo(10u));
Assert.That(end.Tick, Is.EqualTo(start.Tick + 10UL));
Assert.That(end.GameTimeMicroseconds,
    Is.EqualTo(start.GameTimeMicroseconds + 200000UL));
Assert.That(end.Paused, Is.True);
Assert.That(control.Release().Restored, Is.True);`;
