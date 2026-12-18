'use client';
import { useEffect, useRef } from 'react';
import { RobotBody } from './RobotGuide';
import { coffeePose, coffeeSeatedOffset } from '../../utils/coffeePose';

export default function CoffeeScene({ active }) {
  const svg = useRef(null);
  useEffect(() => {
    const root = svg.current;
    if (!root || !active) return;
    const torso = root.querySelector('.coffee-torso');
    const legs = root.querySelector('.coffee-legs');
    const cup = root.querySelector('.coffee-cup');
    const arm = root.querySelector('.coffee-arm');
    const hand = root.querySelector('.coffee-hand');
    const eye = root.querySelector('.coffee-wink-eye');
    const wink = root.querySelector('.coffee-wink-line');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function draw(time) {
      const pose = coffeePose(time);
      const { pivot, lean, leftHip, rightHip, shoulder, elbow } = pose;
      torso.setAttribute('transform', `rotate(${lean} ${pivot.x} ${pivot.y})`);
      // Follow the hips while keeping the shoes planted on the chair.
      legs.setAttribute('d', `M${leftHip.x} ${leftHip.y} Q82 158 98 161 L98 183 M${rightHip.x} ${rightHip.y} Q132 159 146 160 L150 181`);
      arm.setAttribute('d', `M${shoulder.x} ${shoulder.y} L${elbow.x} ${elbow.y} L${pose.hand.x} ${pose.hand.y}`);
      hand.setAttribute('cx', pose.hand.x);
      hand.setAttribute('cy', pose.hand.y);
      cup.setAttribute('transform', `translate(${pose.cup.x} ${pose.cup.y})`);
      eye.style.opacity = pose.wink ? '0' : '1';
      wink.style.opacity = pose.wink ? '1' : '0';
    }

    const start = performance.now();
    let frame;
    function tick(now) {
      const time = now - start;
      draw(time);
      if (time < 3300) frame = requestAnimationFrame(tick);
    }
    if (reduced) draw(3300);
    else frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      draw(0);
    };
  }, [active]);
  return <svg ref={svg} viewBox="0 0 340 241" xmlns="http://www.w3.org/2000/svg">
<ellipse cx="164" cy="233" rx="148" ry="6" fill="#181818" opacity=".10"/>
<g stroke="#181818" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">

<path d="M48 200 L43 230 Q43 234 49 232 L60 202 M159 200 L168 230 Q170 234 175 230 L171 199" fill="#bc8858"/>
<path d="M40 150 L34 70 Q31 39 57 29 Q95 16 145 29 Q169 33 176 61 L182 153 Z" fill="#426e89"/>
<path d="M44 69 Q44 45 66 40 Q111 29 149 40" fill="none" stroke="#6e98ad" strokeWidth="4"/>
<path d="M48 143 Q54 126 78 127 L150 128 Q169 129 175 147 L172 191 Q169 208 150 210 H66 Q48 208 44 192 Z" fill="#31566e"/>
<rect x="54" y="140" width="117" height="37" rx="15" fill="#527f9a"/>
<path d="M57 170 H163" fill="none" stroke="#34566e"/>
<rect x="29" y="124" width="34" height="74" rx="16" fill="#48758e"/>
<path d="M37 139 Q39 130 46 130" stroke="#769eb1" fill="none"/>
<rect x="163" y="124" width="34" height="74" rx="16" fill="#48758e"/>
<path d="M171 139 Q173 130 180 130" stroke="#769eb1" fill="none"/>

<g transform="translate(-18 0)"><path d="M222 170 L213 230 Q212 234 218 232 L233 171 M268 174 L269 218 Q269 222 275 219 L278 174 M304 170 L315 230 Q317 234 322 231 L315 169" fill="#bc8858"/>
<ellipse cx="268" cy="164" rx="61" ry="18" fill="#b37a48"/>
<ellipse cx="268" cy="157" rx="61" ry="17" fill="#d7a675"/>
<path d="M223 157 Q254 144 304 155" fill="none" stroke="#c18c5d"/></g>
</g>

<g className="coffee-seated" transform={`translate(${coffeeSeatedOffset.x} ${coffeeSeatedOffset.y})`} stroke="#181818" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
<path className="coffee-legs" d="M81 145 Q82 158 98 161 L98 183 M119 145 Q132 159 146 160 L150 181" fill="none" strokeWidth="6"/>
<rect x="89" y="178" width="27" height="10" rx="4" fill="#f5f3ea"/><rect x="141" y="176" width="27" height="10" rx="4" fill="#f5f3ea"/>
<g className="coffee-torso"><path d="M51 110 Q32 121 36 142" fill="none" strokeWidth="5"/><circle cx="36" cy="143" r="9" fill="#dce8b6"/>
<RobotBody winkable />
</g>
</g>
<g className="coffee-reach" stroke="#181818" strokeLinecap="round" strokeLinejoin="round"><path className="coffee-arm" d="M159 103 Q177 115 177 141" strokeWidth="5" fill="none"/></g>
<g className="coffee-cup" transform="translate(228 141)" stroke="#181818" strokeWidth="2.5" strokeLinejoin="round">
<path d="M-13 -7 C-29 -13 -29 13 -13 9 L-13 4 C-22 8 -23 -5 -13 -2 Z" fill="#f5f3ea"/>
<path d="M-15 -13 H15 L12 11 Q0 19 -12 11 Z" fill="#f5f3ea"/><ellipse cy="-13" rx="15" ry="4" fill="#795037"/>
<path d="M0 -3 V8 M-5 0 L5 5 M5 0 L-5 5" stroke="#ff5c35" strokeWidth="2" strokeLinecap="round"/>
<g><path className="steam" d="M-7 -23 Q-13 -30 -7 -37"/><path className="steam" d="M0 -23 Q7 -31 0 -40"/><path className="steam" d="M8 -23 Q14 -30 8 -36"/></g></g>
<circle className="coffee-hand"  cx="177" cy="141" r="7" stroke="#181818" strokeWidth="2.5" fill="#dce8b6"/></svg>;
}
