import { earthRadius, fields, profiles } from './tools-model.js';

// The surrounding text supplies exact values and each figure has a concise
// screen-reader equivalent. All dynamic coordinates come from validated numbers.
const svg = (kind, viewBox, label, body) =>
  `<svg class="tool-plot tool-${kind}" viewBox="${viewBox}" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;

export const numberText = (value, precision = 1) =>
  value.toLocaleString('en-GB', {maximumFractionDigits: precision});

export const dollars = value =>
  '$' + value.toLocaleString('en-GB', {minimumFractionDigits: Number.isInteger(value) ? 0 : 2, maximumFractionDigits: 2});

function axisPrice(total) {
  const [scale, suffix] = total >= 1e6 ? [1e6, 'm'] : total >= 1000 ? [1000, 'k'] : [1, ''];
  return '$' + numberText(total / scale, 2) + suffix;
}

export function costPlot({mass, included, base, rate}, result) {
  const max = fields.mass.max;
  const peak = base + (max - included) * rate;
  const x = m => 81 + m * 343 / max;
  const y = p => 194 - p * 173 / peak;
  const currentX = x(mass), currentY = y(result.total);
  const line = `M81 ${y(base)} H${x(included)} L424 21`;
  const alt = rate && included < max
    ? `Launch price stays at ${dollars(base)} through ${included} kg, then rises by ${dollars(rate)} per kg. The marker shows ${mass} kg.`
    : `Launch price stays at ${dollars(base)} for the full mass range.`;
  return svg('price', '0 0 450 236', alt, `
    <defs>
      <linearGradient id="tp-fill" x2="0" y2="1">
        <stop stop-color="currentColor" stop-opacity=".22"/>
        <stop offset="1" stop-color="currentColor" stop-opacity=".025"/>
      </linearGradient>
    </defs>
    <g class="tool-axis">
      ${[0, 0.5, 1].map(k => `
        <path stroke="#b5c4d9" stroke-dasharray="${k ? '4 5' : 'none'}" d="M81 ${y(peak*k)} H424"/>
        <text x="70" y="${y(peak*k)+5}" text-anchor="end">${axisPrice(peak*k)}</text>
      `).join('')}
      ${[0, 50, 150, 300].map(m => `
        <path d="M${x(m)} 194v6" stroke="#8e9db5"/>
        <text x="${x(m)}" y="223" text-anchor="${m === max ? 'end' : 'middle'}">${m}${m === max ? ' kg' : ''}</text>
      `).join('')}
    </g>
    <path d="${line} V194 H81Z" fill="url(#tp-fill)"/>
    <path d="${line}" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M${currentX} ${currentY} V194" stroke="currentColor" stroke-dasharray="3 3" stroke-width="1.5"/>
    <circle cx="${currentX}" cy="${currentY}" r="13" fill="currentColor" opacity=".14"/>
    <circle cx="${currentX}" cy="${currentY}" r="7" fill="currentColor" stroke="#fff" stroke-width="2.5"/>
  `);
}

export function fitPlot({profile, width, depth, height}, result) {
  const {diagonal, diameter, status} = result;
  const rows = profiles[profile];
  const maxHeight = rows.at(-1)[0];
  const scale = Math.min(202 / Math.max(maxHeight, height), 208 / Math.max(diagonal, rows[0][1]));
  const side = (sign, offset) => rows.map(([z, d]) =>
    [sign * (d*scale/2 + offset), -z*scale - offset*z/maxHeight].join(' '));
  const boundary = offset => 'M' + [...side(-1, offset), ...side(1, offset).reverse()].join(' L') + 'Z';
  const sideWidth = diagonal * scale;
  const sideHeight = height * scale;
  const topScale = 185 / Math.max(diagonal, diameter || rows[0][1]);
  const topW = width * topScale, topD = depth * topScale;
  const accent = status === 'within' ? 'currentColor' : '#b43916';
  const topView = diameter === null
    ? `<text class="tool-axis" x="0" y="0">Above the tip</text>`
    : `<circle r="${diameter*topScale/2}" stroke="#314760" stroke-width="1.5" stroke-dasharray="5 3" fill="#ffffff"/>
       <g stroke="#b5c4d9" fill="none"><path d="M-101 0H101M0 -101V101"/></g>
       <rect x="${-topW/2}" y="${-topD/2}" width="${topW}" height="${topD}" fill="${accent}" fill-opacity=".14" stroke="${accent}" stroke-width="1.8"/>
       <path d="M${-topW/2} ${topD/2} L${topW/2} ${-topD/2}" stroke="${accent}" stroke-width="1.8"/>
       <g fill="${accent}">
         <circle cx="${-topW/2}" cy="${topD/2}" r="3.5"/><circle cx="${topW/2}" cy="${-topD/2}" r="3.5"/>
       </g>`;
  const alt = diameter === null
    ? 'The top of the box extends beyond the modelled fairing.'
    : `A section through the corners and a top view compare the ${numberText(diagonal)} mm diagonal with ${numberText(diameter)} mm of available diameter.`;
  return svg('fairing', '0 0 450 272', alt, `
    <defs>
      <linearGradient id="tf-shell">
        <stop stop-color="#8998ad"/><stop offset=".18" stop-color="#fff"/>
        <stop offset=".82" stop-color="#c8d4e1"/><stop offset="1" stop-color="#6e829a"/>
      </linearGradient>
      <pattern id="tf-tile" width="6" height="6" patternUnits="userSpaceOnUse">
        <path d="M-1 1L1 -1M0 6L6 0M5 7L7 5" stroke="${accent}" opacity=".28"/>
      </pattern>
    </defs>
    <g transform="translate(114 231)">
      <path d="${boundary(8)}" fill="url(#tf-shell)" stroke="#687d9a" stroke-width="1"/>
      <path d="${boundary(0)}" fill="#fff" stroke="#314760" stroke-width="1.5" stroke-dasharray="5 3"/>
      <path d="M0 0 V${-maxHeight*scale-7}" stroke="#b5c4d9"/>
      <rect x="${-sideWidth/2}" y="${-sideHeight}" width="${sideWidth}" height="${sideHeight}" fill="${accent}" fill-opacity=".14" stroke="${accent}" stroke-width="1.8"/>
      <rect x="${-sideWidth/2}" y="${-sideHeight}" width="${sideWidth}" height="${sideHeight}" fill="url(#tf-tile)"/>
      <circle cx="${-sideWidth/2}" cy="${-sideHeight}" r="3.5" fill="${accent}"/>
      <circle cx="${sideWidth/2}" cy="${-sideHeight}" r="3.5" fill="${accent}"/>
    </g>
    <g text-anchor="middle">
      <g transform="translate(337 128)">${topView}</g>
      <text class="tool-axis" x="114" y="261">Across corners</text>
      <text class="tool-axis" x="337" y="261">From above</text>
    </g>
  `);
}

export function orbitPlot({radius, period}) {
  const angle = 2 * Math.PI * 3600 / period;
  const degrees = angle * 180 / Math.PI;
  const ring = 113;
  const globe = earthRadius / radius * ring;
  const endX = ring * Math.sin(angle), endY = -ring * Math.cos(angle);
  const label = `In one hour a satellite travels ${numberText(degrees)} degrees around Earth. The orbit and Earth are drawn to scale.`;
  return svg('orbit', '0 0 450 264', label, `
    <defs>
      <radialGradient id="to-globe" cx=".28" cy=".17" r=".86">
        <stop stop-color="#ebf5ff"/><stop offset=".65" stop-color="#cbdcf4"/><stop offset="1" stop-color="#90add6"/>
      </radialGradient>
    </defs>
    <g transform="translate(134 132)">
      <circle r="${ring}" fill="none" stroke="#a5b5cb" stroke-width="1.6" stroke-dasharray="5 4"/>
      <g transform="rotate(23) scale(${globe/100})">
        <circle r="100" fill="url(#to-globe)"/>
        <g fill="none" stroke="#fff" stroke-width="1.4" opacity=".82">
          <path d="M-100 0H100M0 -100V100"/>
          ${[.34,.64,.87].map(c => `
            <ellipse rx="${100*c}" ry="100"/>
            <path d="M${-100*Math.sqrt(1-c*c)} ${-100*c} h${200*Math.sqrt(1-c*c)} M${-100*Math.sqrt(1-c*c)} ${100*c} h${200*Math.sqrt(1-c*c)}"/>
          `).join('')}
        </g>
      </g>
      <path d="M0 -113 V0 L${endX} ${endY}" fill="none" stroke="#415d80" stroke-width="1.4" stroke-dasharray="4 3"/>
      <path d="M0 0 V-113 A113 113 0 ${angle > Math.PI ? 1 : 0} 1 ${endX} ${endY}Z" fill="currentColor" fill-opacity=".1"/>
      <path d="M0 -113 A113 113 0 ${angle > Math.PI ? 1 : 0} 1 ${endX} ${endY}" stroke="currentColor" stroke-linecap="round" stroke-width="4" fill="none"/>
      <circle cy="-113" r="4" fill="white" stroke="currentColor" stroke-width="2"/>
      <circle cx="${endX}" cy="${endY}" r="7" stroke="white" stroke-width="2" fill="currentColor"/>
    </g>
    <g text-anchor="middle">
      <text x="350" y="134" class="tool-degrees" fill="currentColor">${numberText(degrees)}°</text>
      <text x="350" y="163" class="tool-axis">in one hour</text>
    </g>
  `);
}
