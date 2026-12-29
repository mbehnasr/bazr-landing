// Camera for the transition from #together to #inside. Runs inside the thread renderer.
// H = smoothstep, W = lerp, st = world-to-canvas projection, os = the original vector seed.
let closeup;
function seedSprite() {
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 512;
  sprite.setAttribute('aria-hidden', 'true');
  sprite.className = 'seed-focus';
  sprite.style.cssText = 'position:fixed;top:0;left:0;pointer-events:none;transform-origin:0 0;width:512px;height:512px';
  const ctx = sprite.getContext('2d');
  ctx.globalAlpha = .8;
  ctx.drawImage(q.glow, 0, 0, 512, 512);
  ctx.globalAlpha = 1;
  os(ctx, 256, 256, 152);
  T.sky.after(sprite);
  return sprite;
}

function seedCamera(state, scroll, entry, yaw) {
  const placement = state.pl;
  const gesture = state.q;
  const dive = h.dive;
  const follow = H(.29, .62, gesture);
  const push = H(.49, .96, gesture);
  const descend = H(0, 1, entry);
  const focus = Math.max(follow, descend);
  const shade = W(.90 * push, 1, H(0, .73, entry));
  const iris = W(.56 * push, 1, H(0, .76, entry));
  const zoom = 1 + .95 * follow + 1.65 * push + 1.4 * descend;
  const seed = Fo(state);
  // Project exactly the point in the palm that the wire renderer will draw,
  // including the shift as the person kneels and the visitor's rotation.
  const cam = Gn(X.width, X.height, state.t, state.cage, yaw, state.pose.shift, Ht * H(.37, 1, gesture));
  const [u, v, depth] = st(cam, ...seed.p);
  const size = Math.max(zn * depth, 6 * ct);
  const sx = u * placement.s / ct;
  const sy = (v - seed.base * size * .25) * placement.s / ct;
  const cx = W(placement.x + sx, et * .5, focus);
  const cy = W(placement.y + sy, A * W(.51, .435, Math.max(push, descend)), focus);
  placement.x = cx - sx * zoom;
  placement.y = cy - sy * zoom;
  placement.s *= zoom;
  placement.o *= (1 - .76 * push) * (1 - H(0, .65, entry));

  // Keep the tiny seed crisp while the soil and hand recede behind it.
  if (!closeup) closeup = seedSprite();
  const reveal = H(.45, .59, gesture);
  const diameter = W(size * placement.s / ct, Math.min(154, et * .27, A * .19), Math.max(.46 * push, descend));
  const scale = diameter / 152;
  closeup.style.transform = `translate3d(${cx - 256 * scale}px,${cy - 256 * scale}px,0) scale(${scale})`;
  closeup.style.opacity = (reveal * (1 - H(.76, 1, entry))).toFixed(3);
  const radius = Math.hypot(et, A) * (1 - iris) ** 2;
  const words = 1 - H(.34, .58, gesture);
  const section = h.story[4].el;
  section.style.setProperty('--dvf', words.toFixed(3));
  const first = T.tale[0];
  // Hold the opening illustration in place while its sticky container arrives.
  first.style.translate = entry > .45 ? `0 ${scroll - dive.F1}px` : '';
  tn(shade, 0, { mask: [cx, cy, 0, radius], dark: shade, tl: H(.1, .73, shade) }, -1, state.g);
  Qo(entry >= .72 ? 0 : -1);
  Jo(-1, -1, 1);
}
