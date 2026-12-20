window.SCIENCE_DIAGRAMS = {
  pencernaan: {
    title: "Diagram Sistem Pencernaan Manusia",
    svg: `<svg viewBox="0 0 420 290" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sistem Pencernaan Manusia">
      <rect width="420" height="290" rx="14" fill="#f4faf6" stroke="#c8e0d1"/>
      <!-- Body silhouette -->
      <path d="M165 20 C145 20 132 36 132 58 C132 76 142 90 156 95 L156 108 C132 114 118 134 118 160 L118 262 C118 270 124 274 132 274 L218 274 C226 274 232 270 232 262 L232 160 C232 134 218 114 194 108 L194 95 C208 90 218 76 218 58 C218 36 205 20 185 20 Z" fill="#e8f1ec" stroke="#9ab8a7" stroke-width="2"/>
      <!-- 1. Mulut -->
      <ellipse cx="175" cy="72" rx="15" ry="7" fill="#ef8f8f" stroke="#b94c4c" stroke-width="1.5"/>
      <!-- 2. Kerongkongan -->
      <path d="M170 79 L170 135 Q170 144 178 148" fill="none" stroke="#e07a5f" stroke-width="9" stroke-linecap="round"/>
      <!-- 4. Hati -->
      <path d="M138 142 Q158 132 174 146 Q165 168 136 164 Q130 154 138 142 Z" fill="#b4533c" stroke="#7c2d12" stroke-width="1.5"/>
      <!-- 3. Lambung -->
      <path d="M176 142 C196 136 210 152 204 174 C198 190 176 188 172 174 C170 164 172 150 176 142 Z" fill="#f59e0b" stroke="#b45309" stroke-width="1.8"/>
      <!-- 6. Usus Besar -->
      <path d="M142 238 L142 196 Q142 186 154 186 L196 186 Q208 186 208 198 L208 242 Q208 250 196 250 L178 250 L178 265" fill="none" stroke="#7f9c5f" stroke-width="15" stroke-linejoin="round" stroke-linecap="round"/>
      <!-- 5. Usus Halus -->
      <path d="M158 202 C188 196 196 212 162 214 C192 216 196 228 160 230 C188 232 192 242 166 242" fill="none" stroke="#f2a68d" stroke-width="8" stroke-linecap="round"/>
      <!-- Callout lines & numbers -->
      <g font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700">
        <line x1="190" y1="72" x2="265" y2="55" stroke="#334155" stroke-dasharray="3,2"/>
        <circle cx="278" cy="52" r="12" fill="#147a4f"/><text x="278" y="56" text-anchor="middle" fill="#fff">1</text>
        <text x="297" y="56" fill="#1e293b">Organ 1</text>

        <line x1="175" y1="112" x2="265" y2="96" stroke="#334155" stroke-dasharray="3,2"/>
        <circle cx="278" cy="94" r="12" fill="#147a4f"/><text x="278" y="98" text-anchor="middle" fill="#fff">2</text>
        <text x="297" y="98" fill="#1e293b">Organ 2</text>

        <line x1="205" y1="162" x2="265" y2="144" stroke="#334155" stroke-dasharray="3,2"/>
        <circle cx="278" cy="142" r="12" fill="#147a4f"/><text x="278" y="146" text-anchor="middle" fill="#fff">3</text>
        <text x="297" y="146" fill="#1e293b">Organ 3</text>

        <line x1="136" y1="152" x2="82" y2="138" stroke="#334155" stroke-dasharray="3,2"/>
        <circle cx="68" cy="136" r="12" fill="#147a4f"/><text x="68" y="140" text-anchor="middle" fill="#fff">4</text>
        <text x="22" y="140" fill="#1e293b">Organ 4</text>

        <line x1="186" y1="224" x2="265" y2="200" stroke="#334155" stroke-dasharray="3,2"/>
        <circle cx="278" cy="198" r="12" fill="#147a4f"/><text x="278" y="202" text-anchor="middle" fill="#fff">5</text>
        <text x="297" y="202" fill="#1e293b">Organ 5</text>

        <line x1="214" y1="242" x2="265" y2="246" stroke="#334155" stroke-dasharray="3,2"/>
        <circle cx="278" cy="246" r="12" fill="#147a4f"/><text x="278" y="250" text-anchor="middle" fill="#fff">6</text>
        <text x="297" y="250" fill="#1e293b">Organ 6</text>
      </g>
    </svg>`
  },

  pernapasan: {
    title: "Diagram Sistem Pernapasan Manusia",
    svg: `<svg viewBox="0 0 420 270" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sistem Pernapasan Manusia">
      <rect width="420" height="270" rx="14" fill="#f2f8fc" stroke="#c7ddec"/>
      <!-- 1. Hidung -->
      <path d="M168 38 Q186 32 192 50 Q186 60 168 58 Z" fill="#f4b393" stroke="#b56c4d" stroke-width="1.6"/>
      <!-- 2. Faring/Laring -->
      <rect x="166" y="58" width="16" height="26" rx="6" fill="#e9967a" stroke="#b56c4d" stroke-width="1.5"/>
      <!-- 3. Trakea -->
      <rect x="167" y="84" width="14" height="54" rx="4" fill="#f6c7b6" stroke="#b56c4d" stroke-width="1.5"/>
      <g stroke="#b56c4d" stroke-width="1.2">
        <line x1="168" y1="96" x2="180" y2="96"/>
        <line x1="168" y1="106" x2="180" y2="106"/>
        <line x1="168" y1="116" x2="180" y2="116"/>
        <line x1="168" y1="126" x2="180" y2="126"/>
      </g>
      <!-- Paru-paru -->
      <path d="M164 134 C132 126 108 158 110 202 C112 222 130 228 154 220 C162 216 165 202 165 184 Z" fill="#f7a8b8" stroke="#be4d67" stroke-width="2"/>
      <path d="M184 134 C216 126 240 158 238 202 C236 222 218 228 194 220 C186 216 183 202 183 184 Z" fill="#f7a8b8" stroke="#be4d67" stroke-width="2"/>
      <!-- 4. Bronkus -->
      <path d="M174 134 L148 164 M174 134 L200 164" stroke="#8b3a4f" stroke-width="7" stroke-linecap="round"/>
      <!-- Alveolus dots inside right lung -->
      <g fill="#ffe4ea" stroke="#be4d67" stroke-width="1">
        <circle cx="204" cy="182" r="5"/><circle cx="215" cy="186" r="5"/><circle cx="209" cy="195" r="5"/>
        <circle cx="200" cy="194" r="4"/><circle cx="219" cy="197" r="4"/>
      </g>
      <!-- Diafragma -->
      <path d="M108 236 Q174 214 240 236" fill="none" stroke="#c05621" stroke-width="6" stroke-linecap="round"/>
      <!-- Callouts -->
      <g font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700">
        <line x1="190" y1="48" x2="268" y2="48" stroke="#334155" stroke-dasharray="3,2"/>
        <circle cx="282" cy="48" r="12" fill="#0369a1"/><text x="282" y="52" text-anchor="middle" fill="#fff">1</text>
        <text x="301" y="52" fill="#1e293b">Bagian 1</text>

        <line x1="182" y1="110" x2="268" y2="96" stroke="#334155" stroke-dasharray="3,2"/>
        <circle cx="282" cy="96" r="12" fill="#0369a1"/><text x="282" y="100" text-anchor="middle" fill="#fff">2</text>
        <text x="301" y="100" fill="#1e293b">Bagian 2</text>

        <line x1="194" y1="158" x2="268" y2="144" stroke="#334155" stroke-dasharray="3,2"/>
        <circle cx="282" cy="144" r="12" fill="#0369a1"/><text x="282" y="148" text-anchor="middle" fill="#fff">3</text>
        <text x="301" y="148" fill="#1e293b">Bagian 3</text>

        <line x1="220" y1="192" x2="268" y2="192" stroke="#334155" stroke-dasharray="3,2"/>
        <circle cx="282" cy="192" r="12" fill="#0369a1"/><text x="282" y="196" text-anchor="middle" fill="#fff">4</text>
        <text x="301" y="196" fill="#1e293b">Bagian 4</text>

        <line x1="228" y1="234" x2="268" y2="238" stroke="#334155" stroke-dasharray="3,2"/>
        <circle cx="282" cy="238" r="12" fill="#0369a1"/><text x="282" y="242" text-anchor="middle" fill="#fff">5</text>
        <text x="301" y="242" fill="#1e293b">Bagian 5</text>
      </g>
    </svg>`
  },

  rantai_makanan: {
    title: "Rantai Makanan di Ekosistem Sawah",
    svg: `<svg viewBox="0 0 540 165" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Rantai Makanan Ekosistem Sawah">
      <rect width="540" height="165" rx="14" fill="#f7fbf4" stroke="#cce2c2"/>
      <defs>
        <marker id="arrG" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill="#15803d"/>
        </marker>
      </defs>
      <g font-family="Segoe UI, Arial, sans-serif" text-anchor="middle">
        <!-- 1 Padi -->
        <rect x="16" y="42" width="76" height="72" rx="14" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
        <text x="54" y="74" font-size="26">🌾</text>
        <text x="54" y="99" font-size="11.5" font-weight="800" fill="#166534">Padi</text>
        <text x="54" y="136" font-size="11" font-weight="700" fill="#334155">(1)</text>
        <line x1="94" y1="78" x2="117" y2="78" stroke="#15803d" stroke-width="2.5" marker-end="url(#arrG)"/>

        <!-- 2 Belalang -->
        <rect x="122" y="42" width="76" height="72" rx="14" fill="#fef9c3" stroke="#ca8a04" stroke-width="2"/>
        <text x="160" y="74" font-size="26">🦗</text>
        <text x="160" y="99" font-size="11.5" font-weight="800" fill="#854d0e">Belalang</text>
        <text x="160" y="136" font-size="11" font-weight="700" fill="#334155">(2)</text>
        <line x1="200" y1="78" x2="223" y2="78" stroke="#15803d" stroke-width="2.5" marker-end="url(#arrG)"/>

        <!-- 3 Katak -->
        <rect x="228" y="42" width="76" height="72" rx="14" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
        <text x="266" y="74" font-size="26">🐸</text>
        <text x="266" y="99" font-size="11.5" font-weight="800" fill="#075985">Katak</text>
        <text x="266" y="136" font-size="11" font-weight="700" fill="#334155">(3)</text>
        <line x1="306" y1="78" x2="329" y2="78" stroke="#15803d" stroke-width="2.5" marker-end="url(#arrG)"/>

        <!-- 4 Ular -->
        <rect x="334" y="42" width="76" height="72" rx="14" fill="#ffedd5" stroke="#ea580c" stroke-width="2"/>
        <text x="372" y="74" font-size="26">🐍</text>
        <text x="372" y="99" font-size="11.5" font-weight="800" fill="#9a3412">Ular</text>
        <text x="372" y="136" font-size="11" font-weight="700" fill="#334155">(4)</text>
        <line x1="412" y1="78" x2="435" y2="78" stroke="#15803d" stroke-width="2.5" marker-end="url(#arrG)"/>

        <!-- 5 Elang -->
        <rect x="440" y="42" width="84" height="72" rx="14" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>
        <text x="482" y="74" font-size="26">🦅</text>
        <text x="482" y="99" font-size="11.5" font-weight="800" fill="#991b1b">Elang</text>
        <text x="482" y="136" font-size="11" font-weight="700" fill="#334155">(5)</text>

        <text x="270" y="24" font-size="12" font-weight="700" fill="#166534">Arah panah menunjukkan aliran energi (dimakan oleh)</text>
      </g>
    </svg>`
  },

  metamorfosis_kupu: {
    title: "Siklus Hidup Kupu-kupu (Metamorfosis Sempurna)",
    svg: `<svg viewBox="0 0 460 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Siklus Hidup Kupu-kupu">
      <rect width="460" height="220" rx="14" fill="#fffaf0" stroke="#f0d9a8"/>
      <defs>
        <marker id="arrO" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill="#d97706"/>
        </marker>
      </defs>
      <g font-family="Segoe UI, Arial, sans-serif" text-anchor="middle">
        <!-- Circle guide -->
        <circle cx="230" cy="112" r="76" fill="none" stroke="#f3d28f" stroke-width="3" stroke-dasharray="6,6"/>
        <!-- Stage 1 -->
        <circle cx="230" cy="38" r="30" fill="#ffffff" stroke="#d97706" stroke-width="2"/>
        <text x="230" y="42" font-size="22">🥚</text>
        <text x="230" y="79" font-size="11" font-weight="800" fill="#92400e">Tahap 1</text>

        <!-- Stage 2 -->
        <circle cx="348" cy="112" r="32" fill="#ffffff" stroke="#16a34a" stroke-width="2"/>
        <text x="348" y="117" font-size="24">🐛</text>
        <text x="348" y="158" font-size="11" font-weight="800" fill="#166534">Tahap 2</text>

        <!-- Stage 3 -->
        <circle cx="230" cy="182" r="30" fill="#fef3c7" stroke="#b45309" stroke-width="2"/>
        <text x="230" y="187" font-size="20">🟤</text>
        <text x="230" y="142" font-size="11" font-weight="800" fill="#92400e">Tahap 3</text>

        <!-- Stage 4 -->
        <circle cx="112" cy="112" r="32" fill="#ffffff" stroke="#2563eb" stroke-width="2"/>
        <text x="112" y="117" font-size="24">🦋</text>
        <text x="112" y="158" font-size="11" font-weight="800" fill="#1e40af">Tahap 4</text>

        <!-- Arrows -->
        <path d="M264 46 Q314 56 332 78" fill="none" stroke="#d97706" stroke-width="2.5" marker-end="url(#arrO)"/>
        <path d="M332 146 Q304 176 266 180" fill="none" stroke="#d97706" stroke-width="2.5" marker-end="url(#arrO)"/>
        <path d="M194 180 Q154 176 128 146" fill="none" stroke="#d97706" stroke-width="2.5" marker-end="url(#arrO)"/>
        <path d="M128 78 Q148 52 194 46" fill="none" stroke="#d97706" stroke-width="2.5" marker-end="url(#arrO)"/>

        <text x="230" y="114" font-size="11" font-weight="800" fill="#78350f">Siklus</text>
        <text x="230" y="127" font-size="11" font-weight="800" fill="#78350f">Kupu-kupu</text>
      </g>
    </svg>`
  },

  rangka_sendi: {
    title: "Diagram Bagian Rangka & Sendi Manusia",
    svg: `<svg viewBox="0 0 420 260" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Rangka dan Sendi Manusia">
      <rect width="420" height="260" rx="14" fill="#f8fafc" stroke="#cbd5e1"/>
      <!-- Skull (1) -->
      <circle cx="150" cy="48" r="24" fill="#f1f5f9" stroke="#475569" stroke-width="2.2"/>
      <circle cx="142" cy="46" r="3" fill="#475569"/><circle cx="158" cy="46" r="3" fill="#475569"/>
      <!-- Spine & Ribs (2) -->
      <line x1="150" y1="72" x2="150" y2="165" stroke="#475569" stroke-width="6" stroke-linecap="round"/>
      <ellipse cx="150" cy="112" rx="30" ry="26" fill="none" stroke="#64748b" stroke-width="4"/>
      <line x1="124" y1="102" x2="176" y2="102" stroke="#64748b" stroke-width="3"/>
      <line x1="122" y1="114" x2="178" y2="114" stroke="#64748b" stroke-width="3"/>
      <line x1="126" y1="126" x2="174" y2="126" stroke="#64748b" stroke-width="3"/>
      <!-- Shoulders (3 - sendi peluru) -->
      <line x1="112" y1="90" x2="188" y2="90" stroke="#475569" stroke-width="5"/>
      <circle cx="188" cy="90" r="8" fill="#f59e0b" stroke="#b45309" stroke-width="2"/>
      <!-- Arms (4 - sendi engsel elbow) -->
      <line x1="188" y1="90" x2="206" y2="134" stroke="#64748b" stroke-width="5" stroke-linecap="round"/>
      <circle cx="206" cy="134" r="7" fill="#0ea5e9" stroke="#0369a1" stroke-width="2"/>
      <line x1="206" y1="134" x2="216" y2="178" stroke="#64748b" stroke-width="5" stroke-linecap="round"/>
      <!-- Left arm -->
      <line x1="112" y1="90" x2="94" y2="134" stroke="#64748b" stroke-width="5" stroke-linecap="round"/>
      <line x1="94" y1="134" x2="86" y2="178" stroke="#64748b" stroke-width="5" stroke-linecap="round"/>
      <!-- Pelvis & Legs -->
      <path d="M126 164 L174 164 L164 184 L136 184 Z" fill="#e2e8f0" stroke="#475569" stroke-width="2"/>
      <line x1="136" y1="184" x2="132" y2="238" stroke="#64748b" stroke-width="6" stroke-linecap="round"/>
      <line x1="164" y1="184" x2="168" y2="238" stroke="#64748b" stroke-width="6" stroke-linecap="round"/>
      <!-- Callouts -->
      <g font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700">
        <line x1="174" y1="46" x2="262" y2="46" stroke="#334155" stroke-dasharray="3,2"/>
        <circle cx="276" cy="46" r="12" fill="#475569"/><text x="276" y="50" text-anchor="middle" fill="#fff">1</text>
        <text x="295" y="50" fill="#1e293b">Tengkorak</text>

        <line x1="196" y1="90" x2="262" y2="90" stroke="#334155" stroke-dasharray="3,2"/>
        <circle cx="276" cy="90" r="12" fill="#d97706"/><text x="276" y="94" text-anchor="middle" fill="#fff">2</text>
        <text x="295" y="94" fill="#1e293b">Sendi bahu</text>

        <line x1="213" y1="134" x2="262" y2="136" stroke="#334155" stroke-dasharray="3,2"/>
        <circle cx="276" cy="136" r="12" fill="#0284c7"/><text x="276" y="140" text-anchor="middle" fill="#fff">3</text>
        <text x="295" y="140" fill="#1e293b">Sendi siku</text>

        <line x1="176" y1="118" x2="262" y2="186" stroke="#334155" stroke-dasharray="3,2"/>
        <circle cx="276" cy="186" r="12" fill="#15803d"/><text x="276" y="190" text-anchor="middle" fill="#fff">4</text>
        <text x="295" y="190" fill="#1e293b">Tulang rusuk</text>
      </g>
    </svg>`
  },

  mata: {
    title: "Penampang Indra Penglihatan (Mata Manusia)",
    svg: `<svg viewBox="0 0 430 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bagian Mata Manusia">
      <rect width="430" height="220" rx="14" fill="#f5f8ff" stroke="#cbd8f0"/>
      <!-- Eyeball outer -->
      <circle cx="155" cy="112" r="76" fill="#ffffff" stroke="#3b5b92" stroke-width="4"/>
      <!-- Cornea bulge (1) -->
      <path d="M88 78 Q62 112 88 146" fill="#dbeafe" stroke="#2563eb" stroke-width="3"/>
      <!-- Iris (2) -->
      <line x1="94" y1="80" x2="94" y2="98" stroke="#0f766e" stroke-width="7" stroke-linecap="round"/>
      <line x1="94" y1="126" x2="94" y2="144" stroke="#0f766e" stroke-width="7" stroke-linecap="round"/>
      <!-- Lens (3) -->
      <ellipse cx="116" cy="112" rx="12" ry="26" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="2"/>
      <!-- Retina inner arc (4) -->
      <path d="M180 42 A70 70 0 0 1 180 182" fill="none" stroke="#dc2626" stroke-width="5"/>
      <!-- Optic nerve (5) -->
      <rect x="228" y="100" width="38" height="24" rx="4" fill="#f59e0b" stroke="#b45309" stroke-width="2"/>
      <!-- Light ray -->
      <line x1="25" y1="112" x2="224" y2="112" stroke="#eab308" stroke-width="2" stroke-dasharray="5,4"/>
      <!-- Callouts -->
      <g font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700">
        <line x1="74" y1="90" x2="290" y2="44" stroke="#334155" stroke-dasharray="3,2"/>
        <circle cx="304" cy="44" r="12" fill="#1d4ed8"/><text x="304" y="48" text-anchor="middle" fill="#fff">1</text>
        <text x="323" y="48" fill="#1e293b">Bagian 1</text>

        <line x1="96" y1="86" x2="290" y2="82" stroke="#334155" stroke-dasharray="3,2"/>
        <circle cx="304" cy="82" r="12" fill="#0f766e"/><text x="304" y="86" text-anchor="middle" fill="#fff">2</text>
        <text x="323" y="86" fill="#1e293b">Bagian 2</text>

        <line x1="126" y1="120" x2="290" y2="120" stroke="#334155" stroke-dasharray="3,2"/>
        <circle cx="304" cy="120" r="12" fill="#2563eb"/><text x="304" y="124" text-anchor="middle" fill="#fff">3</text>
        <text x="323" y="124" fill="#1e293b">Bagian 3</text>

        <line x1="212" y1="158" x2="290" y2="158" stroke="#334155" stroke-dasharray="3,2"/>
        <circle cx="304" cy="158" r="12" fill="#dc2626"/><text x="304" y="162" text-anchor="middle" fill="#fff">4</text>
        <text x="323" y="162" fill="#1e293b">Bagian 4</text>

        <line x1="266" y1="112" x2="290" y2="194" stroke="#334155" stroke-dasharray="3,2"/>
        <circle cx="304" cy="194" r="12" fill="#b45309"/><text x="304" y="198" text-anchor="middle" fill="#fff">5</text>
        <text x="323" y="198" fill="#1e293b">Bagian 5</text>
      </g>
    </svg>`
  },

  telinga: {
    title: "Penampang Indra Pendengaran (Telinga Manusia)",
    svg: `<svg viewBox="0 0 460 210" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bagian Telinga Manusia">
      <rect width="460" height="210" rx="14" fill="#fff8f4" stroke="#ebd1c2"/>
      <!-- 1. Daun telinga -->
      <path d="M52 58 C24 58 22 142 54 152 C74 158 76 130 62 126" fill="#f7c8ae" stroke="#a66444" stroke-width="2.5"/>
      <!-- Ear canal -->
      <path d="M62 96 L156 96 L156 122 L62 122" fill="#fde3d3" stroke="#a66444" stroke-width="2"/>
      <!-- 2. Gendang telinga -->
      <ellipse cx="160" cy="109" rx="6" ry="18" fill="#fb7185" stroke="#be123c" stroke-width="2"/>
      <!-- 3. Tulang pendengaran -->
      <path d="M168 106 L192 98 L210 112" fill="none" stroke="#64748b" stroke-width="5" stroke-linecap="round"/>
      <!-- 4. Koklea -->
      <path d="M236 116 C236 86 276 86 276 116 C276 138 248 138 248 118 C248 106 264 106 264 116" fill="#c4b5fd" stroke="#6d28d9" stroke-width="3"/>
      <!-- 5. Saraf pendengaran -->
      <path d="M276 112 L322 104" stroke="#f59e0b" stroke-width="8" stroke-linecap="round"/>
      <!-- Callouts -->
      <g font-family="Segoe UI, Arial, sans-serif" font-size="11.5" font-weight="700" text-anchor="middle">
        <circle cx="48" cy="36" r="12" fill="#147a4f"/><text x="48" y="40" fill="#fff">1</text>
        <text x="48" y="182" fill="#1e293b">Daun telinga</text>

        <circle cx="160" cy="60" r="12" fill="#be123c"/><text x="160" y="64" fill="#fff">2</text>
        <text x="160" y="182" fill="#1e293b">Gendang telinga</text>

        <circle cx="198" cy="60" r="12" fill="#475569"/><text x="198" y="64" fill="#fff">3</text>
        <text x="200" y="158" fill="#1e293b">Tulang pendengaran</text>

        <circle cx="260" cy="60" r="12" fill="#6d28d9"/><text x="260" y="64" fill="#fff">4</text>
        <text x="280" y="182" fill="#1e293b">Koklea (Rumah siput)</text>

        <circle cx="332" cy="104" r="12" fill="#b45309"/><text x="332" y="108" fill="#fff">5</text>
        <text x="394" y="108" fill="#1e293b">Ke otak</text>
      </g>
    </svg>`
  },

  cermin_datar: {
    title: "Skema Pemantulan Cahaya pada Cermin Datar",
    svg: `<svg viewBox="0 0 420 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Pemantulan Cahaya pada Cermin Datar">
      <rect width="420" height="220" rx="14" fill="#f8fafc" stroke="#cbd5e1"/>
      <defs>
        <marker id="arrY" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill="#d97706"/>
        </marker>
      </defs>
      <!-- Mirror -->
      <rect x="60" y="166" width="300" height="10" fill="#94a3b8" stroke="#475569"/>
      <g stroke="#475569" stroke-width="1.5">
        <line x1="70" y1="176" x2="60" y2="188"/><line x1="100" y1="176" x2="90" y2="188"/>
        <line x1="130" y1="176" x2="120" y2="188"/><line x1="160" y1="176" x2="150" y2="188"/>
        <line x1="190" y1="176" x2="180" y2="188"/><line x1="220" y1="176" x2="210" y2="188"/>
        <line x1="250" y1="176" x2="240" y2="188"/><line x1="280" y1="176" x2="270" y2="188"/>
        <line x1="310" y1="176" x2="300" y2="188"/><line x1="340" y1="176" x2="330" y2="188"/>
      </g>
      <!-- Normal line -->
      <line x1="210" y1="36" x2="210" y2="166" stroke="#1d4ed8" stroke-width="2" stroke-dasharray="6,5"/>
      <!-- Incoming & reflected rays -->
      <line x1="92" y1="54" x2="207" y2="163" stroke="#d97706" stroke-width="3" marker-end="url(#arrY)"/>
      <line x1="210" y1="166" x2="325" y2="57" stroke="#d97706" stroke-width="3" marker-end="url(#arrY)"/>
      <!-- Angle arcs -->
      <path d="M180 137 A42 42 0 0 1 210 124" fill="none" stroke="#16a34a" stroke-width="2.5"/>
      <path d="M210 124 A42 42 0 0 1 240 137" fill="none" stroke="#dc2626" stroke-width="2.5"/>
      <g font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="700">
        <text x="210" y="28" text-anchor="middle" fill="#1d4ed8">Garis Normal</text>
        <text x="90" y="46" fill="#b45309">Sinar datang</text>
        <text x="285" y="46" fill="#b45309">Sinar pantul</text>
        <text x="180" y="116" fill="#166534">Sudut i</text>
        <text x="220" y="116" fill="#991b1b">Sudut r</text>
        <text x="210" y="206" text-anchor="middle" fill="#334155">Cermin Datar</text>
      </g>
    </svg>`
  },

  perpindahan_kalor: {
    title: "Skema Tiga Cara Perpindahan Kalor",
    svg: `<svg viewBox="0 0 430 230" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Perpindahan Kalor Konduksi Konveksi Radiasi">
      <rect width="430" height="230" rx="14" fill="#fffaf5" stroke="#edd4bc"/>
      <!-- Flame -->
      <path d="M168 188 Q178 156 188 188 Q196 150 206 188 Q214 158 222 188 Z" fill="#f97316" stroke="#c2410c" stroke-width="1.5"/>
      <rect x="148" y="188" width="96" height="14" rx="4" fill="#475569"/>
      <!-- Pot -->
      <rect x="134" y="102" width="124" height="58" rx="8" fill="#cbd5e1" stroke="#334155" stroke-width="2.5"/>
      <!-- Water inside -->
      <rect x="138" y="114" width="116" height="42" rx="4" fill="#60a5fa" opacity="0.75"/>
      <!-- Handle (A - Konduksi) -->
      <rect x="258" y="114" width="84" height="12" rx="5" fill="#94a3b8" stroke="#334155" stroke-width="2"/>
      <!-- Convection arrows (B) -->
      <path d="M178 150 Q165 134 178 122 M214 122 Q227 134 214 150" fill="none" stroke="#1e3a8a" stroke-width="2.5"/>
      <!-- Radiation waves (C) -->
      <path d="M132 174 Q112 166 96 174 M130 162 Q110 152 94 160" fill="none" stroke="#dc2626" stroke-width="2.5" stroke-linecap="round"/>
      <g font-family="Segoe UI, Arial, sans-serif" font-size="12" font-weight="800" text-anchor="middle">
        <circle cx="300" cy="84" r="14" fill="#0f766e"/><text x="300" y="88" fill="#fff">A</text>
        <text x="300" y="64" fill="#0f766e">Gagang logam panas</text>
        <line x1="300" y1="98" x2="300" y2="114" stroke="#0f766e" stroke-dasharray="3,2"/>

        <circle cx="196" cy="64" r="14" fill="#1d4ed8"/><text x="196" y="68" fill="#fff">B</text>
        <text x="196" y="42" fill="#1d4ed8">Air mendidih berputar</text>
        <line x1="196" y1="78" x2="196" y2="114" stroke="#1d4ed8" stroke-dasharray="3,2"/>

        <circle cx="72" cy="164" r="14" fill="#dc2626"/><text x="72" y="168" fill="#fff">C</text>
        <text x="72" y="196" fill="#dc2626">Panas terasa</text>
        <text x="72" y="210" fill="#dc2626">di samping api</text>
      </g>
    </svg>`
  },

  perubahan_energi: {
    title: "Skema Aliran Perubahan Energi PLTA",
    svg: `<svg viewBox="0 0 520 150" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Perubahan Energi PLTA">
      <rect width="520" height="150" rx="14" fill="#f0f9ff" stroke="#bae6fd"/>
      <defs>
        <marker id="arrB" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill="#0284c7"/>
        </marker>
      </defs>
      <g font-family="Segoe UI, Arial, sans-serif" text-anchor="middle">
        <rect x="16" y="38" width="102" height="72" rx="12" fill="#dbeafe" stroke="#0284c7" stroke-width="2"/>
        <text x="67" y="68" font-size="24">💧</text>
        <text x="67" y="92" font-size="11" font-weight="800" fill="#0c4a6e">Air Terjun</text>
        <text x="67" y="105" font-size="10" fill="#0369a1">(Tahap 1)</text>
        <line x1="120" y1="74" x2="142" y2="74" stroke="#0284c7" stroke-width="2.5" marker-end="url(#arrB)"/>

        <rect x="148" y="38" width="102" height="72" rx="12" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
        <text x="199" y="68" font-size="24">⚙️</text>
        <text x="199" y="92" font-size="11" font-weight="800" fill="#166534">Turbin Berputar</text>
        <text x="199" y="105" font-size="10" fill="#15803d">(Tahap 2)</text>
        <line x1="252" y1="74" x2="274" y2="74" stroke="#0284c7" stroke-width="2.5" marker-end="url(#arrB)"/>

        <rect x="280" y="38" width="102" height="72" rx="12" fill="#fef9c3" stroke="#ca8a04" stroke-width="2"/>
        <text x="331" y="68" font-size="24">⚡</text>
        <text x="331" y="92" font-size="11" font-weight="800" fill="#854d0e">Generator</text>
        <text x="331" y="105" font-size="10" fill="#a16207">(Tahap 3)</text>
        <line x1="384" y1="74" x2="406" y2="74" stroke="#0284c7" stroke-width="2.5" marker-end="url(#arrB)"/>

        <rect x="412" y="38" width="92" height="72" rx="12" fill="#ffedd5" stroke="#ea580c" stroke-width="2"/>
        <text x="458" y="68" font-size="24">💡</text>
        <text x="458" y="92" font-size="11" font-weight="800" fill="#9a3412">Lampu Rumah</text>
        <text x="458" y="105" font-size="10" fill="#c2410c">(Tahap 4)</text>

        <text x="260" y="23" font-size="11.5" font-weight="800" fill="#0c4a6e">Pembangkit Listrik Tenaga Air (PLTA)</text>
      </g>
    </svg>`
  },

  tata_surya: {
    title: "Urutan Planet dalam Tata Surya",
    svg: `<svg viewBox="0 0 540 165" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Urutan Planet Tata Surya">
      <rect width="540" height="165" rx="14" fill="#0f172a"/>
      <!-- Sun -->
      <circle cx="14" cy="84" r="52" fill="#f59e0b"/>
      <circle cx="14" cy="84" r="42" fill="#fbbf24"/>
      <g font-family="Segoe UI, Arial, sans-serif" text-anchor="middle" fill="#e2e8f0" font-weight="700">
        <text x="30" y="148" font-size="10" fill="#fde68a">Matahari</text>
        <!-- 1 Merkurius -->
        <circle cx="94" cy="84" r="7" fill="#a8a29e"/><text x="94" y="114" font-size="11">1</text>
        <!-- 2 Venus -->
        <circle cx="132" cy="84" r="11" fill="#eab308"/><text x="132" y="114" font-size="11">2</text>
        <!-- 3 Bumi -->
        <circle cx="176" cy="84" r="12" fill="#3b82f6"/><path d="M170 78 Q178 76 180 86 Q174 90 170 84 Z" fill="#22c55e"/><text x="176" y="114" font-size="11">3</text>
        <!-- 4 Mars -->
        <circle cx="220" cy="84" r="9" fill="#dc2626"/><text x="220" y="114" font-size="11">4</text>
        <!-- Asteroid belt -->
        <line x1="246" y1="36" x2="246" y2="132" stroke="#64748b" stroke-width="2" stroke-dasharray="3,6"/>
        <text x="246" y="28" font-size="9" fill="#94a3b8">Sabuk Asteroid</text>
        <!-- 5 Jupiter -->
        <circle cx="294" cy="84" r="24" fill="#d97706"/><ellipse cx="294" cy="88" rx="22" ry="5" fill="#fef3c7" opacity="0.45"/><text x="294" y="128" font-size="11">5</text>
        <!-- 6 Saturnus -->
        <ellipse cx="368" cy="84" rx="34" ry="8" fill="none" stroke="#fde68a" stroke-width="4" transform="rotate(-14 368 84)"/>
        <circle cx="368" cy="84" r="18" fill="#eab308"/><text x="368" y="128" font-size="11">6</text>
        <!-- 7 Uranus -->
        <circle cx="442" cy="84" r="14" fill="#67e8f9"/><text x="442" y="128" font-size="11">7</text>
        <!-- 8 Neptunus -->
        <circle cx="496" cy="84" r="14" fill="#2563eb"/><text x="496" y="128" font-size="11">8</text>
      </g>
    </svg>`
  },

  rotasi_bumi: {
    title: "Skema Rotasi Bumi (Siang dan Malam)",
    svg: `<svg viewBox="0 0 430 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Rotasi Bumi Siang dan Malam">
      <rect width="430" height="220" rx="14" fill="#0f172a"/>
      <!-- Sun rays from left -->
      <circle cx="24" cy="110" r="46" fill="#fbbf24"/>
      <g stroke="#fde047" stroke-width="2.5" stroke-dasharray="5,5">
        <line x1="78" y1="74" x2="180" y2="74"/>
        <line x1="82" y1="110" x2="180" y2="110"/>
        <line x1="78" y1="146" x2="180" y2="146"/>
      </g>
      <!-- Earth -->
      <circle cx="272" cy="110" r="56" fill="#1e3a8a" stroke="#60a5fa" stroke-width="2"/>
      <!-- Day side half -->
      <path d="M272 54 A56 56 0 0 0 272 166 Z" fill="#60a5fa"/>
      <path d="M242 90 Q258 84 264 106 Q254 124 238 112 Z" fill="#22c55e" opacity="0.85"/>
      <!-- Axis tilted -->
      <line x1="296" y1="36" x2="248" y2="184" stroke="#f8fafc" stroke-width="2.5" stroke-dasharray="5,4"/>
      <!-- Rotation curved arrow -->
      <path d="M226 160 Q272 184 322 156" fill="none" stroke="#f59e0b" stroke-width="3"/>
      <g font-family="Segoe UI, Arial, sans-serif" font-size="11.5" font-weight="700" text-anchor="middle">
        <text x="128" y="34" fill="#fde68a">Sinar Matahari</text>
        <text x="242" y="114" fill="#0f172a">SIANG (A)</text>
        <text x="302" y="114" fill="#f8fafc">MALAM (B)</text>
        <text x="318" y="32" fill="#e2e8f0">Poros Bumi (23,5°)</text>
        <text x="272" y="202" fill="#fcd34d">Arah rotasi: Barat → Timur</text>
      </g>
    </svg>`
  }
};
