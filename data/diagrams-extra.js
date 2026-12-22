// Extra SVG diagram library for Try Out Batch 2–7
// Extends window.SCIENCE_DIAGRAMS without altering Batch 1 diagrams.
window.SCIENCE_DIAGRAMS = window.SCIENCE_DIAGRAMS || {};

Object.assign(window.SCIENCE_DIAGRAMS, {
  jaring_makanan: {
    title: "Diagram Jaring-Jaring Makanan Padang Rumput",
    svg: `<svg viewBox="0 0 540 260" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Jaring-jaring Makanan Padang Rumput">
      <rect width="540" height="260" rx="14" fill="#f4faf2" stroke="#c5dfc0"/>
      <defs>
        <marker id="arrJM" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill="#15803d"/>
        </marker>
      </defs>
      <g font-family="Segoe UI, Arial, sans-serif" text-anchor="middle">
        <text x="270" y="24" font-size="13" font-weight="800" fill="#166534">Jaring-Jaring Makanan (panah = aliran energi / dimakan oleh)</text>
        <!-- Arrows -->
        <g stroke="#15803d" stroke-width="2" marker-end="url(#arrJM)">
          <line x1="98" y1="186" x2="178" y2="112"/>
          <line x1="98" y1="196" x2="178" y2="196"/>
          <line x1="258" y1="96" x2="320" y2="96"/>
          <line x1="258" y1="112" x2="320" y2="176"/>
          <line x1="258" y1="186" x2="320" y2="186"/>
          <line x1="258" y1="198" x2="432" y2="152"/>
          <line x1="398" y1="96" x2="436" y2="128"/>
          <line x1="398" y1="184" x2="436" y2="156"/>
        </g>
        <!-- 1 Rumput -->
        <rect x="20" y="168" width="78" height="58" rx="12" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>
        <text x="59" y="194" font-size="20">🌿</text>
        <text x="59" y="214" font-size="11" font-weight="700" fill="#166534">1. Rumput</text>
        <!-- 2 Belalang -->
        <rect x="180" y="68" width="78" height="58" rx="12" fill="#fef9c3" stroke="#ca8a04" stroke-width="2"/>
        <text x="219" y="94" font-size="20">🦗</text>
        <text x="219" y="114" font-size="11" font-weight="700" fill="#854d0e">2. Belalang</text>
        <!-- 3 Tikus -->
        <rect x="180" y="168" width="78" height="58" rx="12" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
        <text x="219" y="194" font-size="20">🐭</text>
        <text x="219" y="214" font-size="11" font-weight="700" fill="#92400e">3. Tikus</text>
        <!-- 4 Katak -->
        <rect x="322" y="68" width="76" height="58" rx="12" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
        <text x="360" y="94" font-size="20">🐸</text>
        <text x="360" y="114" font-size="11" font-weight="700" fill="#075985">4. Katak</text>
        <!-- 5 Ular -->
        <rect x="322" y="156" width="76" height="58" rx="12" fill="#ffedd5" stroke="#ea580c" stroke-width="2"/>
        <text x="360" y="182" font-size="20">🐍</text>
        <text x="360" y="202" font-size="11" font-weight="700" fill="#9a3412">5. Ular</text>
        <!-- 6 Elang -->
        <rect x="438" y="112" width="82" height="62" rx="12" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>
        <text x="479" y="139" font-size="22">🦅</text>
        <text x="479" y="160" font-size="11" font-weight="800" fill="#991b1b">6. Elang</text>
      </g>
    </svg>`
  },

  pembangkit_plta: {
    title: "Skema Pembangkit Listrik Tenaga Air (PLTA)",
    svg: `<svg viewBox="0 0 540 230" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Skema PLTA">
      <rect width="540" height="230" rx="14" fill="#f0f9ff" stroke="#bae6fd"/>
      <g font-family="Segoe UI, Arial, sans-serif">
        <!-- Reservoir / Waduk -->
        <rect x="20" y="55" width="130" height="90" rx="8" fill="#38bdf8" stroke="#0284c7" stroke-width="2"/>
        <text x="85" y="98" text-anchor="middle" font-size="12" font-weight="800" fill="#0c4a6e">Waduk</text>
        <text x="85" y="114" text-anchor="middle" font-size="11" fill="#0c4a6e">(Energi Potensial)</text>
        <!-- Dam wall -->
        <polygon points="150,45 190,45 210,190 150,190" fill="#64748b" stroke="#334155" stroke-width="2"/>
        <!-- Pipe -->
        <path d="M150,122 L250,165" stroke="#0369a1" stroke-width="16" stroke-linecap="round"/>
        <path d="M150,122 L250,165" stroke="#7dd3fc" stroke-width="7" stroke-linecap="round"/>
        <!-- Turbine -->
        <circle cx="275" cy="170" r="28" fill="#fef3c7" stroke="#b45309" stroke-width="2.5"/>
        <line x1="255" y1="170" x2="295" y2="170" stroke="#b45309" stroke-width="3"/>
        <line x1="275" y1="150" x2="275" y2="190" stroke="#b45309" stroke-width="3"/>
        <text x="275" y="214" text-anchor="middle" font-size="11" font-weight="700" fill="#78350f">Turbin</text>
        <!-- Shaft to Generator -->
        <line x1="303" y1="170" x2="345" y2="170" stroke="#334155" stroke-width="6"/>
        <!-- Generator -->
        <rect x="345" y="138" width="84" height="62" rx="10" fill="#dcfce7" stroke="#15803d" stroke-width="2"/>
        <text x="387" y="166" text-anchor="middle" font-size="11.5" font-weight="800" fill="#166534">Generator</text>
        <text x="387" y="182" text-anchor="middle" font-size="10" fill="#166534">Listrik</text>
        <!-- Wire to House -->
        <path d="M429,155 L465,125 L495,125" fill="none" stroke="#eab308" stroke-width="3"/>
        <rect x="462" y="138" width="58" height="44" rx="6" fill="#fff7ed" stroke="#ea580c" stroke-width="2"/>
        <polygon points="456,140 491,115 526,140" fill="#ea580c"/>
        <text x="491" y="166" text-anchor="middle" font-size="10.5" font-weight="700" fill="#9a3412">Rumah</text>
        <!-- Callout Numbers -->
        <g font-size="12" font-weight="800" text-anchor="middle">
          <circle cx="85" cy="40" r="12" fill="#0284c7"/><text x="85" y="44" fill="#fff">1</text>
          <circle cx="205" cy="128" r="12" fill="#0284c7"/><text x="205" y="132" fill="#fff">2</text>
          <circle cx="275" cy="126" r="12" fill="#b45309"/><text x="275" y="130" fill="#fff">3</text>
          <circle cx="387" cy="120" r="12" fill="#15803d"/><text x="387" y="124" fill="#fff">4</text>
        </g>
        <text x="270" y="22" text-anchor="middle" font-size="12.5" font-weight="800" fill="#0c4a6e">Tahap Perubahan Energi pada PLTA</text>
      </g>
    </svg>`
  },

  energi_terbarukan: {
    title: "Perbandingan Sumber Energi Terbarukan dan Tidak Terbarukan",
    svg: `<svg viewBox="0 0 540 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sumber Energi">
      <rect width="540" height="200" rx="14" fill="#f8fafc" stroke="#cbd5e1"/>
      <g font-family="Segoe UI, Arial, sans-serif" text-anchor="middle">
        <text x="270" y="26" font-size="13" font-weight="800" fill="#0f172a">Kelompok Sumber Energi di Bumi</text>
        <!-- Box 1: Panel Surya -->
        <rect x="24" y="46" width="112" height="126" rx="12" fill="#fef9c3" stroke="#ca8a04" stroke-width="2"/>
        <text x="80" y="92" font-size="34">☀️</text>
        <text x="80" y="124" font-size="12" font-weight="800" fill="#854d0e">1. Surya</text>
        <text x="80" y="142" font-size="10.5" fill="#713f12">Panel Surya</text>
        <!-- Box 2: Angin -->
        <rect x="150" y="46" width="112" height="126" rx="12" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>
        <text x="206" y="92" font-size="34">🌬️</text>
        <text x="206" y="124" font-size="12" font-weight="800" fill="#075985">2. Angin</text>
        <text x="206" y="142" font-size="10.5" fill="#0c4a6e">Turbin Bayu</text>
        <!-- Box 3: Batu Bara -->
        <rect x="276" y="46" width="112" height="126" rx="12" fill="#e2e8f0" stroke="#475569" stroke-width="2"/>
        <text x="332" y="92" font-size="34">🪨</text>
        <text x="332" y="124" font-size="12" font-weight="800" fill="#1e293b">3. Batu Bara</text>
        <text x="332" y="142" font-size="10.5" fill="#334155">Bahan Bakar Fosil</text>
        <!-- Box 4: Panas Bumi -->
        <rect x="402" y="46" width="114" height="126" rx="12" fill="#ffedd5" stroke="#ea580c" stroke-width="2"/>
        <text x="459" y="92" font-size="34">🌋</text>
        <text x="459" y="124" font-size="12" font-weight="800" fill="#9a3412">4. Geotermal</text>
        <text x="459" y="142" font-size="10.5" fill="#7c2d12">Panas Bumi</text>
      </g>
    </svg>`
  },

  mekanisme_napas: {
    title: "Perbandingan Inspirasi dan Ekspirasi (Pernapasan Perut)",
    svg: `<svg viewBox="0 0 520 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Mekanisme Pernapasan">
      <rect width="520" height="220" rx="14" fill="#f0f9ff" stroke="#bae6fd"/>
      <g font-family="Segoe UI, Arial, sans-serif" text-anchor="middle">
        <!-- Panel A: Inspirasi -->
        <rect x="22" y="20" width="224" height="180" rx="14" fill="#ffffff" stroke="#0284c7" stroke-width="2"/>
        <text x="134" y="44" font-size="13" font-weight="800" fill="#0369a1">Kondisi A (Udara Masuk)</text>
        <rect x="126" y="54" width="16" height="30" rx="5" fill="#f6c7b6" stroke="#b56c4d"/>
        <ellipse cx="102" cy="116" rx="34" ry="38" fill="#fbcfe8" stroke="#be185d" stroke-width="2"/>
        <ellipse cx="166" cy="116" rx="34" ry="38" fill="#fbcfe8" stroke="#be185d" stroke-width="2"/>
        <line x1="74" y1="168" x2="194" y2="168" stroke="#ea580c" stroke-width="6" stroke-linecap="round"/>
        <text x="134" y="188" font-size="11" font-weight="700" fill="#7c2d12">Diafragma mendatar (turun)</text>
        <!-- Panel B: Ekspirasi -->
        <rect x="274" y="20" width="224" height="180" rx="14" fill="#ffffff" stroke="#64748b" stroke-width="2"/>
        <text x="386" y="44" font-size="13" font-weight="800" fill="#334155">Kondisi B (Udara Keluar)</text>
        <rect x="378" y="54" width="16" height="30" rx="5" fill="#f6c7b6" stroke="#b56c4d"/>
        <ellipse cx="362" cy="114" rx="26" ry="30" fill="#f9a8d4" stroke="#9d174d" stroke-width="2"/>
        <ellipse cx="410" cy="114" rx="26" ry="30" fill="#f9a8d4" stroke="#9d174d" stroke-width="2"/>
        <path d="M326,168 Q386,136 446,168" fill="none" stroke="#ea580c" stroke-width="6" stroke-linecap="round"/>
        <text x="386" y="188" font-size="11" font-weight="700" fill="#7c2d12">Diafragma melengkung (naik)</text>
      </g>
    </svg>`
  },

  jenis_sendi: {
    title: "Jenis-Jenis Sendi pada Tubuh Manusia",
    svg: `<svg viewBox="0 0 540 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Jenis Sendi">
      <rect width="540" height="200" rx="14" fill="#f8faf5" stroke="#d9e5c3"/>
      <g font-family="Segoe UI, Arial, sans-serif" text-anchor="middle">
        <text x="270" y="26" font-size="13" font-weight="800" fill="#365314">Contoh 4 Jenis Persendian Manusia</text>
        <!-- 1. Engsel -->
        <rect x="22" y="44" width="114" height="134" rx="12" fill="#fff" stroke="#65a30d" stroke-width="2"/>
        <circle cx="79" cy="96" r="14" fill="#bef264" stroke="#4d7c0f" stroke-width="2"/>
        <rect x="71" y="58" width="16" height="32" rx="6" fill="#f1f5f9" stroke="#64748b"/>
        <rect x="71" y="104" width="16" height="32" rx="6" fill="#f1f5f9" stroke="#64748b"/>
        <text x="79" y="156" font-size="12" font-weight="800" fill="#365314">1. Siku &amp; Lutut</text>
        <text x="79" y="170" font-size="10.5" fill="#4d7c0f">Arah: 1 arah</text>
        <!-- 2. Peluru -->
        <rect x="150" y="44" width="114" height="134" rx="12" fill="#fff" stroke="#0284c7" stroke-width="2"/>
        <path d="M187,96 A20,20 0 0,1 227,96" fill="none" stroke="#0284c7" stroke-width="6"/>
        <circle cx="207" cy="98" r="12" fill="#7dd3fc" stroke="#0369a1" stroke-width="2"/>
        <rect x="199" y="110" width="16" height="28" rx="6" fill="#f1f5f9" stroke="#64748b"/>
        <text x="207" y="156" font-size="12" font-weight="800" fill="#075985">2. Bahu &amp; Panggul</text>
        <text x="207" y="170" font-size="10.5" fill="#0369a1">Arah: segala arah</text>
        <!-- 3. Pelana -->
        <rect x="278" y="44" width="114" height="134" rx="12" fill="#fff" stroke="#d97706" stroke-width="2"/>
        <path d="M312,92 Q335,112 358,92" fill="none" stroke="#f59e0b" stroke-width="7" stroke-linecap="round"/>
        <path d="M316,104 Q335,84 354,104" fill="none" stroke="#b45309" stroke-width="6" stroke-linecap="round"/>
        <text x="335" y="156" font-size="12" font-weight="800" fill="#92400e">3. Ibu Jari</text>
        <text x="335" y="170" font-size="10.5" fill="#b45309">Arah: 2 arah</text>
        <!-- 4. Putar -->
        <rect x="406" y="44" width="112" height="134" rx="12" fill="#fff" stroke="#9333ea" stroke-width="2"/>
        <circle cx="462" cy="98" r="20" fill="none" stroke="#c084fc" stroke-width="5" stroke-dasharray="6,4"/>
        <circle cx="462" cy="98" r="8" fill="#7e22ce"/>
        <text x="462" y="156" font-size="12" font-weight="800" fill="#581c87">4. Leher (Atlas)</text>
        <text x="462" y="170" font-size="10.5" fill="#7e22ce">Arah: memutar</text>
      </g>
    </svg>`
  },

  otot_antagonis: {
    title: "Cara Kerja Otot Biseps dan Triseps pada Lengan Atas",
    svg: `<svg viewBox="0 0 500 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Otot Biseps dan Triseps">
      <rect width="500" height="220" rx="14" fill="#fff7f7" stroke="#fecaca"/>
      <g font-family="Segoe UI, Arial, sans-serif">
        <text x="250" y="26" text-anchor="middle" font-size="13" font-weight="800" fill="#991b1b">Kerja Berlawanan (Antagonis) Otot Lengan Atas</text>
        <!-- Menekuk (Flexed) -->
        <rect x="24" y="42" width="212" height="160" rx="12" fill="#fff" stroke="#e5e7eb" stroke-width="1.5"/>
        <text x="130" y="64" text-anchor="middle" font-size="12" font-weight="800" fill="#1e293b">Saat Lengan Ditekuk</text>
        <path d="M70,136 L142,136 L186,84" fill="none" stroke="#cbd5e1" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
        <ellipse cx="106" cy="116" rx="28" ry="15" fill="#ef4444" stroke="#991b1b" stroke-width="1.8"/>
        <text x="106" y="120" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">1 (Memendek)</text>
        <ellipse cx="106" cy="152" rx="30" ry="7" fill="#fca5a5" stroke="#b91c1c" stroke-width="1.2"/>
        <text x="106" y="176" text-anchor="middle" font-size="10.5" font-weight="700" fill="#991b1b">2 (Mengendur)</text>
        <!-- Meluruskan (Extended) -->
        <rect x="264" y="42" width="212" height="160" rx="12" fill="#fff" stroke="#e5e7eb" stroke-width="1.5"/>
        <text x="370" y="64" text-anchor="middle" font-size="12" font-weight="800" fill="#1e293b">Saat Lengan Diluruskan</text>
        <line x1="296" y1="126" x2="444" y2="126" stroke="#cbd5e1" stroke-width="16" stroke-linecap="round"/>
        <ellipse cx="336" cy="109" rx="30" ry="7" fill="#fca5a5" stroke="#b91c1c" stroke-width="1.2"/>
        <text x="336" y="96" text-anchor="middle" font-size="10.5" font-weight="700" fill="#991b1b">1 (Relaksasi)</text>
        <ellipse cx="336" cy="144" rx="28" ry="13" fill="#ef4444" stroke="#991b1b" stroke-width="1.8"/>
        <text x="336" y="148" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">2 (Kontraksi)</text>
      </g>
    </svg>`
  },

  sistem_saraf: {
    title: "Alur Gerak Biasa dan Gerak Refleks pada Sistem Saraf",
    svg: `<svg viewBox="0 0 540 205" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Alur Sistem Saraf">
      <rect width="540" height="205" rx="14" fill="#faf5ff" stroke="#e9d5ff"/>
      <defs>
        <marker id="arrN" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <path d="M0,0 L7,3.5 L0,7 Z" fill="#7e22ce"/>
        </marker>
      </defs>
      <g font-family="Segoe UI, Arial, sans-serif" text-anchor="middle" font-size="11" font-weight="700">
        <!-- Row 1: Gerak Biasa -->
        <text x="270" y="26" font-size="13" font-weight="800" fill="#581c87">Perbandingan Jalur Gerak Biasa vs Gerak Refleks</text>
        <text x="80" y="54" fill="#6b21a8" font-size="11.5" font-weight="800">Jalur A (Biasa):</text>
        <rect x="20" y="64" width="84" height="36" rx="10" fill="#ede9fe" stroke="#7c3aed"/>
        <text x="62" y="86" fill="#4c1d95">Rangsang</text>
        <line x1="104" y1="82" x2="128" y2="82" stroke="#7e22ce" stroke-width="2" marker-end="url(#arrN)"/>
        <rect x="130" y="64" width="90" height="36" rx="10" fill="#ede9fe" stroke="#7c3aed"/>
        <text x="175" y="86" fill="#4c1d95">Indra / Sensorik</text>
        <line x1="220" y1="82" x2="244" y2="82" stroke="#7e22ce" stroke-width="2" marker-end="url(#arrN)"/>
        <rect x="246" y="64" width="76" height="36" rx="10" fill="#7c3aed"/>
        <text x="284" y="86" fill="#fff">OTAK</text>
        <line x1="322" y1="82" x2="346" y2="82" stroke="#7e22ce" stroke-width="2" marker-end="url(#arrN)"/>
        <rect x="348" y="64" width="82" height="36" rx="10" fill="#ede9fe" stroke="#7c3aed"/>
        <text x="389" y="86" fill="#4c1d95">Motorik</text>
        <line x1="430" y1="82" x2="454" y2="82" stroke="#7e22ce" stroke-width="2" marker-end="url(#arrN)"/>
        <rect x="456" y="64" width="66" height="36" rx="10" fill="#dcfce7" stroke="#16a34a"/>
        <text x="489" y="86" fill="#166534">Otot</text>

        <!-- Row 2: Gerak Refleks -->
        <text x="80" y="132" fill="#be185d" font-size="11.5" font-weight="800">Jalur B (Refleks):</text>
        <rect x="20" y="142" width="84" height="36" rx="10" fill="#fce7f3" stroke="#db2777"/>
        <text x="62" y="164" fill="#9d174d">Rangsang</text>
        <line x1="104" y1="160" x2="128" y2="160" stroke="#7e22ce" stroke-width="2" marker-end="url(#arrN)"/>
        <rect x="130" y="142" width="90" height="36" rx="10" fill="#fce7f3" stroke="#db2777"/>
        <text x="175" y="164" fill="#9d174d">Indra / Sensorik</text>
        <line x1="220" y1="160" x2="240" y2="160" stroke="#7e22ce" stroke-width="2" marker-end="url(#arrN)"/>
        <rect x="242" y="142" width="88" height="36" rx="10" fill="#db2777"/>
        <text x="286" y="164" fill="#fff">Sumsum Tulang</text>
        <line x1="330" y1="160" x2="348" y2="160" stroke="#7e22ce" stroke-width="2" marker-end="url(#arrN)"/>
        <rect x="350" y="142" width="80" height="36" rx="10" fill="#fce7f3" stroke="#db2777"/>
        <text x="390" y="164" fill="#9d174d">Motorik</text>
        <line x1="430" y1="160" x2="454" y2="160" stroke="#7e22ce" stroke-width="2" marker-end="url(#arrN)"/>
        <rect x="456" y="142" width="66" height="36" rx="10" fill="#dcfce7" stroke="#16a34a"/>
        <text x="489" y="164" fill="#166534">Otot</text>
      </g>
    </svg>`
  },

  adaptasi_paruh: {
    title: "Adaptasi Bentuk Paruh Burung Berdasarkan Jenis Makanan",
    svg: `<svg viewBox="0 0 540 190" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Adaptasi Paruh Burung">
      <rect width="540" height="190" rx="14" fill="#fffaf0" stroke="#fde68a"/>
      <g font-family="Segoe UI, Arial, sans-serif" text-anchor="middle">
        <text x="270" y="25" font-size="13" font-weight="800" fill="#92400e">Bentuk Paruh Burung (Adaptasi Morfologi)</text>
        <!-- 1 Elang -->
        <rect x="20" y="42" width="116" height="128" rx="12" fill="#fff" stroke="#d97706" stroke-width="2"/>
        <text x="78" y="88" font-size="32">🦅</text>
        <text x="78" y="122" font-size="12" font-weight="800" fill="#92400e">1. Tajam &amp; Melengkung</text>
        <text x="78" y="142" font-size="10.5" fill="#78350f">Contoh: Elang</text>
        <!-- 2 Bebek -->
        <rect x="148" y="42" width="116" height="128" rx="12" fill="#fff" stroke="#0284c7" stroke-width="2"/>
        <text x="206" y="88" font-size="32">🦆</text>
        <text x="206" y="122" font-size="12" font-weight="800" fill="#075985">2. Pipih &amp; Bergigi</text>
        <text x="206" y="142" font-size="10.5" fill="#0c4a6e">Contoh: Bebek</text>
        <!-- 3 Kolibri -->
        <rect x="276" y="42" width="116" height="128" rx="12" fill="#fff" stroke="#16a34a" stroke-width="2"/>
        <text x="334" y="88" font-size="32">🐦</text>
        <text x="334" y="122" font-size="12" font-weight="800" fill="#166534">3. Panjang &amp; Runcing</text>
        <text x="334" y="142" font-size="10.5" fill="#14532d">Contoh: Kolibri</text>
        <!-- 4 Pelikan -->
        <rect x="404" y="42" width="116" height="128" rx="12" fill="#fff" stroke="#7c3aed" stroke-width="2"/>
        <text x="462" y="88" font-size="32">🦢</text>
        <text x="462" y="122" font-size="12" font-weight="800" fill="#5b21b6">4. Berkantong Besar</text>
        <text x="462" y="142" font-size="10.5" fill="#4c1d95">Contoh: Pelikan</text>
      </g>
    </svg>`
  },

  ekolokasi_sonar: {
    title: "Pemanfaatan Gelombang Bunyi pada Sonar Kapal",
    svg: `<svg viewBox="0 0 520 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sonar Kapal">
      <rect width="520" height="220" rx="14" fill="#e0f2fe" stroke="#7dd3fc"/>
      <!-- Sea -->
      <rect x="0" y="92" width="520" height="128" rx="0" fill="#0ea5e9" opacity="0.22"/>
      <!-- Seabed -->
      <path d="M0,188 Q140,174 280,190 Q400,204 520,180 L520,220 L0,220 Z" fill="#94a3b8"/>
      <!-- Ship -->
      <path d="M180,68 L340,68 L322,94 L198,94 Z" fill="#334155"/>
      <rect x="236" y="44" width="44" height="24" fill="#475569"/>
      <!-- Waves going down -->
      <g stroke="#0369a1" stroke-width="2.5" fill="none" stroke-dasharray="6,4">
        <line x1="250" y1="96" x2="250" y2="180"/>
        <path d="M225,112 Q250,124 275,112"/>
        <path d="M214,132 Q250,148 286,132"/>
      </g>
      <!-- Waves reflected up -->
      <g stroke="#ea580c" stroke-width="2.5" fill="none" stroke-dasharray="5,4">
        <line x1="274" y1="180" x2="274" y2="96"/>
        <path d="M248,162 Q274,150 300,162"/>
      </g>
      <g font-family="Segoe UI, Arial, sans-serif" font-size="11.5" font-weight="700">
        <text x="260" y="26" text-anchor="middle" font-size="13" font-weight="800" fill="#0c4a6e">Prinsip Sonar: Pemantulan Gelombang Bunyi</text>
        <text x="150" y="138" fill="#0369a1">Gelombang datang (d)</text>
        <text x="306" y="138" fill="#9a3412">Gelombang pantul</text>
        <text x="260" y="209" text-anchor="middle" fill="#1e293b">Dasar Laut — Rumus: s = (v × t) / 2</text>
      </g>
    </svg>`
  },

  enzim_pencernaan: {
    title: "Peta Organ dan Enzim Pencernaan Utama",
    svg: `<svg viewBox="0 0 540 205" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Enzim Pencernaan">
      <rect width="540" height="205" rx="14" fill="#f0fdf4" stroke="#bbf7d0"/>
      <g font-family="Segoe UI, Arial, sans-serif" text-anchor="middle">
        <text x="270" y="26" font-size="13" font-weight="800" fill="#166534">Organ Penghasil Enzim Pencernaan Utama</text>
        <rect x="20" y="44" width="118" height="138" rx="12" fill="#fff" stroke="#16a34a" stroke-width="2"/>
        <text x="79" y="70" font-size="13" font-weight="800" fill="#166534">1. Mulut</text>
        <text x="79" y="96" font-size="11" fill="#334155">Enzim:</text>
        <text x="79" y="116" font-size="12" font-weight="800" fill="#0f766e">Ptialin (Amilase)</text>
        <text x="79" y="142" font-size="10.5" fill="#475569">Amilum →</text>
        <text x="79" y="158" font-size="10.5" fill="#475569">Gula sederhana</text>

        <rect x="150" y="44" width="118" height="138" rx="12" fill="#fff" stroke="#d97706" stroke-width="2"/>
        <text x="209" y="70" font-size="13" font-weight="800" fill="#b45309">2. Lambung</text>
        <text x="209" y="96" font-size="11" fill="#334155">Enzim &amp; Asam:</text>
        <text x="209" y="116" font-size="12" font-weight="800" fill="#92400e">Pepsin, Renin, HCl</text>
        <text x="209" y="142" font-size="10.5" fill="#475569">Protein → Pepton</text>
        <text x="209" y="158" font-size="10.5" fill="#475569">Bunuh kuman</text>

        <rect x="280" y="44" width="118" height="138" rx="12" fill="#fff" stroke="#0284c7" stroke-width="2"/>
        <text x="339" y="70" font-size="13" font-weight="800" fill="#0369a1">3. Pankreas</text>
        <text x="339" y="96" font-size="11" fill="#334155">Enzim:</text>
        <text x="339" y="116" font-size="11.5" font-weight="800" fill="#075985">Tripsin, Amilase,</text>
        <text x="339" y="132" font-size="11.5" font-weight="800" fill="#075985">Lipase</text>
        <text x="339" y="158" font-size="10.5" fill="#475569">Di usus 12 jari</text>

        <rect x="410" y="44" width="110" height="138" rx="12" fill="#fff" stroke="#dc2626" stroke-width="2"/>
        <text x="465" y="70" font-size="13" font-weight="800" fill="#b91c1c">4. Hati</text>
        <text x="465" y="96" font-size="11" fill="#334155">Menghasilkan:</text>
        <text x="465" y="116" font-size="12" font-weight="800" fill="#991b1b">Cairan Empedu</text>
        <text x="465" y="142" font-size="10.5" fill="#475569">Mengemulsi</text>
        <text x="465" y="158" font-size="10.5" fill="#475569">lemak</text>
      </g>
    </svg>`
  },

  piramida_energi: {
    title: "Piramida Energi dalam Ekosistem",
    svg: `<svg viewBox="0 0 500 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Piramida Energi">
      <rect width="500" height="220" rx="14" fill="#f7fbf4" stroke="#cde4c2"/>
      <g font-family="Segoe UI, Arial, sans-serif" text-anchor="middle" font-weight="800">
        <text x="250" y="25" font-size="13" fill="#166534">Piramida Energi (semakin ke atas energi semakin kecil)</text>
        <!-- Level 4 Top -->
        <polygon points="210,42 290,42 325,82 175,82" fill="#ef4444" stroke="#991b1b" stroke-width="1.5"/>
        <text x="250" y="68" font-size="11" fill="#fff">Konsumen III (IV)</text>
        <!-- Level 3 -->
        <polygon points="175,82 325,82 365,124 135,124" fill="#f97316" stroke="#9a3412" stroke-width="1.5"/>
        <text x="250" y="108" font-size="11.5" fill="#fff">Konsumen II (III)</text>
        <!-- Level 2 -->
        <polygon points="135,124 365,124 405,166 95,166" fill="#eab308" stroke="#854d0e" stroke-width="1.5"/>
        <text x="250" y="150" font-size="12" fill="#422006">Konsumen I (II)</text>
        <!-- Level 1 Bottom -->
        <polygon points="95,166 405,166 445,206 55,206" fill="#22c55e" stroke="#166534" stroke-width="1.5"/>
        <text x="250" y="191" font-size="12.5" fill="#fff">Produsen / Tingkat I (Energi Terbesar)</text>
      </g>
    </svg>`
  },

  cermin_lengkung: {
    title: "Perbandingan Cermin Cekung dan Cermin Cembung",
    svg: `<svg viewBox="0 0 540 205" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Cermin Lengkung">
      <rect width="540" height="205" rx="14" fill="#f8fafc" stroke="#cbd5e1"/>
      <g font-family="Segoe UI, Arial, sans-serif" text-anchor="middle">
        <text x="270" y="25" font-size="13" font-weight="800" fill="#0f172a">Sifat Pemantulan Cahaya pada Cermin Lengkung</text>
        <!-- Cekung -->
        <rect x="20" y="40" width="242" height="146" rx="12" fill="#fff" stroke="#0284c7" stroke-width="2"/>
        <text x="141" y="62" font-size="12" font-weight="800" fill="#0369a1">Cermin A (Cekung / Mengumpulkan)</text>
        <path d="M210,76 Q234,122 210,168" fill="none" stroke="#0369a1" stroke-width="6"/>
        <line x1="48" y1="98" x2="218" y2="98" stroke="#f59e0b" stroke-width="2.2"/>
        <line x1="48" y1="146" x2="218" y2="146" stroke="#f59e0b" stroke-width="2.2"/>
        <line x1="218" y1="98" x2="128" y2="122" stroke="#ea580c" stroke-width="2.2"/>
        <line x1="218" y1="146" x2="128" y2="122" stroke="#ea580c" stroke-width="2.2"/>
        <circle cx="128" cy="122" r="5" fill="#dc2626"/>
        <text x="128" y="112" font-size="10.5" font-weight="800" fill="#dc2626">F (Fokus)</text>

        <!-- Cembung -->
        <rect x="278" y="40" width="242" height="146" rx="12" fill="#fff" stroke="#16a34a" stroke-width="2"/>
        <text x="399" y="62" font-size="12" font-weight="800" fill="#166534">Cermin B (Cembung / Menyebarkan)</text>
        <path d="M452,76 Q424,122 452,168" fill="none" stroke="#16a34a" stroke-width="6"/>
        <line x1="306" y1="98" x2="438" y2="98" stroke="#f59e0b" stroke-width="2.2"/>
        <line x1="306" y1="146" x2="438" y2="146" stroke="#f59e0b" stroke-width="2.2"/>
        <line x1="438" y1="98" x2="334" y2="74" stroke="#ea580c" stroke-width="2.2"/>
        <line x1="438" y1="146" x2="334" y2="170" stroke="#ea580c" stroke-width="2.2"/>
      </g>
    </svg>`
  },

  sifat_bunyi: {
    title: "Perbandingan Amplitudo dan Frekuensi Gelombang Bunyi",
    svg: `<svg viewBox="0 0 540 205" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Gelombang Bunyi">
      <rect width="540" height="205" rx="14" fill="#f5f3ff" stroke="#ddd6fe"/>
      <g font-family="Segoe UI, Arial, sans-serif">
        <text x="270" y="25" text-anchor="middle" font-size="13" font-weight="800" fill="#4c1d95">Bentuk Gelombang Bunyi (Tinggi-Rendah &amp; Kuat-Lemah)</text>
        <!-- Wave 1: High amplitude, low freq -->
        <rect x="24" y="42" width="492" height="66" rx="10" fill="#fff" stroke="#7c3aed"/>
        <text x="38" y="60" font-size="11" font-weight="800" fill="#5b21b6">Gelombang 1 (Simpangan besar, jarang)</text>
        <path d="M38,84 Q78,44 118,84 T198,84 T278,84 T358,84 T438,84" fill="none" stroke="#7c3aed" stroke-width="3"/>
        <!-- Wave 2: Low amplitude, high freq -->
        <rect x="24" y="122" width="492" height="66" rx="10" fill="#fff" stroke="#0284c7"/>
        <text x="38" y="140" font-size="11" font-weight="800" fill="#0369a1">Gelombang 2 (Simpangan kecil, rapat)</text>
        <path d="M38,164 Q58,148 78,164 T118,164 T158,164 T198,164 T238,164 T278,164 T318,164 T358,164 T398,164 T438,164" fill="none" stroke="#0284c7" stroke-width="3"/>
      </g>
    </svg>`
  },

  siklus_air_kalor: {
    title: "Perubahan Wujud Air dan Peran Kalor dalam Siklus Air",
    svg: `<svg viewBox="0 0 540 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Siklus Air">
      <rect width="540" height="220" rx="14" fill="#eff6ff" stroke="#bfdbfe"/>
      <defs>
        <marker id="arrW" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill="#1d4ed8"/>
        </marker>
      </defs>
      <g font-family="Segoe UI, Arial, sans-serif" text-anchor="middle">
        <!-- Sun -->
        <circle cx="88" cy="60" r="28" fill="#facc15" stroke="#eab308" stroke-width="2"/>
        <text x="88" y="65" font-size="11" font-weight="800" fill="#713f12">Matahari</text>
        <!-- Cloud -->
        <ellipse cx="300" cy="62" rx="68" ry="26" fill="#e2e8f0" stroke="#64748b" stroke-width="2"/>
        <text x="300" y="66" font-size="11.5" font-weight="800" fill="#1e293b">Awan (Kondensasi)</text>
        <!-- Sea -->
        <rect x="20" y="156" width="240" height="44" rx="8" fill="#38bdf8" stroke="#0284c7" stroke-width="2"/>
        <text x="140" y="182" font-size="12" font-weight="800" fill="#0c4a6e">Laut / Danau (Air)</text>
        <!-- Land -->
        <polygon points="270,200 390,118 520,162 520,200" fill="#86efac" stroke="#16a34a" stroke-width="2"/>
        <text x="424" y="186" font-size="11.5" font-weight="800" fill="#14532d">Daratan / Pegunungan</text>
        <!-- Arrows -->
        <path d="M140,152 Q155,96 228,68" fill="none" stroke="#1d4ed8" stroke-width="2.5" marker-end="url(#arrW)"/>
        <text x="160" y="108" font-size="10.5" font-weight="800" fill="#1e40af">1. Evaporasi</text>
        <path d="M352,78 L398,122" fill="none" stroke="#1d4ed8" stroke-width="2.5" stroke-dasharray="5,3" marker-end="url(#arrW)"/>
        <text x="415" y="102" font-size="10.5" font-weight="800" fill="#1e40af">2. Presipitasi</text>
        <path d="M338,162 L264,174" fill="none" stroke="#1d4ed8" stroke-width="2.5" marker-end="url(#arrW)"/>
        <text x="315" y="148" font-size="10.5" font-weight="800" fill="#1e40af">3. Aliran</text>
      </g>
    </svg>`
  },

  gerhana_bulan_matahari: {
    title: "Posisi Matahari, Bumi, dan Bulan saat Gerhana",
    svg: `<svg viewBox="0 0 540 215" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Posisi Gerhana">
      <rect width="540" height="215" rx="14" fill="#0f172a" stroke="#334155"/>
      <g font-family="Segoe UI, Arial, sans-serif" text-anchor="middle">
        <text x="270" y="24" font-size="13" font-weight="800" fill="#f8fafc">Perbandingan Posisi Gerhana (A &amp; B)</text>
        <!-- Case A: Gerhana Matahari -->
        <text x="270" y="50" font-size="11.5" font-weight="700" fill="#fde047">Posisi A: Matahari — Bulan — Bumi</text>
        <circle cx="90" cy="82" r="24" fill="#facc15"/>
        <text x="90" y="86" font-size="10" font-weight="800" fill="#713f12">Matahari</text>
        <line x1="116" y1="82" x2="256" y2="82" stroke="#fef08a" stroke-width="1.5" stroke-dasharray="4,3"/>
        <circle cx="270" cy="82" r="10" fill="#cbd5e1"/>
        <text x="270" y="106" font-size="10" font-weight="700" fill="#e2e8f0">Bulan</text>
        <circle cx="410" cy="82" r="18" fill="#38bdf8"/>
        <text x="410" y="86" font-size="10" font-weight="800" fill="#0c4a6e">Bumi</text>

        <!-- Divider -->
        <line x1="28" y1="122" x2="512" y2="122" stroke="#334155" stroke-width="1.5"/>

        <!-- Case B: Gerhana Bulan -->
        <text x="270" y="144" font-size="11.5" font-weight="700" fill="#93c5fd">Posisi B: Matahari — Bumi — Bulan</text>
        <circle cx="90" cy="176" r="24" fill="#facc15"/>
        <text x="90" y="180" font-size="10" font-weight="800" fill="#713f12">Matahari</text>
        <line x1="116" y1="176" x2="252" y2="176" stroke="#fef08a" stroke-width="1.5" stroke-dasharray="4,3"/>
        <circle cx="270" cy="176" r="18" fill="#38bdf8"/>
        <text x="270" y="180" font-size="10" font-weight="800" fill="#0c4a6e">Bumi</text>
        <line x1="288" y1="176" x2="398" y2="176" stroke="#94a3b8" stroke-width="2" stroke-dasharray="3,3"/>
        <circle cx="410" cy="176" r="10" fill="#cbd5e1"/>
        <text x="410" y="200" font-size="10" font-weight="700" fill="#e2e8f0">Bulan</text>
      </g>
    </svg>`
  }
});
