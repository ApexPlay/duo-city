// Press and hold on a touch screen: shows a preview without adding a step to tapping.
export function createHold({ onHold, delay = 450, slop = 10, setTimer = setTimeout, clearTimer = clearTimeout }) {
  let timer = null;
  let from = null;
  let held = false; // The hold showed something, so the tap that ends it must not build.

  const cancel = () => {
    if (timer !== null) clearTimer(timer);
    timer = null;
    from = null;
  };

  return {
    down(target, x, y) {
      cancel();
      held = false;
      from = [x, y];
      timer = setTimer(() => {
        timer = null;
        held = onHold(target);
      }, delay);
    },
    // A finger that moves is scrolling the map.
    move(x, y) {
      if (from && Math.hypot(x - from[0], y - from[1]) > slop) cancel();
    },
    cancel,
    active: () => from !== null,
    // True once, for the click that follows a hold.
    swallowClick() {
      const swallow = held;
      held = false;
      return swallow;
    },
  };
}
