// The arcs line up with the aerial signal drawn in the underlying Sputnik art.
// The second plate shows a stylised Black Arrow in the colours of the archive
// drawing. Both are illustrations, neither is a measured trajectory.
export const historyPlate=`<figure class="st-plate">
  <div class="st-poster" data-uk="false">
    <div class="st-beacon">
      <img src="/art/stories/sputnik.svg" width="720" height="610" alt="Illustration of Sputnik 1’s silver sphere and four aerials above Earth" loading="lazy">
      <svg class="st-waves" viewBox="0 0 720 610" aria-hidden="true" fill="none" stroke="#a5ebff" stroke-width="3.5" stroke-linecap="round">
        <path d="M147 121Q91 168 111 243"/><path d="M116 98Q44 160 75 253"/><path d="M83 76Q0 156 37 263"/>
      </svg>
    </div>
    <svg class="st-arrow-plate" viewBox="0 0 720 610" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="st-dawn" x1=".9" y1="0" x2=".1" y2="1">
          <stop stop-color="#06182e"/><stop offset=".34" stop-color="#104d89"/>
          <stop offset=".78" stop-color="#91d6f1"/><stop offset="1" stop-color="#ffe3a9"/>
        </linearGradient>
        <linearGradient id="st-shell">
          <stop stop-color="#b3d6e9"/><stop offset=".14" stop-color="#f9fbfe"/>
          <stop offset=".42" stop-color="#fff"/><stop offset=".53" stop-color="#dbe6ec"/>
          <stop offset=".68" stop-color="#8fa4b6"/><stop offset=".92" stop-color="#55647b"/>
          <stop offset="1" stop-color="#badfe9"/>
        </linearGradient>
        <linearGradient id="st-nose">
          <stop stop-color="#ff973e"/><stop offset=".2" stop-color="#ffc67b"/><stop offset=".4" stop-color="#fa8122"/>
          <stop offset=".58" stop-color="#d3380f"/><stop offset=".94" stop-color="#611e19"/><stop offset="1" stop-color="#bf6134"/>
        </linearGradient>
        <linearGradient id="st-wrap">
          <stop stop-color="#324866"/><stop offset=".2" stop-color="#4b5b69"/>
          <stop offset=".48" stop-color="#0a1521"/><stop offset=".9" stop-color="#040d15"/><stop offset="1" stop-color="#33506a"/>
        </linearGradient>
        <linearGradient id="st-fire" x2="0" y2="1">
          <stop stop-color="#fffdf8"/><stop offset=".22" stop-color="#ffdc88"/><stop offset=".6" stop-color="#fdfcff" stop-opacity=".65"/><stop offset="1" stop-color="#fffff5" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <rect width="720" height="610" fill="url(#st-dawn)"/>
      <g fill="#f9feff">
        <path opacity=".19" d="M-21 269L114 237L78 253L294 208L119 258L146 259L-28 324Z M22 286L188 244L163 257Z M720 163L605 209L678 190L570 225L720 203Z"/>
        <path opacity=".49" d="M-23 359L138 315L115 329L290 292L113 342L176 332L0 389Z M496 438L720 383V423L394 477L490 449L456 453Z"/>
        <path opacity=".26" d="M720 411L231 513L490 473L431 494L686 449L508 489L717 472Z M0 433L223 372L202 389L230 385L0 453Z"/>
        <path opacity=".72" d="M720 504L420 556L552 524L248 585L315 580L220 609H720Z"/>
      </g>
      <g class="st-ascent">
        <g transform="translate(491 78) rotate(32)">
          <path d="M-24 385L-67 661H65L25 385Z" fill="url(#st-fire)" opacity=".58"/>
          <path d="M-23 399L-26 521L-12 491L-9 547L9 553L17 486L26 535L24 400Z" fill="url(#st-fire)"/>
          <path d="M-22 109V54Q-22 22 0 0Q22 22 22 54V109Z" fill="url(#st-nose)"/>
          <path d="M-22 109H22V208L32 221V367L23 383H-23L-32 367V221L-22 208Z" fill="url(#st-shell)"/>
          <path d="M-22 108H22V126H-22ZM-22 199H22V209L32 221V239H-32V221L-22 209ZM-32 356H32V373H-32ZM-32 245H-15V356H-32ZM15 245H32V356H15Z" fill="url(#st-wrap)"/>
          <path d="M-22 144H22M-22 185H22M-32 269H32M-32 342H32M-25 382H25" stroke="#0d1720" fill="none" stroke-width="2" opacity=".62"/>
          <path d="M-22 383H22V392H-22ZM-22 392L-28 410H-16V392ZM-10 392L-12 410H0L-2 392ZM2 392L1 410H13L10 392ZM16 392V410H28L22 392Z" fill="url(#st-wrap)"/>
          <path d="M-8 255H8V263H-8Z" fill="#112d62"/>
          <path d="M-8 255L8 263M-8 263L8 255M0 255V263M-8 259H8" stroke="white" stroke-width="2"/>
          <path d="M0 255V263M-8 259H8" stroke="#bd0a2f" stroke-width="1.5"/>
        </g>
      </g>
    </svg>
  </div>
  <figcaption id="st-caption">Sputnik 1 · 1957</figcaption>
</figure>`;
