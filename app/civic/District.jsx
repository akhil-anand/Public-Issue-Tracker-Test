export default function District(){
  return <svg className="district" aria-hidden="true" viewBox="0 0 450 226">
    <circle cx="300" cy="99" r="83" fill="#fff1b7"/>
    <path fill="#fffaf9" d="M24 73q1-19 23-17 18-38 44 0 26-2 26 17zm286-34q0-13 16-12 12-24 32 0 22-2 22 12z"/>
    <path fill="#b3d89e" d="M0 205Q118 90 219 159T450 114V226H0"/>
    <g stroke="#254b42" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
      <path d="M80 201V90h83v111" fill="#ffbf76"/>
      <path d="M73 90h98V78H73Z" fill="#fff8e0"/>
      <path d="M258 201V54h80v147" fill="#9fcfd1"/>
      <path d="M277 54V40h39v14" fill="#fff5d3"/>
      {[95,130,272,304].map(x=><g key={x}>{[105,137,169].map(y=><rect key={y} x={x} y={y-(x>200?30:0)} width="17" height="20" rx="2" fill="#fffae3"/>)}</g>)}
      <path fill="#fff8e0" d="M147 201v-66l64-48 63 48v66Z"/>
      <path fill="#e87591" d="M135 136l76-60 76 60-9 10-67-51-67 51Z"/>
      <path fill="#669f88" d="M194 201v-40a17 17 0 0 1 34 0v40"/>
      <circle cx="211" cy="121" r="9" fill="#ffd879"/>
      {[55,347,390].map((x,i)=><g key={x}>
        <ellipse cx={x} cy={i===1?142:156} rx="25" ry={i===1?46:32} fill={i===1?"#64a787":"#aed77e"}/>
        <path d={`M${x} 200v-49m0 23-11-12`} fill="none"/>
      </g>)}
      <path d="M30 201h382"/>
    </g>
    <g className="marker"><path fill="#b52e5e" d="M211 72s-27-27-27-42a27 27 0 0 1 54 0c0 15-27 42-27 42"/>
      <circle cx="211" cy="30" r="11" fill="white"/></g>
  </svg>
}
