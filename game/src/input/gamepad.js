// Reads the first connected gamepad: stick to steer, triggers for the pedals, buttons for the rest.

export function readGamepad() {
  const pad = navigator.getGamepads?.().find((p) => p?.connected);
  if (!pad) return null;
  const pressed = (i) => pad.buttons[i]?.pressed ?? false;
  const stick = Math.abs(pad.axes[0] ?? 0) > 0.14 ? pad.axes[0] : 0;
  return {
    steer: pressed(14) ? -1 : pressed(15) ? 1 : Math.sign(stick) * Math.min(1, (Math.abs(stick) - 0.14) / 0.8) || 0,
    throttle: Math.max(pad.buttons[7]?.value ?? 0, pressed(0) ? 1 : 0),
    brake: Math.max(pad.buttons[6]?.value ?? 0, pressed(1) ? 1 : 0),
    hop: pressed(5) || pressed(4),
    boost: pressed(2),
    item: pressed(3),
    lookBack: pressed(11),
  };
}
