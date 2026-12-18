export function RobotBody({ body = '#ff5c35', highlight = '#ff9d7c', detail = '#dce8b6', winkable = false, reading }) {
  return <>
    <path d="M100 45 V26" /><circle cx="100" cy="21" r="8" fill={detail} />
    <rect x="49" y="49" width="112" height="109" rx="22" fill="#181818" />
    <rect x="42" y="43" width="112" height="109" rx="22" fill={body} />
    <path d="M47 57 Q51 44 67 44 H134 Q149 44 153 60 H65Z" fill={highlight} stroke="none" />
    <rect x="54" y="65" width="89" height="64" rx="16" fill="#f5f3ea" />
    <g className={reading ? 'notebook-eyes' : undefined} fill="#181818" stroke="none">
      <ellipse className={winkable ? 'coffee-wink-eye' : undefined} cx="80" cy="91" rx="5" ry="9" />
      <ellipse cx="117" cy="91" rx="5" ry="9" />
    </g>
    {reading === 'work' && <path d="M69 86h21v13H69Zm37 0h21v13h-21ZM90 90q8-5 16 0" strokeWidth="1.8" fill="none" />}
    {winkable && <path className="coffee-wink-line" d="M75 91 Q80 95 85 91" fill="none" strokeWidth="2.8" />}
    <path d="M89 107 Q99 117 109 107" fill="none" />
    <circle cx="73" cy="139" r="3" fill={detail} /><path d="M91 139 H122" />
  </>;
}

export default function RobotGuide({ courier = false, reading, guitar = false }) {
  const body = courier ? '#a89ce2' : '#ff5c35';
  const highlight = courier ? '#d7cef6' : '#ff9d7c';
  const detail = courier ? '#f6d28d' : '#dce8b6';
  return <svg className="robot-svg" viewBox="0 0 200 205" aria-hidden="true">
    <ellipse cx="100" cy="194" rx="46" ry="5" fill="#181818" opacity=".13" />
    <g className="robot-jump" stroke="#181818" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <g className="robot-front">
        <path d={reading ? 'M81 145 Q70 154 70 165 L65 179 M119 145 Q131 154 131 165 L136 179' : 'M81 145 V169 L72 183 M119 145 V169 L128 183'} fill="none" strokeWidth="6" />
        <rect x={reading ? 56 : 61} y="178" width="27" height="10" rx="4" fill="#f5f3ea" /><rect x={reading ? 120 : 118} y="178" width="27" height="10" rx="4" fill="#f5f3ea" />
        <g className="robot-rest-arms">
          <path d="M51 110 Q31 119 31 139" fill="none" strokeWidth="5" /><circle cx="31" cy="140" r="9" fill={detail} />
          <g className="robot-wave-arm"><path d="M149 110 Q169 119 169 139" fill="none" strokeWidth="5" /><circle cx="169" cy="140" r="9" fill={detail} /></g>
        </g>
        {reading ? <g className="notebook-robot-body"><RobotBody body={body} highlight={highlight} detail={detail} reading={reading} /></g>
          : <RobotBody body={body} highlight={highlight} detail={detail} />}
        {reading === 'study' && <g strokeWidth="2">
          <path d="M100 149q-16-12-35-10v29q19-2 35 10 16-12 35-10v-29q-19-2-35 10Z" fill="#cfc3f5" />
          <path d="M100 149v26m-30-30q14-1 25 7m10 0q12-8 25-7" fill="none" />
          <path d="M51 110Q28 128 69 159m80-49q22 18-17 49" fill="none" strokeWidth="5" />
          <circle cx="69" cy="159" r="7" fill={detail} /><circle cx="132" cy="159" r="7" fill={detail} />
        </g>}
        {guitar && <g className="notebook-guitar" strokeWidth="2">
          <g transform="rotate(-25 102 151)">
            <path d="M107 139h48v7h-48q4 11-7 18c-11 8-29 4-30-8-1-8 5-12 11-12 3-9 15-12 26-5Z" fill="#cfc3f5" />
            <circle cx="98" cy="148" r="4" fill="#181818" /><path d="M90 145h65m-65-2h65" fill="none" strokeWidth="1" />
          </g>
          <path d="M51 110q-10 30 41 46m57-46q9 6-8 19" fill="none" strokeWidth="5" />
          <circle cx="92" cy="156" r="6" fill={detail} /><circle cx="141" cy="129" r="6" fill={detail} />
        </g>}
      </g>
      <g className="robot-profile">
        <g className="robot-leg-one"><path d="M91 145 V171 L103 183" strokeWidth="6" fill="none" /><rect x="92" y="178" width="25" height="10" rx="4" fill="#f5f3ea" /></g>
        <path d="M99 107 Q119 118 119 139" strokeWidth="5" fill="none" /><path d="M93 44 L87 25" /><circle cx="85" cy="20" r="8" fill={detail} /><rect x="65" y="44" width="82" height="111" rx="22" fill="#181818" /><rect x="60" y="42" width="82" height="109" rx="22" fill={body} /><rect x="119" y="65" width="31" height="63" rx="12" fill="#f5f3ea" /><ellipse cx="138" cy="89" rx="4" ry="8" fill="#181818" stroke="none" /><path d="M138 109 q5 4 9 -1" fill="none" /><circle cx="83" cy="103" r="11" fill={highlight} />
        <g className="robot-leg-two"><path d="M107 145 V171 L119 183" fill="none" strokeWidth="6" /><rect x="108" y="178" width="26" height="10" rx="4" fill="#f5f3ea" /></g><path d="M84 112 Q67 121 67 140" strokeWidth="5" fill="none" /><circle cx="67" cy="140" r="9" fill={detail} />
      </g>
    </g>
  </svg>;
}
