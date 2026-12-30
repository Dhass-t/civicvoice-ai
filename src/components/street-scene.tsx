// Small decorative street illustration. No remote image requests.
export function StreetScene() {
  return <svg className="street-scene" aria-hidden="true" viewBox="0 0 480 300" fill="none">
    <rect width="480" height="300" fill="#d7efe6"/>
    <circle cx="344" cy="95" r="57" fill="#ffbd66"/>
    <path d="M0 157h49v-35h49v21h28v-38h52v34h35v-24h60v47h35v-31h78v24h94v100H0" fill="#91cbb8"/>
    <path d="M321 212l6-126h31l6 126" fill="#fff7df"/>
    <path d="M325 121h35l1 25h-37zm-2 52h39l1 27h-41zM320 82h45v9h-45zm6-23 16-11 17 11z" fill="#c44931"/>
    <path d="M330 61h25v21h-25z" fill="#18384a"/>
    <path d="M337 66h11v11h-11z" fill="#ffdf92"/>
    <path d="M0 202h480v98H0" fill="#64b9a9"/>
    <path d="M0 213h480v59H0" fill="#fff0c8"/>
    <path d="M0 245h480v55H0" fill="#25455a"/>
    <path d="M0 273h480" stroke="#faf7de" strokeWidth="4" strokeDasharray="48 30"/>
    <path d="M0 171h129v60H0" fill="#f1a162"/>
    <path d="M0 161h129v12H0m20 14h22v24H20zm43 0h22v44H63z" fill="#245466"/>
    {[98, 408].map(x => <g key={x} transform={`translate(${x},0)`}>
      <path d="M0 229v-93" stroke="#12394a" strokeWidth="9"/>
      <path d="M0 204l23-34" stroke="#12394a" strokeWidth="5"/>
      <circle cy="135" r="44" fill="#147a68"/><circle cx="28" cy="154" r="29" fill="#319980"/>
      <circle cx="-19" cy="157" r="32" fill="#0a5d56"/>
    </g>)}
    <path d="M193 235V90q0-23 23-23h31" stroke="#14263d" strokeWidth="9"/>
    <path d="M228 82h42l48 148H180z" fill="#fff5b1" opacity=".52"/>
    <path d="M223 83q25-38 52 0zM178 237h30v-9h-30z" fill="#14263d"/>
    <path d="M236 84h27" stroke="#ffc35d" strokeWidth="6" strokeLinecap="round"/>
    <path d="M137 43q10-2 16 7 6-9 16-7m-78 28q7 0 11 6 4-6 11-6" stroke="#265569" strokeWidth="3" strokeLinecap="round"/>
  </svg>;
}
