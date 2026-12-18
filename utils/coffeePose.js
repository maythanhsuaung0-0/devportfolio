const pivot = { x: 102, y: 145 };
export const coffeeSeatedOffset = { x: 10, y: -7 };
const armLength = 24;
const handleOffset = 23;
const tableCup = { x: 228, y: 141 };
const heldCup = { x: 201, y: 116 };

const mix = (start, end, amount) => start + (end - start) * amount;
function ease(progress) {
  const t = Math.max(0, Math.min(1, progress));
  return t * t * (3 - 2 * t);
}

export function coffeePose(time) {
  const reach = ease((time - 1000) / 700);
  const lift = ease((time - 1850) / 800);
  const grasped = time >= 1700;
  const lean = 24 * reach * (1 - lift);
  const angle = lean * Math.PI / 180;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  function rotate(x, y) {
    return {
      x: pivot.x + (x - pivot.x) * cos - (y - pivot.y) * sin,
      y: pivot.y + (x - pivot.x) * sin + (y - pivot.y) * cos,
    };
  }

  const shoulder = rotate(149, 110);
  shoulder.x += coffeeSeatedOffset.x;
  shoulder.y += coffeeSeatedOffset.y;
  const cupX = mix(tableCup.x, heldCup.x, lift);
  const cupY = mix(tableCup.y, heldCup.y, lift) - 7 * Math.sin(Math.PI * lift);
  const targetX = mix(shoulder.x + 11, cupX - handleOffset, reach);
  const targetY = mix(shoulder.y + 30, cupY, reach);
  const dx = targetX - shoulder.x;
  const dy = targetY - shoulder.y;
  const distance = Math.hypot(dx, dy);
  const ux = distance ? dx / distance : 1;
  const uy = distance ? dy / distance : 0;
  const span = Math.min(distance, 2 * armLength - 0.1);
  const half = span / 2;
  const bend = Math.sqrt(armLength ** 2 - half ** 2);
  const elbow = {
    x: shoulder.x + ux * half - uy * bend,
    y: shoulder.y + uy * half + ux * bend,
  };
  const hand = { x: shoulder.x + ux * span, y: shoulder.y + uy * span };

  return {
    pivot, lean, shoulder, elbow, hand,
    leftHip: rotate(81, 145),
    rightHip: rotate(119, 145),
    cup: grasped ? { x: hand.x + handleOffset, y: hand.y } : tableCup,
    wink: time >= 2800 && time < 3270,
  };
}
