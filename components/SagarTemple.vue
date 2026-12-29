<template>
  <!-- The Woolwich mandir afloat: three cream shikhars with gold kalash and red
       dhaja, standing on the V from the mandir's logo. The waterline is y=292. -->
  <svg viewBox="0 0 420 372" class="block w-full" role="img" aria-label="The Woolwich mandir floating on the water">
    <defs>
      <linearGradient id="st-stone" x1="0" x2="1">
        <stop offset="0" stop-color="#fff8ea" /><stop offset="0.55" stop-color="#f5e4c9" /><stop offset="1" stop-color="#d9bd98" />
      </linearGradient>
      <linearGradient id="st-front" x1="0" x2="1">
        <stop offset="0" stop-color="#fffdf6" /><stop offset="1" stop-color="#ecd6b4" />
      </linearGradient>
      <linearGradient id="st-gold" x1="0" x2="1">
        <stop offset="0" stop-color="#ffe27a" /><stop offset="0.5" stop-color="#f6b91b" /><stop offset="1" stop-color="#b87a08" />
      </linearGradient>
      <radialGradient id="st-glow" cx="0.5" cy="0.75" r="0.75">
        <stop offset="0" stop-color="#fff3b8" /><stop offset="0.5" stop-color="#ffc34d" /><stop offset="1" stop-color="#b4530f" />
      </radialGradient>
      <g id="st-shikhar">
        <path d="M14 -122V-176" stroke="#7d6a55" stroke-width="1.6" />
        <path d="M-32 0V-42C-32 -88 -21 -116 -8 -126H8C21 -116 32 -88 32 -42V0Z" fill="url(#st-stone)" />
        <g fill="none" stroke="#c9a67c" stroke-width="1" opacity="0.75">
          <path d="M-22 0V-44C-22 -86 -14 -112 -5 -125M22 0V-44C22 -86 14 -112 5 -125M0 -86V-126" />
          <path d="M-31.5 -52H-18M31.5 -52H18M-29.5 -68H-17M29.5 -68H17M-26 -84H-14M26 -84H14M-21.5 -99H21.5M-15.5 -112H15.5" />
        </g>
        <!-- The smaller spire carved on each face, with its window. -->
        <path d="M-17 0V-36C-17 -64 -9 -80 0 -88C9 -80 17 -64 17 -36V0Z" fill="url(#st-front)" stroke="#d3b58c" stroke-width="0.8" />
        <path d="M-10 -8V-30Q-10 -42 0 -46Q10 -42 10 -30V-8Z" fill="#7a4a2b" />
        <path d="M-6 -8V-28Q-6 -36 0 -39Q6 -36 6 -28V-8Z" fill="#ffcf66" opacity="0.85" />
        <path d="M-13 -8H13" stroke="url(#st-gold)" stroke-width="3" />
        <circle cx="0" cy="-60" r="3" fill="url(#st-gold)" />
        <ellipse cx="0" cy="-128" rx="11" ry="4.5" fill="#e8cfa8" stroke="#c9a67c" stroke-width="0.8" />
        <path d="M-7 -132C-9 -140 -5 -144 0 -144S9 -140 7 -132ZM-2.5 -144H2.5L4 -148H-4ZM0 -160L3 -149H-3Z" fill="url(#st-gold)" />
      </g>
    </defs>

    <!-- The V of the logo, most of it under the water. -->
    <path d="M12 270H210V364Z" fill="#8c1a4b" />
    <path d="M408 270H210V364Z" fill="#cb1e36" />
    <path d="M44 275L210 326L376 275L210 308Z" fill="#fff3dc" />

    <g>
      <g transform="translate(104 200) scale(0.86)">
        <use href="#st-shikhar" />
        <path class="st-flag" d="M14 -175Q3 -181 -8 -174T-26 -176L-20 -168L-27 -159Q-17 -157 -8 -162T14 -161Z" fill="#e2323f" />
      </g>
      <g transform="translate(316 200) scale(0.86)">
        <use href="#st-shikhar" />
        <path class="st-flag st-flag-c" d="M14 -175Q3 -181 -8 -174T-26 -176L-20 -168L-27 -159Q-17 -157 -8 -162T14 -161Z" fill="#e2323f" />
      </g>
      <g transform="translate(210 204) scale(1.14)">
        <use href="#st-shikhar" />
        <path class="st-flag st-flag-b" d="M14 -175Q3 -181 -8 -174T-26 -176L-20 -168L-27 -159Q-17 -157 -8 -162T14 -161Z" fill="#e2323f" />
      </g>
    </g>

    <!-- The hall, with the maroon, cream and gold band that runs under the roof. -->
    <path d="M58 200H362L370 208H50Z" fill="url(#st-gold)" />
    <rect x="50" y="208" width="320" height="11" fill="#7a1030" />
    <path d="M56 213.5H366" stroke="#ffe9b8" stroke-width="4" stroke-dasharray="0.1 8" stroke-linecap="round" />
    <rect x="58" y="219" width="304" height="43" fill="#6b3a24" />
    <rect x="58" y="219" width="304" height="43" fill="url(#st-glow)" opacity="0.8" />
    <g fill="url(#st-front)" stroke="#cdb088" stroke-width="0.7">
      <path
        v-for="x in [60, 96, 132, 166, 242, 276, 312, 348]"
        :key="x"
        :d="`M${x} 219h12v5h-2v31h3v7h-14v-7h3v-31h-2z`"
      />
    </g>
    <path d="M187 262V237Q187 224 210 221Q233 224 233 237V262Z" fill="#fff6d6" />
    <path d="M187 262V237Q187 224 210 221Q233 224 233 237V262" fill="none" stroke="url(#st-gold)" stroke-width="3" />
    <path d="M186 226Q198 236 210 227Q222 236 234 226" fill="none" stroke="#f08a1d" stroke-width="3.5" stroke-dasharray="0.1 4.5" stroke-linecap="round" />
    <rect x="42" y="262" width="336" height="6" rx="2" fill="#fff3dc" />
    <rect x="30" y="267" width="360" height="6" rx="2" fill="url(#st-gold)" />
    <path d="M184 262H236L242 273H178Z" fill="#fff8ea" stroke="#d3b58c" stroke-width="0.8" />
  </svg>
</template>

<style scoped>
.st-flag {
  transform-box: fill-box;
  transform-origin: right center;
  animation: st-wave 1.7s ease-in-out infinite alternate;
}
.st-flag-b {
  animation-delay: -0.6s;
}
.st-flag-c {
  animation-delay: -1.1s;
}
@keyframes st-wave {
  from { transform: skewY(-7deg) scaleX(1); }
  to { transform: skewY(6deg) scaleX(0.9); }
}
@media (prefers-reduced-motion: reduce) {
  .st-flag { animation: none; }
}
</style>
