"""Generate the v18 camera over the last shipped thread bundle (including post-v13 changes).
Run from the repo root. Keep the v16 baseline pinned to avoid dropping newer page work.
"""
from pathlib import Path
from subprocess import check_output

base = 'f6b6e0b'
bundle = Path('assets/looks/thread/thread.js')
page = Path('index.html')
js = check_output(['git', 'show', f'{base}:{bundle}'], text=True)
html = page.read_text()

def patch(old, new):
    global js
    assert js.count(old) == 1, old
    js = js.replace(old, new)

patch('رشته, v16', 'رشته, v18')
patch('   v16:', '   v18: follow the seed from hand to soil and into the first story frame on every screen.\n   v16:')
# Keep the real section anchor for navigation, and measure the animation
# from the top of the figure after all of the mobile copy (including line wraps).
patch('if(a||(s.zone.h=', """
if(et<1024){
  const copyHeight = Math.max(0, s.zone.y - ne.offsetHeight + 20);
  s.top += copyHeight;
  s.h -= copyHeight;
  s.zone.y = ne.offsetHeight + 16;
}
if(a||(s.zone.h=""")
# Resolve yaw before the camera so the seed position and the drawing use the same frame.
patch('if(zs(n,s),Xt<1', 'if(Xt<1')
patch('+s.yaw,d=`translate3d(', '+s.yaw;zs(n,s,r);const d=`translate3d(')
patch('function zs(t,e){', '\n' + Path('tools/seed-focus.js').read_text() + '''
function zs(t,e,yaw){
  if (!h?.dive?.pinned || t >= h.dive.F1 || e.q <= .29) {
    if (closeup && closeup.style.opacity !== '0') closeup.style.opacity = '0';
    if (T.tale[0]?.style.translate) T.tale[0].style.translate = '';
  }
''')
start = js.index('if(n<1){const B=Mt,k=e.pl;')
end = js.index('else{g=1,p=0,c=1-r', start)
js = js[:start] + '''
  if (n < 1 && e.q > .29) {
    e.g = 0;
    seedCamera(e, t, n, yaw);
    T.wr.dvf = null;
    return;
  }
  if(n<1){g=p=c=0}
  ''' + js[end:]
patch('return h.side&&a&&a.pinned?[t,o,n,n,a.F1+a.L*te/Ye*.4]', 'return a&&a.pinned?[t,o,n,n,a.F1+a.L*te/Ye*.25]')
patch('[5400,t=>W(t,Math.sin(t*Math.PI/2),.35)],[550,()=>1],[2700,', '[3900,t=>W(t,Math.sin(t*Math.PI/2),.35)],[180,()=>1],[1950,')
patch('if(G.matches){j.done=!0,rt.key="",bt=!0,it();return}', 'if(G.matches){j.done=!0,rt.key="",bt=!0,it();if(h.dive)scrollTo({top:h.dive.top,behavior:"instant"});return}')
patch('Re=G.matches,ae()', 'Re=G.matches,G.matches&&en(),ae()')
assert 'thread.js?v=16' in html or 'thread.js?v=18' in html
if bundle.read_text() != js and check_output(['git', 'diff', 'HEAD', '--', str(bundle)]):
    raise SystemExit('Check local changes in thread.js before regenerating')
bundle.write_text(js)
mobile = """/* v18: read the entire summary, then plant. Keep the standing figure behind the copy. */
@media (max-width:1023.98px){
  #together .fz{order:0}
  .art .plant-ask{width:max-content;max-width:calc(100vw - 24px)}
  .plant-ask .btn{min-height:60px;padding:12px clamp(14px,5vw,32px);max-width:100%;font-size:clamp(.875rem,4.35vw,1.125rem);line-height:1.55;white-space:normal}
  .js #together .fz{min-height:135svh}
  .js #together .st-text::before{background:linear-gradient(180deg,transparent,var(--canvas) 40px,var(--canvas) calc(100% - 24px),transparent)}
}
"""
start = html.find('/* v18: read the entire summary')
end = html.index('/* «رشته» v17:')
html = html[:start if start >= 0 else end] + mobile + html[end:]
page.write_text(html.replace('thread.js?v=16', 'thread.js?v=18'))
