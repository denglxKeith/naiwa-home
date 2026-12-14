// Hand-drawn, enamel-style controls.
const shapes = {
 pin:'<path stroke="none" fill="#719447" fill-rule="evenodd" d="M32 60C19 46 9 34 9 24a23 23 0 1146 0c0 10-10 22-23 36zm0-45a9 9 0 100 18 9 9 0 000-18"/>',
 star:`<path fill="#e59726" d="M25 9Q32-4 39 9l6 11 12 2q12 2 4 12l-9 9 1 12q1 11-9 6l-12-6-12 6Q9 66 11 55l1-12-9-9q-7-10 4-12l12-2Z"/>
 <path fill="#ffd642" stroke="none" d="M27 9q5-9 10 0l7 13 12 2q8 1 2 7L48 41l1 12q0 6-6 3l-11-6-11 6q-7 3-6-4l1-12L6 30q-4-5 2-6l13-2Z"/><path stroke="#fff8ad" d="m12 28 12-2 6-12" stroke-width="4"/>`,
 map:`<path d="M5 17 22 9l20 6 16-7 2 39-17 8-21-6-17 7Z" fill="#9bce93"/>
 <path d="m22 9 1 40 20 6-1-40Z" fill="#f8dfa2"/><path stroke="none" d="M7 33q14-7 24 3t27 0v9q-18 10-28 0T7 42Z" fill="#81c9dc"/>
 <path d="m13 24 5-3m-4 5 3 2M13 48q3-14 14-13" stroke-width="2.6" stroke-dasharray="3 5"/>
 <path d="M55 19q0 8-14 23Q27 27 27 19a14 14 0 0 1 28 0Z" fill="#f47849"/><circle cx="41" cy="19" r="5" fill="#fff4d7" stroke-width="2.5"/>`,
 book:`<path fill="#bf7441" d="M10 14q0-7 9-7h32q4 0 4 5v44H18q-8 0-8-7Z"/><path d="M10 48q0-6 8-6h36v15H17q-7 0-7-9Z" fill="#fff2ce"/>
 <path d="M10 49q0-7 8-7h36V9q0-4-5-4H17q-7 0-7 7Z" fill="#7fbf85"/>
 <path d="M19 7v34" stroke="#567448" stroke-width="3"/><path fill="#f07e48" d="M37 49h10v12l-5-3-5 3Z" stroke-width="2.6"/>
 <path d="m37 13 3.7 6.9 7.3 1.4-5.2 5.6.7 7.5-6.5-3.1-7 3.1 1-7.5-5.2-5.6 7.5-1.4Z" fill="#ffe172" stroke-width="2.7"/>`,
 sound:`<path fill="#f9b456" d="M5 25q0-4 5-4h9L32 10q5-3 5 3v38q0 5-5 3L19 43h-9q-5 0-5-4Z"/><path d="M18 23v18M46 22q9 10 0 20M53 14q15 18 0 36" stroke-width="4.7"/>`,
 mute:`<path fill="#b9b1a2" d="M5 25q0-4 5-4h9L32 10q5-3 5 3v38q0 5-5 3L19 43h-9q-5 0-5-4Z"/><path d="m45 24 14 16m0-16L45 40" stroke-width="5"/>`,
 mouse:'<rect x="13" y="3" width="38" height="57" rx="19" stroke-width="5" stroke="#fff9e9"/><path d="M32 14v10" stroke="#fff9e9" stroke-width="5"/>',
 close:'<path d="m16 16 32 32m0-32L16 48" stroke-width="8"/>',
 check:'<path d="m12 34 14 13 27-31" stroke-width="9" stroke="#fffbe4"/>',
 crown:'<path fill="#ffbf24" d="m10 49-6-31 16 10 12-19 12 19 16-10-6 31Z"/><path d="M10 43h44v9H10Z" fill="#ffdd51"/><path d="m32 25 5 7-5 6-5-6Z" fill="#f75d44" stroke-width="2.4"/>',
 jump:'<path d="M32 44V9M16 24 32 8l16 16M18 50q-11 3-8 6c4 6 40 6 44 0q3-3-8-6" stroke-width="6"/>',
 shine:'<path d="M29 5C32 23 33 26 51 32 34 37 32 40 29 58 24 40 21 37 6 32 21 27 24 24 29 5Z" fill="#ffda40" stroke="white" stroke-width="4"/><path fill="white" stroke="none" d="M51 1q1 10 10 11-9 2-10 12-2-10-10-12 8-1 10-11M10 43q1 6 7 7-6 1-7 7-1-6-7-7 6-1 7-7"/>',
 door:'<path d="M12 53V27a20 20 0 0140 0v26Zm5 0h30M39 32h2" stroke="#fff5dc" stroke-width="5"/>',
 shoe:'<g fill="#fff7df" stroke="none"><ellipse cx="18" cy="24" rx="10" ry="17" transform="rotate(-17 18 24)"/><ellipse cx="24" cy="49" rx="8" ry="6" transform="rotate(-17 24 49)"/><ellipse cx="46" cy="17" rx="9" ry="15" transform="rotate(17 46 17)"/><ellipse cx="40" cy="40" rx="7" ry="6" transform="rotate(17 40 40)"/></g>'
};
export function icon(id){return `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false" fill="none" stroke="#704424" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.7">${shapes[id]||''}</svg>`}
