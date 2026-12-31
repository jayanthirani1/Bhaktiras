<template>
  <div class="sagar-realms" :class="{ 'sagar-realms-quiet': quiet }">
    <!-- Shapes used more than once. They take their colours from the realm they stand in. -->
    <svg class="sagar-shapes" width="0" height="0">
      <defs>
        <radialGradient id="realm-lamp"><stop offset="0" stop-color="#ffd45c" stop-opacity="0.75" /><stop offset="1" stop-color="#ff9d1e" stop-opacity="0" /></radialGradient>
        <radialGradient id="realm-gem"><stop offset="0" stop-color="#8ff5e0" stop-opacity="0.8" /><stop offset="1" stop-color="#35c9c0" stop-opacity="0" /></radialGradient>
        <radialGradient id="realm-pale"><stop offset="0" stop-color="#fff3dc" stop-opacity="0.6" /><stop offset="1" stop-color="#ffe2c4" stop-opacity="0" /></radialGradient>
        <linearGradient id="realm-river" x2="0" y2="1"><stop stop-color="#ffd45c" stop-opacity="0.75" /><stop offset="1" stop-color="#d98a10" stop-opacity="0.15" /></linearGradient>
        <!-- A cobra's hood, rising from 0,0. -->
        <g id="realm-hood"><path class="s l" d="M-7 0C-12 -34 -30 -60 -24 -96Q-17 -124 0 -128Q17 -124 24 -96C30 -60 12 -34 7 0z" /><path class="e" stroke-width="1.5" d="M-9 -52Q0 -46 9 -52M-11 -66Q0 -59 11 -66M-11 -80Q0 -73 11 -80" /></g>
        <!-- Someone seated in meditation, 0,0 at the ground. -->
        <g id="realm-rushi"><circle cx="0" cy="-66" r="6" class="s" /><path class="s" d="M-10 -52Q-11 -64 0 -64Q11 -64 10 -52Q9 -42 0 -40Q-9 -42 -10 -52z" /><path class="s" d="M-7 -42H7Q20 -38 23 -22L27 -9Q36 -8 38 -2Q30 5 0 4Q-30 5 -38 -2Q-36 -8 -27 -9L-23 -22Q-20 -38 -7 -42z" /><path class="e" stroke-width="1.4" d="M-15 -30Q-19 -18 -12 -9M15 -30Q19 -18 12 -9M-34 -3Q-12 -12 0 -3Q12 -12 34 -3" /></g>
        <path id="realm-beard" fill="var(--edge)" opacity=".7" d="M-9 -51Q-9 -32 0 -24Q9 -32 9 -51Q5 -46 0 -46Q-5 -46 -9 -51z" />
        <g id="realm-hansa"><path class="s l" d="M0 30Q-6 16 10 13Q28 9 43 17Q39 5 34 -5Q29 -19 40 -25Q50 -28 55 -19L64 -14L54 -12Q48 -14 47 -9Q47 -1 53 9Q59 26 41 34Q16 42 0 30z" /><path class="e" stroke-width="1.4" d="M8 24Q24 14 40 24M14 30Q26 22 38 30" /></g>
        <g id="realm-lotus"><path class="s l" d="M0 24Q-46 20 -42 -2Q-20 -4 0 24Q46 20 42 -2Q20 -4 0 24z" /><path class="s l" d="M0 24Q-34 6 -24 -18Q-6 -8 0 24Q34 6 24 -18Q6 -8 0 24z" /><path class="s l" d="M0 24Q-15 0 0 -28Q15 0 0 24z" /></g>
        <g id="realm-flame"><circle cy="-14" r="30" fill="url(#realm-lamp)" /><path d="M0 -40Q18 -18 11 -5Q6 3 0 3Q-6 3 -11 -5Q-18 -18 0 -40z" fill="#ff9d2e" /><path d="M0 -24Q9 -11 5 -3Q0 2 -5 -3Q-9 -11 0 -24z" fill="#ffe9a0" /></g>
        <g id="realm-cloud"><path class="s" d="M-60 14Q-78 12 -74 -1Q-70 -12 -54 -9Q-50 -28 -29 -26Q-17 -44 6 -35Q26 -42 35 -23Q54 -28 60 -10Q77 -11 78 3Q77 14 62 14z" /></g>
        <g id="realm-cow"><path class="s" d="M0 24Q-3 11 12 10Q18 9 21 6Q26 3 30 10H50Q56 3 62 3Q71 4 75 14Q74 19 67 18Q62 20 60 26V46H54V31Q38 34 22 30V46H16V30L10 46H5L6 28Q1 32 -4 38Q-3 28 0 24z" /><path class="e" stroke-width="2" d="M62 4Q56 -5 62 -10M66 5Q72 -2 70 -9" /></g>
      </defs>
    </svg>

    <section
      v-for="(realm, i) in REALMS"
      :key="realm.id"
      :ref="el => sections[i] = el as HTMLElement"
      class="sagar-realm"
      :style="{ top: `${worldY(i * SAGAR_METRES_PER_LOKA)}px`, height: `${bandHeight}px`, '--stone': realm.stone, '--edge': realm.edge, '--deep': realm.deep, '--wash': realm.wash }"
    >
      <div class="sagar-wash" />

      <!-- The land along the floor of the lok, repeated across the screen. It slides a little slower than the rest. -->
      <svg :ref="el => grounds[i] = el as SVGElement" class="sagar-ground" width="100%" height="220">
        <defs>
          <pattern :id="`realm-ground-${realm.id}`" :width="realm.tile" height="220" patternUnits="userSpaceOnUse" x="50%">
            <template v-if="realm.id === 'patal'">
              <path class="d" d="M0 220V160Q40 118 96 150T200 140T300 152T360 160V220z" />
              <use href="#realm-hood" transform="translate(52 158) scale(.62)" /><use href="#realm-hood" transform="translate(262 160) rotate(9) scale(.48)" />
              <path class="s" d="M0 220V186Q50 160 110 184T220 176T320 188T360 186V220z" />
              <g v-for="[x, y, tone] in [[52, 84, 'gem'], [270, 104, 'gem'], [128, 176, 'gem'], [196, 170, 'lamp'], [322, 182, 'gem']]" :key="x"><circle :cx="x" :cy="y" r="24" :fill="`url(#realm-${tone})`" /><path :d="`M${x} ${+y - 8}l6 8l-6 8l-6 -8z`" :fill="tone === 'gem' ? '#a9ffee' : '#ffe08a'" /></g>
            </template>
            <template v-else-if="realm.id === 'rasatal'">
              <path class="s" d="M0 220V150L26 96L48 136L82 58L108 128L142 92L170 146L210 48L240 134L272 98L302 142L342 80L362 128L380 150V220z" />
              <path class="d" d="M0 220V186L34 150L70 182L110 142L150 184L196 152L236 186L282 146L320 184L352 158L380 186V220z" />
              <g v-for="[x, y] in [[84, 122], [212, 112], [344, 136]]" :key="x"><path :d="`M${+x - 20} ${+y + 24}Q${+x - 20} ${+y - 18} ${x} ${+y - 20}Q${+x + 20} ${+y - 18} ${+x + 20} ${+y + 24}z`" fill="#0b0930" opacity=".75" /><path :d="`M${+x - 11} ${y}l8 4l-8 2zM${+x + 11} ${y}l-8 4l8 2z`" fill="#ffb45c" /></g>
            </template>
            <template v-else-if="realm.id === 'mahatal'">
              <g v-for="[y, w] in [[150, 24], [184, 30], [214, 34]]" :key="y" fill="none" stroke-linecap="round"><path :d="`M-100 ${y}q50 -${w} 100 0t100 0t100 0t100 0t100 0`" :stroke-width="w" stroke="var(--stone)" /><path :d="`M-100 ${+y - w / 2.6}q50 -${w} 100 0t100 0t100 0t100 0t100 0`" stroke="var(--edge)" stroke-width="2" stroke-dasharray="7 6" opacity=".6" /></g>
            </template>
            <template v-else-if="realm.id === 'talatal'">
              <path class="d" d="M0 220V150H22V120Q36 96 50 120V150H74V104H82V92L92 74L102 92V104H110V150H140V128Q162 96 184 128V150H206V88H214V72L226 48L238 72V88H246V150H274V124Q290 100 306 124V150H330V112H338V100L348 82L358 100V112H366V150H400V220z" />
              <path class="s" d="M0 220V182H30V160H44V182H98V152Q124 116 150 152V182H196V166H212V182H262V156H270V146L282 126L294 146V156H302V182H350V164H366V182H400V220z" />
              <path fill="#ffd45c" opacity=".8" d="M88 112h7v10h-7zM222 98h7v11h-7zM222 118h7v11h-7zM345 122h7v10h-7zM118 164h6v9h-6zM130 164h6v9h-6zM278 162h7v10h-7zM34 128h5v8h-5zM160 132h6v9h-6z" />
            </template>
            <template v-else-if="realm.id === 'sutal'">
              <path class="d" d="M0 220V136H34V124H40Q42 104 60 98V88h2V98Q80 104 82 124H88V136H160V112H170Q172 82 200 72V56h2V72Q228 82 230 112H240V136H320V220z" />
              <path class="s" d="M0 150H320V160H0zM0 160H12V220H0zM68 160H92V220H68zM148 160H172V220H148zM228 160H252V220H228zM308 160H320V220H308z" /><path class="e" stroke-width="3" d="M12 192Q14 172 28 172Q40 160 52 172Q66 172 68 192M92 192Q94 172 108 172Q120 160 132 172Q146 172 148 192M172 192Q174 172 188 172Q200 160 212 172Q226 172 228 192M252 192Q254 172 268 172Q280 160 292 172Q306 172 308 192" />
              <path d="M4 155H318" stroke="#ffd45c" stroke-width="3" stroke-dasharray=".1 9" stroke-linecap="round" opacity=".6" />
              <path d="M61 88l16 5l-16 6zM201 56l20 6l-20 7z" fill="#e58a4a" opacity=".8" />
            </template>
            <template v-else-if="realm.id === 'vital'">
              <path class="d" d="M0 220V156Q30 110 74 142Q104 96 150 136Q196 160 226 130Q268 88 312 140Q356 116 400 156V220z" />
              <path fill="url(#realm-river)" d="M0 220V182Q50 166 100 182T200 182T300 182T400 182V220z" /><path fill="none" stroke="#ffe08a" stroke-width="2" stroke-linecap="round" opacity=".65" d="M10 182Q50 166 90 180M130 190Q160 200 200 190M220 182Q250 170 284 180M310 194Q340 202 376 192M60 204Q90 196 120 204M240 206Q270 198 300 206" />
            </template>
            <template v-else-if="realm.id === 'atal'">
              <path class="d" d="M0 220V170Q40 138 80 164T160 160T240 166T300 170V220z" />
              <path class="e" stroke-width="7" stroke-linecap="round" opacity=".55" d="M-10 214Q18 204 24 172Q26 132 58 130Q88 132 86 160Q82 180 64 176Q50 170 58 158M100 220Q136 204 140 156Q142 104 180 100Q218 102 216 140Q210 166 186 160Q168 150 180 136M206 220Q240 210 246 182Q250 148 276 148Q300 152 298 174Q290 190 278 184" />
            </template>
            <template v-else-if="realm.id === 'bhulok'">
              <path class="d" d="M0 220V150Q70 96 150 134Q230 92 310 126Q400 96 480 150V220z" />
              <path class="d" d="M80 118V84Q80 60 94 48Q108 60 108 84V118zM93 48V34h2V48zM66 120V100Q66 86 73 80Q80 86 80 100V120zM108 120V100Q108 86 115 80Q122 86 122 100V120z" /><path d="M95 34l16 5l-16 6z" fill="#e58a4a" opacity=".85" />
              <path fill="none" stroke="var(--deep)" stroke-width="6" stroke-linecap="round" d="M352 128Q348 94 356 68M430 136Q434 110 428 90" /><path class="d" d="M356 70Q330 54 320 72Q336 68 356 74Q338 78 334 94Q346 82 358 76Q372 84 376 96Q376 78 360 72Q380 66 392 74Q384 54 358 68Q356 50 340 48Q352 58 356 70zM428 92Q408 80 400 94Q414 90 428 95Q414 98 411 110Q420 102 430 96Q442 102 444 112Q444 98 432 93Q446 88 456 94Q450 78 430 90Q428 76 416 74Q425 82 428 92z" />
              <path class="s" d="M0 220V182Q90 150 180 178T360 172T480 182V220z" /><path class="s" d="M206 176V156H246V176zM198 158L226 134L254 158zM262 178V162H290V178zM256 164L276 146L296 164z" /><path d="M222 162h8v12h-8zM273 167h6v9h-6z" fill="#ffd45c" opacity=".85" />
              <g style="--stone: #6aa3b0"><use href="#realm-cow" transform="translate(318 136) scale(.95)" /><use href="#realm-cow" transform="translate(178 152) scale(-.6 .6)" /></g>
            </template>
            <template v-else-if="realm.id === 'bhuvar'">
              <g opacity=".6"><use href="#realm-cloud" transform="translate(90 126)" /><use href="#realm-cloud" transform="translate(320 104) scale(.8)" /></g>
              <use v-for="[x, y, size] in [[0, 190, 1.3], [150, 178, 1.1], [270, 196, 1.4], [420, 190, 1.3]]" :key="x" href="#realm-cloud" :transform="`translate(${x} ${y}) scale(${size})`" /><path class="s" d="M0 186H420V220H0z" />
            </template>
            <template v-else-if="realm.id === 'swarg'">
              <path class="d" d="M40 200V116H52Q54 84 86 70V52h2V70Q120 84 122 116H134V200zM12 200V140H18Q20 122 30 116Q40 122 42 140V200zM132 200V140H136Q138 122 148 116Q158 122 160 140V200zM250 200V132H258Q260 104 286 92V76h2V92Q314 104 316 132H324V200zM318 200V150H322Q324 134 334 128Q344 134 346 150V200z" />
              <path d="M87 52l18 5l-18 6zM287 76l16 5l-16 6z" fill="#ff9d6e" opacity=".85" /><path fill="#ffd45c" opacity=".75" d="M80 130q7 -14 14 0v20h-14zM58 134q5 -10 10 0v14h-10zM106 134q5 -10 10 0v14h-10zM280 146q7 -14 14 0v18h-14z" />
              <use v-for="[x, y, size] in [[0, 192, 1.1], [120, 198, 1.2], [230, 186, 1], [350, 196, 1.3], [440, 192, 1.1]]" :key="x" href="#realm-cloud" :transform="`translate(${x} ${y}) scale(${size})`" /><path class="s" d="M0 192H440V220H0z" />
            </template>
            <template v-else-if="realm.id === 'mahar'">
              <g v-for="[x, y, size] in [[30, 180, 1], [120, 172, 1.25], [310, 174, 1.15], [410, 180, .95]]" :key="x" :transform="`translate(${x} ${y}) scale(${size})`"><path class="d" d="M-5 20L-4 -40H4L5 20zM-36 -34Q-44 -56 -24 -62Q-22 -86 2 -84Q24 -86 26 -62Q44 -56 36 -36Q24 -24 0 -28Q-24 -24 -36 -34z" /></g>
              <path class="s" d="M0 220V188Q110 168 220 186T440 188V220z" /><path class="s" d="M186 188V158H252V188zM172 162Q200 140 219 112Q238 140 266 162Q220 170 172 162z" /><path class="e" stroke-width="1.6" d="M182 160Q206 142 219 118M202 163Q212 144 219 118M236 163Q226 144 219 118M256 160Q232 142 219 118" /><path d="M211 188V174Q219 164 227 174V188z" fill="#ffd45c" opacity=".8" /><path class="s" d="M352 190V174L348 162Q340 164 338 158Q344 152 350 154L352 142L355 154L360 144L358 158L364 168H384Q392 170 391 178V190H387V178H362V190H358V178H356V190z" />
            </template>
            <template v-else-if="realm.id === 'jana'">
              <use href="#realm-lotus" transform="translate(70 150) scale(1.05)" /><use href="#realm-lotus" transform="translate(290 142) scale(1.25)" /><use href="#realm-lotus" transform="translate(180 176) scale(.75)" />
              <path class="d" d="M0 220V186Q90 172 180 186T360 186V220z" /><path class="s" d="M14 186a52 10 0 1 0 104 0a52 10 0 1 0 -104 0M226 184a62 11 0 1 0 124 0a62 11 0 1 0 -124 0M136 202a44 8 0 1 0 88 0a44 8 0 1 0 -88 0" />
              <circle v-for="[x, y] in [[70, 138], [290, 126], [180, 168]]" :key="x" :cx="x" :cy="y" r="26" fill="url(#realm-pale)" />
            </template>
            <template v-else-if="realm.id === 'tapo'">
              <path class="d" d="M0 220V160L54 92L84 126L142 44L196 122L228 92L286 156L340 74L396 140L440 160V220z" /><path fill="#dcd8ff" opacity=".34" d="M142 44L170 84L156 80L146 92L134 78L118 78zM340 74L364 102L350 100L342 110L332 98L322 100zM54 92L68 108L56 108L48 114L41 108zM228 92L244 109L230 108L220 112L214 108z" />
              <path class="s" d="M0 220V190L60 150L110 186L180 138L250 188L310 152L370 186L410 164L440 190V220z" />
            </template>
            <template v-else>
              <path class="d l" d="M0 224C-74 190 -58 120 0 74C58 120 74 190 0 224zM100 224C26 190 42 120 100 74C158 120 174 190 100 224zM200 224C126 190 142 120 200 74C258 120 274 190 200 224z" />
              <path class="s l" d="M50 236C-14 206 -2 150 50 112C102 150 114 206 50 236zM150 236C86 206 98 150 150 112C202 150 214 206 150 236z" /><path class="e" stroke-width="1.4" opacity=".6" d="M50 140V220M150 140V220M36 156Q32 186 44 214M64 156Q68 186 56 214M136 156Q132 186 144 214M164 156Q168 186 156 214" />
            </template>
          </pattern>
        </defs>
        <rect width="100%" height="220" :fill="`url(#realm-ground-${realm.id})`" />
      </svg>

      <!-- What the lok is known for. The diver falls past the middle of it. -->
      <div class="sagar-hero">
        <svg v-if="realm.id === 'patal'" viewBox="0 0 400 340">
          <!-- Vasuki, with a jewel on every hood to light the dark. -->
          <circle cx="200" cy="120" r="150" fill="url(#realm-gem)" opacity=".28" />
          <g v-for="turn in [-66, 66, -44, 44, -22, 22, 0]" :key="turn" :transform="`translate(200 246) rotate(${turn}) translate(0 -26) scale(1.12)`"><use href="#realm-hood" /><path fill="#ffd45c" d="M-9 -98l7 3l-7 3zM9 -98l-7 3l7 3z" /><g class="sagar-gem" :style="{ animationDelay: `${turn / 30}s` }"><circle cy="-114" r="17" fill="url(#realm-gem)" /><path d="M0 -121l5 7l-5 7l-5 -7z" fill="#b8fff1" /></g></g>
          <path class="s l" d="M96 268Q92 236 200 232Q308 236 304 268Q300 296 200 298Q100 296 96 268z" /><path class="s l" d="M70 298Q66 264 200 260Q334 264 330 298Q326 330 200 332Q74 330 70 298z" /><path class="e" stroke-width="2" stroke-dasharray="8 7" d="M90 292Q200 330 310 292M112 262Q200 290 288 262" />
        </svg>
        <svg v-else-if="realm.id === 'rasatal'" class="sagar-stand" viewBox="0 0 400 340">
          <!-- The daityas keep to their holes in the rock. -->
          <path class="s" d="M10 340L34 214L62 240L88 120L118 176L150 62L186 128L214 26L250 122L282 80L306 168L338 124L358 226L380 204L396 340z" /><path class="e" stroke-width="2" opacity=".7" d="M88 120L98 190L84 236M150 62L160 140L146 176M214 26L206 104L222 150M282 80L276 150L290 196M338 124L330 200L342 250" />
          <g v-for="([x, y, size], n) in [[92, 276, .8], [152, 218, .9], [246, 208, 1], [312, 270, .85], [202, 296, 1.05]]" :key="x" :transform="`translate(${x} ${y}) scale(${size})`"><path fill="#0b0930" opacity=".8" d="M-32 36Q-34 -28 0 -32Q34 -28 32 36z" /><path class="e" stroke-width="2.5" d="M-32 36Q-34 -28 0 -32Q34 -28 32 36" /><g class="sagar-eyes" :style="{ animationDelay: `-${n * 1.7}s` }" fill="#ffb45c"><path d="M-18 -4l13 6l-13 4zM18 -4l-13 6l13 4z" /></g></g>
        </svg>
        <svg v-else-if="realm.id === 'mahatal'" viewBox="0 0 400 340">
          <!-- Kadru's children, two of them wound together as on a naga stone. -->
          <g v-for="side in [1, -1]" :key="side" :transform="side < 0 ? 'translate(400 0) scale(-1 1)' : undefined">
            <g v-for="turn in [-52, 30, -32, 10, -11]" :key="turn" :transform="`translate(118 142) rotate(${turn}) translate(0 -8) scale(.78)`"><use href="#realm-hood" /><path fill="#ffd45c" d="M-9 -98l7 3l-7 3zM9 -98l-7 3l7 3z" /></g>
          </g>
          <template v-for="[wide, tone] in [[27, 'var(--edge)'], [23, 'var(--stone)']]" :key="wide"><g fill="none" stroke-linecap="round" :stroke-width="wide" :stroke="String(tone)"><path d="M118 138C118 186 282 176 282 222S118 262 118 300Q122 330 172 332" /><path d="M282 138C282 186 118 176 118 222S282 262 282 300Q278 330 228 332" /></g></template>
          <path class="e" stroke-width="2" stroke-dasharray="6 7" opacity=".8" d="M118 138C118 186 282 176 282 222S118 262 118 300M282 138C282 186 118 176 118 222S282 262 282 300" />
        </svg>
        <template v-else-if="realm.id === 'talatal'">
          <!-- The three cities Maya Danav built, afloat. -->
          <svg v-for="([left, top, wide], n) in [[-1, 26, 44], [57, 0, 40], [27, 42, 48]]" :key="left" class="sagar-city" viewBox="0 0 200 170" :style="{ left: `${left}%`, top: `${top}%`, width: `${wide}%`, animationDelay: `-${n * 2.1}s` }">
            <path class="d" d="M18 112H182L150 138L128 134L104 166L82 138L52 142z" /><path class="s l" d="M14 112V84H24V76H32V84H42V76H50V84H60V60H64Q66 40 84 32Q92 16 100 6Q108 16 116 32Q134 40 136 60H140V84H150V76H158V84H168V76H176V84H186V112z" /><path class="e" stroke-width="2" d="M60 60H140M14 96H186M84 32H116" /><path class="d" d="M88 112V88Q100 72 112 88V112z" />
            <path fill="#ffd45c" opacity=".9" d="M72 66h7v11h-7zM121 66h7v11h-7zM28 99h6v8h-6zM48 99h6v8h-6zM146 99h6v8h-6zM166 99h6v8h-6zM94 96q6 -8 12 0v16h-12z" /><circle cx="100" cy="100" r="34" fill="url(#realm-lamp)" />
          </svg>
        </template>
        <svg v-else-if="realm.id === 'sutal'" class="sagar-stand" viewBox="0 0 400 340">
          <!-- Bali Raja's gate, with Vaman Bhagvan's umbrella and club beside the door. -->
          <path class="d" d="M126 340V170Q130 108 200 88Q270 108 274 170V340z" /><circle cx="200" cy="230" r="120" fill="url(#realm-lamp)" opacity=".35" />
          <path class="s l" fill-rule="evenodd" d="M56 340V112H40V96H64Q68 66 92 54V40h3V54Q118 66 122 96H150Q158 66 198 48V26h4V48Q242 66 250 96H278Q282 66 306 54V40h3V54Q332 66 336 96H360V112H344V340zM118 340H282V196Q278 176 260 176Q254 152 230 154Q218 134 200 128Q182 134 170 154Q146 152 140 176Q122 176 118 196z" />
          <path class="e" stroke-width="2.5" d="M66 124H334M74 140V332M104 140V332M296 140V332M326 140V332" /><path d="M66 118H336" stroke="#ffd45c" stroke-width="3.5" stroke-dasharray=".1 10" stroke-linecap="round" opacity=".75" /><path d="M202 26l24 7l-24 8zM95 40l16 5l-16 6zM309 40l16 5l-16 6z" fill="#e58a4a" opacity=".9" />
          <path d="M140 200Q155 222 170 202Q185 226 200 204Q215 226 230 202Q245 222 260 200" fill="none" stroke="#ff8d1f" stroke-width="6" stroke-dasharray=".1 7" stroke-linecap="round" opacity=".8" />
          <g stroke="#ffd87a" fill="none" stroke-width="3" stroke-linecap="round"><path d="M150 246V332" /><path d="M250 268V330" stroke-width="5" /></g><path d="M122 250Q126 222 150 218Q174 222 178 250Q171 244 164 250Q157 244 150 250Q143 244 136 250Q129 244 122 250z" fill="#e0a83a" /><path d="M250 236Q266 240 265 254Q262 268 250 270Q238 268 235 254Q234 240 250 236zM246 238L250 226L254 238z" fill="#e0a83a" />
        </svg>
        <svg v-else-if="realm.id === 'vital'" class="sagar-stand" viewBox="0 0 400 340">
          <!-- Hatakeshwar, and the golden river Hataki running from him. -->
          <circle cx="200" cy="200" r="150" fill="url(#realm-pale)" opacity=".4" />
          <path d="M150 292C96 300 60 316 8 340H392C340 316 304 300 250 292z" fill="url(#realm-river)" /><path fill="none" stroke="#ffe08a" stroke-width="2" stroke-linecap="round" opacity=".7" d="M120 312Q90 318 62 332M280 312Q310 318 338 332M200 304V336M164 306Q150 318 142 336M236 306Q250 318 258 336" />
          <path class="s l" d="M164 268V196Q166 154 200 152Q234 154 236 196V268z" /><path class="e" stroke-width="3.5" d="M176 200Q200 208 224 200M176 211Q200 219 224 211M176 222Q200 230 224 222" /><path class="s l" d="M116 268Q200 252 284 268L300 262Q306 276 286 282L262 288Q258 296 270 302H130Q142 296 138 288L118 282Q108 276 116 268z" />
          <!-- Trishul and damru. -->
          <g fill="none" stroke="var(--edge)" stroke-width="5" stroke-linecap="round"><path d="M70 330V62M70 116Q44 112 44 80Q44 68 50 58M70 116Q96 112 96 80Q96 68 90 58" /></g><path d="M70 40L78 66H62zM52 50L56 68L44 66zM88 50L84 68L96 66z" fill="var(--edge)" /><path class="s l" d="M54 134H86L74 150L86 166H54L66 150z" /><path d="M66 150Q50 156 48 172M74 150Q90 156 92 172" class="e" stroke-width="1.8" />
          <!-- Nandi, looking towards him. -->
          <path class="s l" d="M392 318Q398 280 370 268Q356 246 338 258Q330 246 322 246Q314 228 300 236Q302 244 306 248Q296 254 292 266Q300 274 312 272Q314 290 304 306Q300 316 310 318z" /><path class="e" stroke-width="2.5" d="M306 248Q296 236 304 226M320 246Q322 234 316 226M322 272Q334 282 346 276" /><circle cx="308" cy="258" r="2" fill="#ffd45c" /><path d="M318 274Q328 288 344 280" fill="none" stroke="#ffd45c" stroke-width="3" stroke-dasharray=".1 6" stroke-linecap="round" />
          <path d="M218 128A20 20 0 1 1 190 108A16 16 0 0 0 218 128z" fill="#fff0cf" opacity=".85" />
        </svg>
        <template v-else-if="realm.id === 'atal'">
          <!-- Bal's ninety-six kinds of maya: four rings of twenty-four, turning against each other. -->
          <svg v-for="(ring, n) in [178, 134, 92, 54]" :key="ring" class="sagar-maya" :class="{ 'sagar-maya-back': n % 2 }" viewBox="-200 -200 400 400">
            <g v-for="petal in 24" :key="petal" :transform="`rotate(${petal * 15 + n * 7.5})`"><path :class="petal % 2 ? 's l' : 'd l'" :d="`M0 ${-ring - 20}Q${ring * 0.13} ${-ring} 0 ${-ring + 24}Q${-ring * 0.13} ${-ring} 0 ${-ring - 20}z`" /><circle v-if="petal % 3 === 0" :cy="-ring" :r="n < 2 ? 3 : 2" fill="#ffd45c" opacity=".85" /></g>
          </svg>
        </template>
        <svg v-else-if="realm.id === 'bhulok'" class="sagar-stand" viewBox="0 0 400 340">
          <!-- A vad tree with cows at rest under it, and a tulsi kyaro. -->
          <path class="s" d="M56 150Q24 138 40 108Q28 74 66 68Q74 32 116 40Q142 10 184 26Q222 4 254 30Q296 18 314 52Q354 50 360 88Q388 106 364 138Q352 164 316 154Q292 172 262 158Q230 172 200 160Q164 174 136 158Q92 174 56 150z" /><path class="e" stroke-width="2" opacity=".7" d="M76 104Q96 82 122 96M148 70Q172 50 198 66M232 78Q256 58 282 76M290 116Q312 100 334 114M170 118Q196 100 222 116M100 134Q120 122 140 132" />
          <path class="s" d="M164 340Q182 300 176 250Q172 200 150 156H250Q226 200 226 250Q222 300 242 340zM112 154Q118 240 108 330H116Q124 240 120 154zM284 154Q280 240 290 330H282Q272 240 276 154zM88 150V262H92V150zM310 150V250H314V150zM136 156V290H141V156z" />
          <path class="e" stroke-width="2" opacity=".6" d="M186 300Q194 240 180 180M214 300Q208 240 222 180M200 330V210" />
          <use href="#realm-cow" transform="translate(22 268) scale(1.35)" />
          <path class="s l" d="M318 340V330H326V300H320V292H372V300H366V330H374V340z" /><path class="s" d="M346 292V270M334 276Q326 262 338 258Q336 244 348 244Q360 246 356 258Q368 264 358 276Q346 284 334 276z" /><path d="M342 322V312Q346 306 350 312V322z" fill="#ffd45c" /><circle cx="346" cy="316" r="22" fill="url(#realm-lamp)" />
        </svg>
        <template v-else-if="realm.id === 'bhuvar'">
          <!-- The sky between the earth and the sun. -->
          <svg class="sagar-rays-soft" viewBox="-200 -200 400 400"><path v-for="ray in 24" :key="ray" :transform="`rotate(${ray * 15})`" class="s" :d="ray % 2 ? 'M-7 -98L0 -186L7 -98z' : 'M-5 -98L0 -150L5 -98z'" /></svg>
          <svg viewBox="0 0 400 340">
            <circle cx="200" cy="150" r="140" fill="url(#realm-pale)" opacity=".7" /><circle cx="200" cy="150" r="82" class="s l" /><circle cx="200" cy="150" r="66" class="e" stroke-width="1.6" stroke-dasharray="3 6" />
            <g class="sagar-float"><use href="#realm-cloud" transform="translate(84 206) scale(1.15)" /><path class="e" stroke-width="1.6" opacity=".7" d="M14 196Q30 186 44 196Q54 172 76 180Q96 162 116 178" /></g><g class="sagar-float" style="animation-delay: -4s"><use href="#realm-cloud" transform="translate(318 254) scale(1.05)" /><use href="#realm-cloud" transform="translate(320 66) scale(.6)" /></g>
            <path class="e" stroke-width="3" stroke-linecap="round" d="M88 70q10 -10 18 0q8 -10 18 0M122 98q8 -8 14 0q6 -8 14 0M56 104q7 -7 12 0q5 -7 12 0M286 138q8 -8 14 0q6 -8 14 0M306 160q6 -6 11 0q5 -6 11 0" />
          </svg>
        </template>
        <svg v-else-if="realm.id === 'swarg'" class="sagar-stand" viewBox="0 0 400 340">
          <!-- Airavat under Indra's bow, with a kalpavruksh. -->
          <g fill="none" stroke-width="9" opacity=".34"><path stroke="#ff9d8a" d="M14 270A186 186 0 0 1 386 270" /><path stroke="#ffd08a" d="M24 270A176 176 0 0 1 376 270" /><path stroke="#c7e0b0" d="M34 270A166 166 0 0 1 366 270" /><path stroke="#a7c4ff" d="M44 270A156 156 0 0 1 356 270" /><path stroke="#c9a0f0" d="M54 270A146 146 0 0 1 346 270" /></g>
          <use href="#realm-cloud" transform="translate(352 278) scale(.75)" /><use href="#realm-cloud" transform="translate(36 278) scale(.7)" />
          <path class="s" d="M62 318Q74 260 64 206H80Q78 260 92 318z" /><path class="s l" d="M26 200Q8 184 26 166Q22 140 50 138Q62 114 88 128Q116 122 118 150Q136 164 120 186Q112 208 84 200Q52 214 26 200z" /><g fill="#ffd45c"><circle v-for="[x, y] in [[42, 164], [66, 150], [92, 146], [104, 172], [74, 180], [48, 186]]" :key="x" :cx="x" :cy="y" r="4" /></g><circle cx="72" cy="164" r="56" fill="url(#realm-lamp)" opacity=".5" />
          <g transform="translate(104 116) scale(1.06)" style="--stone: #a48fc4; --edge: #e6d4ee">
            <path class="s" d="M44 104Q42 60 98 54Q168 48 186 84Q196 104 192 132L196 200H164L160 152Q124 164 92 152L88 200H56L54 146Q44 130 44 104z" /><path fill="none" stroke="var(--stone)" stroke-width="5" stroke-linecap="round" d="M46 96Q32 114 38 140" /><path class="s" d="M176 60Q206 38 230 62Q246 84 232 112Q214 130 192 122Q172 100 176 60z" />
            <path d="M228 84Q240 128 254 116Q268 96 252 74" fill="none" stroke="var(--stone)" stroke-width="17" stroke-linecap="round" /><path d="M219 112Q238 134 258 128M212 116Q228 142 248 142" fill="none" stroke="#fff3d6" stroke-width="5" stroke-linecap="round" opacity=".9" /><path class="s l" d="M182 60Q156 70 164 104Q178 126 196 106Q208 82 182 60z" /><circle cx="216" cy="78" r="2.6" fill="#ffd45c" />
            <path d="M90 58H152V106Q121 124 90 106z" fill="#a8456a" opacity=".9" /><path d="M92 106Q121 122 150 106M92 64H150" fill="none" stroke="#ffd45c" stroke-width="3" /><path class="s l" d="M96 56V34H90L121 8L152 34H146V56z" /><path d="M121 8V-2" stroke="#ffd45c" stroke-width="3" /><path d="M200 50Q212 42 224 52" fill="none" stroke="#ffd45c" stroke-width="3" stroke-dasharray=".1 5" stroke-linecap="round" /><path d="M56 196H88M164 196H196" stroke="#ffd45c" stroke-width="3" opacity=".8" />
          </g>
          <g class="sagar-float"><use href="#realm-cloud" transform="translate(110 332)" /><use href="#realm-cloud" transform="translate(276 336) scale(1.2)" /></g>
        </svg>
        <svg v-else-if="realm.id === 'mahar'" viewBox="0 0 400 340">
          <!-- Rushis round a yagna. -->
          <path class="e" stroke-width="5" stroke-linecap="round" opacity=".35" d="M196 170Q170 140 196 108Q222 76 198 40Q184 20 194 2M212 176Q236 150 218 122Q202 96 220 70" />
          <circle cx="200" cy="220" r="150" fill="url(#realm-lamp)" opacity=".5" /><g class="sagar-flame"><use href="#realm-flame" transform="translate(200 268) scale(1.9)" /><use href="#realm-flame" transform="translate(180 270) scale(1)" /><use href="#realm-flame" transform="translate(221 270) scale(1.1)" /></g>
          <path class="s l" d="M140 268H260V282H248V296H236V312H164V296H152V282H140z" /><path class="e" stroke-width="2" d="M152 282H248M164 296H236" />
          <use href="#realm-rushi" transform="translate(76 318) scale(1.5)" /><use href="#realm-beard" transform="translate(76 318) scale(1.5)" /><use href="#realm-rushi" transform="translate(324 318) scale(1.5)" /><use href="#realm-beard" transform="translate(324 318) scale(1.5)" /><use href="#realm-rushi" transform="translate(124 236) scale(.95)" /><use href="#realm-beard" transform="translate(124 236) scale(.95)" /><use href="#realm-rushi" transform="translate(276 236) scale(.95)" /><use href="#realm-beard" transform="translate(276 236) scale(.95)" />
          <path d="M54 268L74 252M346 268L326 252" stroke="#ffd87a" stroke-width="1.6" stroke-dasharray=".1 5" stroke-linecap="round" opacity=".8" />
        </svg>
        <svg v-else-if="realm.id === 'jana'" viewBox="0 0 400 340">
          <!-- The four Sanakadik, always as children, each on a lotus. -->
          <path d="M232 62A44 44 0 1 1 178 22A36 36 0 0 0 232 62z" fill="#f4eaff" opacity=".6" /><circle cx="196" cy="60" r="110" fill="url(#realm-pale)" opacity=".5" />
          <g v-for="[x, y] in [[54, 244], [346, 244], [140, 296], [260, 296]]" :key="x" :transform="`translate(${x} ${y})`"><circle cy="-40" r="60" fill="url(#realm-pale)" opacity=".75" /><circle cy="-54" r="21" class="e" stroke-width="1.6" opacity=".8" /><use href="#realm-rushi" transform="scale(.86)" /><circle cy="-52" r="14" class="s" /><use href="#realm-lotus" transform="translate(0 14) scale(1.1 .8)" /></g>
        </svg>
        <svg v-else-if="realm.id === 'tapo'" viewBox="0 0 400 340">
          <!-- Panchagni tapas: four fires around and the sun overhead. -->
          <circle cx="200" cy="58" r="96" fill="url(#realm-lamp)" opacity=".8" /><circle cx="200" cy="58" r="30" fill="#ffcf6e" opacity=".75" /><path v-for="ray in 12" :key="ray" :transform="`translate(200 58) rotate(${ray * 30})`" class="e" stroke-width="3" stroke-linecap="round" d="M0 -42V-54" />
          <path class="s" d="M96 318Q200 292 304 318L318 340H82z" /><g style="--stone: #57418a"><use href="#realm-rushi" transform="translate(200 312) scale(2.35)" /><use href="#realm-beard" transform="translate(200 312) scale(2.35)" /></g>
          <g v-for="([x, y, size], n) in [[40, 330, 1.15], [360, 330, 1.15], [86, 246, .8], [314, 246, .8]]" :key="x" :transform="`translate(${x} ${y}) scale(${size})`"><path class="s" d="M-26 4L22 -8L26 -1L-22 11zM26 4L-22 -8L-26 -1L22 11z" /><g class="sagar-flame" :style="{ animationDelay: `-${n * 0.4}s` }"><use href="#realm-flame" /></g></g>
        </svg>
        <svg v-else viewBox="0 0 400 340">
          <!-- Brahma's lotus, the four Vedas, and hansas. -->
          <circle cx="200" cy="200" r="190" fill="url(#realm-pale)" opacity=".55" />
          <g v-for="[turn, tall] in [[-78, 150], [78, 150], [-58, 168], [58, 168], [-38, 182], [38, 182], [-19, 192], [19, 192], [0, 196]]" :key="turn" :transform="`translate(200 316) rotate(${turn})`"><path class="s l" :d="`M0 0Q-34 ${-tall * 0.55} 0 ${-tall}Q34 ${-tall * 0.55} 0 0z`" /></g><path class="s l" d="M96 314Q200 286 304 314Q200 344 96 314z" />
          <g v-for="([x, y, turn], n) in [[64, 90, -12], [150, 48, -4], [250, 48, 4], [336, 90, 12]]" :key="x" class="sagar-float" :style="{ animationDelay: `-${n * 1.3}s` }"><g :transform="`translate(${x} ${y}) rotate(${turn})`"><circle r="46" fill="url(#realm-lamp)" opacity=".6" /><path d="M-32 -12H32V10H-32z" fill="#c9863a" /><path d="M-32 -15H32V-11H-32zM-32 9H32V13H-32z" fill="#7a3550" /><path d="M-24 -5H24M-24 0H24M-24 5H14" stroke="#fff0c4" stroke-width="1.6" opacity=".85" /><circle r="2.4" fill="#7a3550" /></g></g>
          <use href="#realm-hansa" transform="translate(14 262) scale(1.15)" /><use href="#realm-hansa" transform="translate(386 262) scale(-1.15 1.15)" />
        </svg>
      </div>

      <div v-for="lamp in realm.lamps" :key="lamp" class="sagar-hanging" :class="{ 'sagar-hanging-wide': lamp === RIGHT }" :style="{ left: lamp, animationDelay: `-${i % 5}s` }">
        <svg viewBox="0 0 60 190" width="60"><path d="M30 0v132" stroke="#ffcf7a" stroke-width="1.5" stroke-dasharray="5 3" opacity="0.6" /><path d="M12 150h36q-4 16 -18 16T12 150z" fill="#b8791c" /><path d="M12 150h36l-2 4H14z" fill="#ffd87a" /><path d="M30 166v9" stroke="#b8791c" stroke-width="3" /><path d="M30 128q7 11 0 21q-7 -10 0 -21z" fill="#ffd45c" /><path d="M30 137q3 6 0 11q-3 -5 0 -11z" fill="#fff6d0" /></svg>
      </div>

      <div v-for="one in realm.moving" :key="one.y" class="sagar-swim" :class="{ 'sagar-swim-back': one.back }" :style="{ top: `${one.y}px`, animationDuration: `${one.seconds}s`, animationDelay: `-${one.seconds * one.start}s` }">
        <svg v-if="one.kind === 'turtle'" viewBox="0 0 90 50" width="96"><path d="M22 34q-12 2 -16 12q12 2 22 -6zM60 36q4 10 14 12q2 -10 -6 -16zM68 20q8 -12 18 -6q6 8 -4 13q-8 3 -14 1zM10 32Q18 6 42 6T72 30Q42 42 10 32z" /></svg>
        <svg v-else-if="one.kind === 'school'" viewBox="0 0 190 80" width="190"><path v-for="[x, y] in SCHOOL" :key="x" :transform="`translate(${x} ${y})`" d="M5 5Q1 1 0 1Q2 5 0 9Q1 9 5 5Q12 0 20 3Q24 5 20 7Q12 10 5 5z" /></svg>
        <svg v-else-if="one.kind === 'naga'" viewBox="0 0 220 60" width="220"><path fill="none" stroke="currentColor" stroke-width="11" stroke-linecap="round" d="M34 38Q54 12 78 34T122 34T166 30Q178 24 186 26" /><path d="M36 42Q16 44 2 36Q18 40 30 32zM176 18Q196 4 214 22Q218 28 214 34Q196 46 178 36z" /><circle cx="204" cy="24" r="2" fill="#ffd45c" /></svg>
        <svg v-else-if="one.kind === 'birds'" viewBox="0 0 170 70" width="150"><path v-for="[x, y] in FLOCK" :key="x" :transform="`translate(${x} ${y})`" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" d="M0 4q8 -9 14 0q6 -9 14 0" /></svg>
        <svg v-else-if="one.kind === 'hansa'" viewBox="0 0 120 70" width="104"><path d="M8 40Q30 34 48 36Q38 14 16 4Q50 4 66 32Q84 32 98 28Q106 22 114 28L119 32L112 33Q100 40 84 44Q60 54 36 48Q20 48 8 40z" /></svg>
        <svg v-else viewBox="0 0 70 34" width="54"><path d="M16 17Q4 4 1 6Q6 17 1 29Q5 30 16 17zM12 17Q30 0 54 9Q66 14 68 18Q60 28 44 28Q26 29 12 17z" /></svg>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { SAGAR_METRES_PER_LOKA } from '~/utils/bhaktiSagarDepth'

/**
 * The scenery of the fourteen lokas, lowest first: what each is known for, the
 * land along its floor, and what moves through it. Shreemad Bhagvat 5.24 for the
 * seven below the earth, Vishnu Puran 2.7 for those above. Bhagvan, Shiv and
 * Brahma are shown by their emblems, not drawn.
 *
 * SagarScene moves this with the rest of the water and calls `move`, so only the
 * lokas on screen are ever drawn.
 */
const props = defineProps<{
  /** Pixels down the world for a depth in metres. */
  worldY: (metres: number) => number
  /** Fades the scenery back while a result is being read over it. */
  quiet?: boolean
}>()
const emit = defineEmits<{ ready: [] }>()
onMounted(() => emit('ready'))

type Moving = { y: number; seconds: number; start: number; back?: boolean; kind?: 'turtle' | 'school' | 'naga' | 'birds' | 'hansa' }
type Realm = {
  id: string
  stone: string
  edge: string
  deep: string
  /** A tint over the water, so each lok has its own air. */
  wash: string
  /** How wide one piece of the land is. */
  tile: number
  lamps?: string[]
  moving: Moving[]
}
const LEFT = 'min(9%, 200px)'
const RIGHT = 'calc(100% - 330px)'
const REALMS: Realm[] = [
  { id: 'patal', stone: '#33509f', edge: '#6fa6cf', deep: '#25408e', wash: 'rgba(18, 108, 128, 0.42)', tile: 360, moving: [{ y: 86, seconds: 44, start: 0.55, kind: 'naga' }, { y: 330, seconds: 28, start: 0.2 }] },
  { id: 'rasatal', stone: '#2c4190', edge: '#5d74c4', deep: '#1f3078', wash: 'rgba(16, 22, 78, 0.45)', tile: 380, moving: [{ y: 70, seconds: 40, start: 0.62, back: true, kind: 'school' }] },
  { id: 'mahatal', stone: '#33459f', edge: '#7484dc', deep: '#26357f', wash: 'rgba(38, 70, 168, 0.35)', tile: 200, moving: [{ y: 60, seconds: 46, start: 0.5, kind: 'naga' }, { y: 380, seconds: 52, start: 0.75, back: true, kind: 'naga' }] },
  { id: 'talatal', stone: '#3a45a0', edge: '#7a82da', deep: '#2a327e', wash: 'rgba(66, 58, 158, 0.38)', tile: 400, moving: [{ y: 400, seconds: 46, start: 0.5, kind: 'turtle' }] },
  { id: 'sutal', stone: '#43409a', edge: '#857dd8', deep: '#2f2c78', wash: 'rgba(98, 54, 150, 0.36)', tile: 320, lamps: [LEFT, RIGHT], moving: [{ y: 64, seconds: 38, start: 0.45, kind: 'school' }] },
  { id: 'vital', stone: '#434689', edge: '#98a0d4', deep: '#2f316c', wash: 'rgba(92, 104, 150, 0.32)', tile: 400, moving: [{ y: 70, seconds: 30, start: 0.3, back: true }] },
  { id: 'atal', stone: '#4c3490', edge: '#9a78d8', deep: '#382672', wash: 'rgba(136, 44, 140, 0.34)', tile: 300, moving: [{ y: 420, seconds: 44, start: 0.55, back: true, kind: 'school' }] },
  { id: 'bhulok', stone: '#3d6f8e', edge: '#8cc0bd', deep: '#2f5480', wash: 'rgba(36, 108, 112, 0.42)', tile: 480, lamps: [LEFT, RIGHT], moving: [{ y: 90, seconds: 40, start: 0.4, kind: 'birds' }] },
  { id: 'bhuvar', stone: '#54509e', edge: '#aaa4e4', deep: '#3d3a84', wash: 'rgba(104, 122, 200, 0.4)', tile: 420, moving: [{ y: 330, seconds: 48, start: 0.6, back: true, kind: 'birds' }, { y: 100, seconds: 36, start: 0.2, kind: 'birds' }] },
  { id: 'swarg', stone: '#6a4a92', edge: '#d09cc8', deep: '#4b3578', wash: 'rgba(176, 82, 128, 0.36)', tile: 440, lamps: [LEFT, RIGHT], moving: [{ y: 80, seconds: 42, start: 0.7, back: true, kind: 'hansa' }] },
  { id: 'mahar', stone: '#54366e', edge: '#b0809c', deep: '#3f2a60', wash: 'rgba(150, 74, 60, 0.36)', tile: 440, moving: [{ y: 90, seconds: 40, start: 0.3, kind: 'birds' }] },
  { id: 'jana', stone: '#58468c', edge: '#b9a4e0', deep: '#3e3170', wash: 'rgba(120, 108, 190, 0.36)', tile: 360, lamps: [LEFT, RIGHT], moving: [{ y: 120, seconds: 46, start: 0.25, kind: 'hansa' }] },
  { id: 'tapo', stone: '#43306e', edge: '#9a82c0', deep: '#33265c', wash: 'rgba(58, 56, 130, 0.42)', tile: 440, moving: [{ y: 150, seconds: 50, start: 0.6, back: true, kind: 'birds' }] },
  { id: 'satya', stone: '#7a3c62', edge: '#e0a07c', deep: '#5a2c56', wash: 'rgba(186, 88, 86, 0.36)', tile: 200, moving: [{ y: 150, seconds: 44, start: 0.6, kind: 'hansa' }] }
]
const SCHOOL = [[4, 34], [32, 14], [40, 48], [70, 28], [98, 8], [104, 54], [134, 32], [160, 16]] as const
const FLOCK = [[0, 40], [28, 24], [58, 8], [92, 22], [124, 38], [66, 46]] as const

const sections: HTMLElement[] = []
const grounds: SVGElement[] = []
const shown: boolean[] = []
const bandHeight = computed(() => props.worldY(SAGAR_METRES_PER_LOKA) - props.worldY(0))

/** The furthest one answer can take a dive, plus a little. */
const AHEAD = 1300
/** Frames to wait before readying another, so the work is spread out and stays clear of the landing. */
const SPREAD = 24
let hold = 0

/**
 * Draws only the lokas a dive can see, and slides their land for depth. `top` is
 * where the world starts on screen. At rest it also readies the ones the next
 * answer could reach, because drawing a lok for the first time mid-fall drops frames.
 */
function move(top: number, height: number, falling: boolean) {
  hold = falling ? SPREAD * 3 : hold - 1
  for (let i = 0; i < REALMS.length; i++) {
    const section = sections[i]
    if (!section) continue
    const y = top + props.worldY(i * SAGAR_METRES_PER_LOKA)
    // The tint and the lamps reach a little past the lok itself.
    const above = y + bandHeight.value < -80
    const near = y < height + 80
    const next = !falling && hold <= 0 && y < height + AHEAD
    // One already drawn stays, unless a new dive has gone back to the top.
    const show = !above && (near || next || (!!shown[i] && y < height + AHEAD * 2))
    if (show !== !!shown[i]) {
      if (show && !near) hold = SPREAD
      section.style.display = show ? 'block' : 'none'
      shown[i] = show
    }
    if (show) grounds[i]!.style.transform = `translate3d(0, ${(y + bandHeight.value - height) * -0.07}px, 0)`
  }
}

defineExpose({ move })
</script>

<style scoped>
.sagar-realms {
  inset: 0 0 auto;
}
.sagar-shapes {
  position: absolute;
}
.sagar-realm {
  position: absolute;
  inset-inline: 0;
  display: none;
}
.sagar-realm > * {
  position: absolute;
}
.s { fill: var(--stone); }
.d { fill: var(--deep); }
.e {
  fill: none;
  stroke: var(--edge);
}
.l {
  stroke: var(--edge);
  stroke-width: 1.5;
}
.sagar-wash {
  inset: -70px 0;
  background: linear-gradient(transparent, var(--wash) 24% 76%, transparent);
}
.sagar-ground {
  bottom: 0;
  left: 0;
  opacity: 0.8;
  mask-image: linear-gradient(#000 74%, transparent);
  will-change: transform;
}
.sagar-hero {
  top: 74px;
  left: 50%;
  width: min(96%, 470px);
  aspect-ratio: 400 / 340;
  opacity: 0.88;
  transform: translateX(-50%);
  transition: opacity 0.5s ease;
}
.sagar-hero > svg {
  position: absolute;
  inset: 0;
  width: 100%;
  overflow: visible;
}
/* Fades into the water at its feet, where the drawing would end in a hard edge. */
.sagar-hero > .sagar-stand {
  mask-image: linear-gradient(#000 78%, transparent);
}
.sagar-realms-quiet .sagar-hero {
  opacity: 0.5;
}
/* With a phone's keyboard open, the question sits right over it. */
@container (max-height: 470px) {
  .sagar-hero { opacity: 0.45; }
}
.sagar-hero > .sagar-city {
  inset: auto;
  animation: realm-float 6s ease-in-out infinite alternate;
}
.sagar-hero > .sagar-maya {
  aspect-ratio: 1;
  inset: -7% 0 auto;
  animation: realm-turn 90s linear infinite;
}
.sagar-hero > .sagar-maya-back {
  animation-direction: reverse;
  animation-duration: 64s;
}
.sagar-hero > .sagar-rays-soft {
  inset: -14% 0 auto;
  opacity: 0.6;
  animation: realm-turn 140s linear infinite;
}
.sagar-float {
  animation: realm-float 5s ease-in-out infinite alternate;
}
.sagar-flame,
.sagar-gem {
  animation: realm-flicker 1.4s ease-in-out infinite alternate;
}
.sagar-gem {
  animation-duration: 2.6s;
}
.sagar-eyes {
  animation: realm-blink 5.5s linear infinite;
}
.sagar-hanging {
  top: 0;
  transform-origin: 50% 0;
  animation: realm-swing 4.2s ease-in-out infinite alternate;
}
.sagar-hanging::before {
  content: '';
  position: absolute;
  top: 140px;
  left: 50%;
  width: 150px;
  height: 150px;
  border-radius: 9999px;
  background: radial-gradient(circle, rgba(255, 196, 80, 0.42), transparent 66%);
  transform: translate(-50%, -50%);
}
.sagar-hanging svg {
  position: relative;
}
/* A phone has the points on this side. */
@container (max-width: 700px) {
  .sagar-hanging-wide { display: none; }
}
.sagar-swim {
  left: 0;
  width: 100%;
  color: var(--edge);
  opacity: 0.38;
  animation: realm-swim linear infinite;
}
.sagar-swim svg {
  fill: currentColor;
}
.sagar-swim-back {
  animation-name: realm-swim-back;
}
.sagar-swim-back svg {
  transform: scaleX(-1);
}
@keyframes realm-float {
  from { transform: translateY(-5px); }
  to { transform: translateY(6px); }
}
@keyframes realm-turn {
  to { transform: rotate(360deg); }
}
@keyframes realm-flicker {
  from { opacity: 0.6; }
}
@keyframes realm-blink {
  0%, 92%, 100% { opacity: 1; }
  94%, 97% { opacity: 0; }
}
@keyframes realm-swing {
  from { transform: rotate(-4deg); }
  to { transform: rotate(4deg); }
}
@keyframes realm-swim {
  from { transform: translateX(-240px); }
  to { transform: translateX(calc(100% + 120px)); }
}
@keyframes realm-swim-back {
  from { transform: translateX(calc(100% + 120px)); }
  to { transform: translateX(-240px); }
}
</style>
