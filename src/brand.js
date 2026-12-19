// The satellite's panels pass through the open sides of the O.
// The small cut leaves more air around the panels at 16 and 32 pixels.
export function symbol(orbit,craft,compact=false){
  const arcs=compact
    ? 'M7.65 32A46 46 0 0 1 92.35 32H74A30 30 0 0 0 26 32ZM7.65 68A46 46 0 0 0 92.35 68H74A30 30 0 0 1 26 68Z'
    : 'M6.87 34A46 46 0 0 1 93.13 34H77.13A31.5 31.5 0 0 0 22.87 34ZM6.87 66A46 46 0 0 0 93.13 66H77.13A31.5 31.5 0 0 1 22.87 66Z';
  const gap=compact?8:6;
  return `<g transform="rotate(-36 50 50)" fill="${craft}">
    <path fill="${orbit}" d="${arcs}"/>
    <rect x="-4" y="41" width="${42-gap}" height="18" rx="1.5"/>
    <rect x="38" y="35" width="24" height="30" rx="1.5"/>
    <rect x="${62+gap}" y="41" width="${42-gap}" height="18" rx="1.5"/>
  </g>`;
}

export const brand=`<a href="/" class="brand" aria-label="Over the UK home"><svg width="34" height="34" viewBox="0 0 100 100" aria-hidden="true">${symbol('var(--blue)','currentColor')}</svg>Over the UK</a>`;

export function iconSvg(content,viewBox='0 0 100 100'){
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="512" height="512">${content}</svg>`;
}

export const favicon=iconSvg(`<style>@media (prefers-color-scheme:dark){g{fill:white}path{fill:#a4e5ff}}</style>${symbol('#1159af','#102743',true)}`);
