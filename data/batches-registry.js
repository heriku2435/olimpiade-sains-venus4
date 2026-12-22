window.PACKS_PER_BATCH = 10;
window.TOTAL_BATCHES = 7;
window.TOTAL_PACKS = window.PACKS_PER_BATCH * window.TOTAL_BATCHES;

window.TRYOUT_BATCHES = [
  {
    batch: 1,
    startId: 1,
    endId: 10,
    label: "Batch 1",
    title: "Fondasi & Simulasi Utama",
    preloaded: true,
    script: null
  },
  {
    batch: 2,
    startId: 11,
    endId: 20,
    label: "Batch 2",
    title: "Penguatan Konsep & Aplikasi",
    preloaded: false,
    script: "data/batches/batch-2.js"
  },
  {
    batch: 3,
    startId: 21,
    endId: 30,
    label: "Batch 3",
    title: "Eksplorasi & Penalaran Sains",
    preloaded: false,
    script: "data/batches/batch-3.js"
  },
  {
    batch: 4,
    startId: 31,
    endId: 40,
    label: "Batch 4",
    title: "Analisis Percobaan & Fenomena",
    preloaded: false,
    script: "data/batches/batch-4.js"
  },
  {
    batch: 5,
    startId: 41,
    endId: 50,
    label: "Batch 5",
    title: "Integrasi Lintas Topik IPA",
    preloaded: false,
    script: "data/batches/batch-5.js"
  },
  {
    batch: 6,
    startId: 51,
    endId: 60,
    label: "Batch 6",
    title: "Pemecahan Masalah Olimpiade",
    preloaded: false,
    script: "data/batches/batch-6.js"
  },
  {
    batch: 7,
    startId: 61,
    endId: 70,
    label: "Batch 7",
    title: "Mastery Grand Final Nasional",
    preloaded: false,
    script: "data/batches/batch-7.js"
  }
];

window.TRYOUT_PACKS = window.TRYOUT_PACKS || [];

// Helper to ensure Batch 1 and future batch packs always carry consistent batch/localNumber metadata
window.normalizePackMeta = function (pack) {
  if (!pack || typeof pack.id !== "number") return pack;
  if (!pack.batch) {
    pack.batch = Math.ceil(pack.id / window.PACKS_PER_BATCH);
  }
  if (!pack.localNumber) {
    pack.localNumber = ((pack.id - 1) % window.PACKS_PER_BATCH) + 1;
  }
  return pack;
};

// Helper used by data/batches/batch-X.js files
window.registerBatchPacks = function (batchNum, packList) {
  if (!Array.isArray(packList)) return;
  const existingIds = new Set(window.TRYOUT_PACKS.map((p) => p.id));
  packList.forEach((p) => {
    p.batch = batchNum;
    window.normalizePackMeta(p);
    if (!existingIds.has(p.id)) {
      window.TRYOUT_PACKS.push(p);
      existingIds.add(p.id);
    }
  });
};
