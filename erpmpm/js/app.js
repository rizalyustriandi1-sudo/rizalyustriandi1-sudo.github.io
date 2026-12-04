/*
 * ErpMpm - demo prototype
 * Author : Muhammad Rizal Yustriandi
 * Version: 0.1.0 (Desember 2026)
 * Data contoh fiktif, disimpan di memori browser (reset saat reload).
 */
(function () {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const esc = (v) =>
    String(v ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const rp = (n) => 'Rp ' + Math.round(n || 0).toLocaleString('id-ID');
  const NOW = new Date();
  const ago = (d, h = 0) => new Date(NOW.getTime() - d * 864e5 - h * 36e5);
  const fdt = (d) =>
    d
      ? new Date(d).toLocaleString('id-ID', {
          day: '2-digit',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit',
        })
      : '-';
  const fd = (d) =>
    d ? new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';
  const ym = (d) => {
    d = new Date(d);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  };
  const pad = (n) => String(n).padStart(4, '0');
  const yr = NOW.getFullYear();
  const dur = (ms) => {
    const m = Math.max(0, Math.round(ms / 6e4));
    return m < 60 ? m + ' menit' : (m / 60).toFixed(1).replace('.', ',') + ' jam';
  };
  const sumv = (a, f) => a.reduce((s, x) => s + (+f(x) || 0), 0);

  /* ---------- roles & permissions ---------- */
  const GROUPS = [
    ['dash', 'Dashboard'],
    ['master', 'Data Master'],
    ['ops', 'Operasional'],
    ['fin', 'Keuangan'],
    ['acc', 'Akuntansi'],
    ['admin', 'Pengaturan'],
  ];
  const ROLE_G = {
    'Super Admin': ['dash', 'master', 'ops', 'fin', 'acc', 'admin'],
    Direksi: ['dash', 'master', 'ops', 'fin', 'acc', 'admin'],
    GM: ['dash', 'master', 'ops', 'fin', 'acc'],
    Finance: ['dash', 'fin', 'acc'],
    'Planning Man': ['dash', 'master', 'ops'],
    'Monitoring Man': ['dash', 'ops'],
    'Staff DO': ['dash', 'master', 'ops'],
  };
  const CAN = {
    do: ['Staff DO', 'Super Admin'],
    doA: ['GM', 'Direksi', 'Super Admin'],
    spk: ['Planning Man', 'Super Admin'],
    spkA: ['GM', 'Direksi', 'Super Admin'],
    trip: ['Monitoring Man', 'Planning Man', 'Super Admin'],
    pod: ['Monitoring Man', 'Super Admin'],
    podA: ['GM', 'Direksi', 'Super Admin'],
    fin: ['Finance', 'Super Admin'],
    finA: ['Direksi', 'GM', 'Super Admin'],
    master: ['Planning Man', 'Staff DO', 'GM', 'Super Admin'],
    close: ['Finance', 'Direksi', 'Super Admin'],
    users: ['Super Admin', 'Direksi'],
  };
  const WHO = {
    do: 'Staff DO',
    doA: 'GM / Direksi',
    spk: 'Planning Man',
    spkA: 'GM / Direksi',
    trip: 'Monitoring / Planning Man',
    pod: 'Monitoring Man',
    podA: 'GM / Direksi',
    fin: 'Finance',
    finA: 'Direksi / GM',
    master: 'Planning Man / Staff DO',
    close: 'Finance / Direksi',
    users: 'Direksi / Super Admin',
  };
  let ROLE = 'Super Admin';
  const can = (a) => CAN[a].includes(ROLE);
  const lock = (a) => `<span class="lock">Hanya ${WHO[a]}</span>`;

  const MENU = [
    ['dash', 'dash', 'Dashboard'],
    ['master', 'users', 'User & Hak Akses', 'admin'],
    ['master', 'cust', 'Pelanggan & Project'],
    ['master', 'vend', 'Vendor & Armada Vendor'],
    ['master', 'mpm', 'Supir & Armada MPM'],
    ['master', 'loc', 'Lokasi Muat / Bongkar'],
    ['master', 'route', 'Template Rute'],
    ['master', 'price', 'Sales Pricing'],
    ['ops', 'fleet', 'Fleet Management'],
    ['ops', 'do', 'Order Pengiriman (DO)'],
    ['ops', 'spk', 'Surat Perintah Kerja'],
    ['ops', 'trip', 'Perjalanan & Tracking'],
    ['ops', 'pod', 'Bukti Tiba (POD)'],
    ['fin', 'inv', 'Sales Invoice'],
    ['fin', 'rcv', 'Penerimaan Piutang'],
    ['fin', 'vch', 'Voucher Uang Jalan'],
    ['fin', 'rbs', 'Reimburse Supir'],
    ['fin', 'ap', 'Utang Tagihan Vendor'],
    ['fin', 'pay', 'Pembayaran Tagihan'],
    ['fin', 'rbc', 'Reimburse ke Pelanggan'],
    ['acc', 'gl', 'General Ledger'],
    ['acc', 'tb', 'Trial Balance'],
    ['acc', 'pl', 'Laba Rugi'],
    ['acc', 'close', 'Closing Periode'],
  ];

  /* ---------- master data (contoh fiktif) ---------- */
  const CUST = [
    { id: 1, n: 'PT Sinar Pangan Nusantara', npwp: '01.234.567.8-431.000', pic: 'Rina Hartati' },
    { id: 2, n: 'PT Mega Baja Prima', npwp: '02.345.678.9-415.000', pic: 'Agus Salim' },
    { id: 3, n: 'PT Agro Lestari Makmur', npwp: '03.456.789.0-404.000', pic: 'Dewi Anggraini' },
    { id: 4, n: 'CV Karya Plastindo', npwp: '04.567.890.1-422.000', pic: 'Hendra Wijaya' },
  ];
  const PROJ = [
    { id: 1, c: 1, n: 'Distribusi Jawa Barat' },
    { id: 2, c: 1, n: 'Kontrak Ekspor Priok' },
    { id: 3, c: 2, n: 'Coil Baja Cilegon–Bekasi' },
    { id: 4, c: 3, n: 'Pupuk Musim Tanam' },
    { id: 5, c: 4, n: 'Bahan Baku Plastik' },
  ];
  const LOC = [
    { id: 1, p: 1, t: 'Muat', n: 'Gudang Cikarang Blok F' },
    { id: 2, p: 1, t: 'Bongkar', n: 'DC Bandung Gedebage' },
    { id: 3, p: 1, t: 'Transit', n: 'Pool Cikampek' },
    { id: 4, p: 2, t: 'Muat', n: 'Gudang Cikarang Blok F' },
    { id: 5, p: 2, t: 'Bongkar', n: 'Pelabuhan Tanjung Priok' },
    { id: 6, p: 3, t: 'Muat', n: 'Pabrik Cilegon' },
    { id: 7, p: 3, t: 'Bongkar', n: 'Gudang Bekasi Timur' },
    { id: 8, p: 4, t: 'Muat', n: 'Gudang Pupuk Karawang' },
    { id: 9, p: 4, t: 'Bongkar', n: 'Kios Tani Subang' },
    { id: 10, p: 4, t: 'Bongkar', n: 'Kios Tani Indramayu' },
    { id: 11, p: 5, t: 'Muat', n: 'Pelabuhan Tanjung Priok' },
    { id: 12, p: 5, t: 'Bongkar', n: 'Pabrik Tangerang' },
    { id: 13, p: 3, t: 'Transit', n: 'Rest Area KM 57' },
  ];
  const VEND = [
    { id: 1, n: 'CV Trans Jaya Abadi', pkp: true },
    { id: 2, n: 'PT Lintas Andalan Logistik', pkp: true },
    { id: 3, n: 'UD Berkah Angkut', pkp: false },
  ];
  const VFLEET = [
    { v: 1, pl: 'B 9871 KCA', t: 'Wingbox' },
    { v: 1, pl: 'B 9402 KCB', t: 'CDD Box' },
    { v: 2, pl: 'D 8123 LA', t: 'Tronton' },
    { v: 2, pl: 'D 8231 LB', t: 'Trailer 40ft' },
    { v: 3, pl: 'T 8812 PK', t: 'CDE Bak' },
  ];
  const SIMREQ = {
    'CDE Bak': 'A Umum',
    'CDD Box': 'B1 Umum',
    Wingbox: 'B1 Umum',
    Tronton: 'B1 Umum',
    'Trailer 40ft': 'B2 Umum',
  };
  const SIMLV = { 'A Umum': 1, 'B1 Umum': 2, 'B2 Umum': 3 };
  const FLEET = [
    { id: 1, pl: 'B 9123 UXT', t: 'Wingbox', pt: ago(-120), p5: ago(-900), kir: ago(-45) },
    { id: 2, pl: 'B 9456 UXT', t: 'Tronton', pt: ago(-12), p5: ago(-400), kir: ago(-70) },
    { id: 3, pl: 'B 9789 UXT', t: 'CDD Box', pt: ago(-200), p5: ago(-1300), kir: ago(4) },
    { id: 4, pl: 'B 9011 UXU', t: 'Trailer 40ft', pt: ago(-60), p5: ago(-25), kir: ago(-150) },
    { id: 5, pl: 'B 9332 UXU', t: 'CDE Bak', pt: ago(-300), p5: ago(-1500), kir: ago(-20) },
  ];
  const DRV = [
    {
      id: 1,
      n: 'Slamet Riyadi',
      sim: 'B2 Umum',
      exp: ago(-500),
      docs: { KTP: 1, SIM: 1, SKCK: 1, 'Surat Sehat': 1, Kontrak: 1 },
    },
    {
      id: 2,
      n: 'Joko Susilo',
      sim: 'B1 Umum',
      exp: ago(-210),
      docs: { KTP: 1, SIM: 1, SKCK: 1, 'Surat Sehat': 0, Kontrak: 1 },
    },
    {
      id: 3,
      n: 'Wawan Kurniawan',
      sim: 'B1 Umum',
      exp: ago(-15),
      docs: { KTP: 1, SIM: 1, SKCK: 0, 'Surat Sehat': 0, Kontrak: 1 },
    },
    {
      id: 4,
      n: 'Asep Sunandar',
      sim: 'A Umum',
      exp: ago(-700),
      docs: { KTP: 1, SIM: 1, SKCK: 1, 'Surat Sehat': 1, Kontrak: 1 },
    },
    {
      id: 5,
      n: 'Bambang Hermanto',
      sim: 'B1 Umum',
      exp: ago(-360),
      docs: { KTP: 1, SIM: 1, SKCK: 1, 'Surat Sehat': 1, Kontrak: 0 },
    },
  ];
  const USERS = [
    ['Ir. Hadi Pranoto', 'Direksi'],
    ['Sari Wulandari', 'GM'],
    ['Fitri Ramadhani', 'Finance'],
    ['Dodi Saputra', 'Planning Man'],
    ['Yoga Pratama', 'Monitoring Man'],
    ['Lia Kusuma', 'Staff DO'],
    ['Admin Sistem', 'Super Admin'],
  ];
  const ROUTES = [
    {
      id: 1,
      n: 'Cikarang → Bandung (via Cikampek)',
      c: 1,
      r: [
        ['Muat', 1],
        ['Transit', 3],
        ['Bongkar', 2],
      ],
    },
    {
      id: 2,
      n: 'Cilegon → Bekasi',
      c: 2,
      r: [
        ['Muat', 6],
        ['Transit', 13],
        ['Bongkar', 7],
      ],
    },
    {
      id: 3,
      n: 'Karawang → Subang → Indramayu',
      c: 3,
      r: [
        ['Muat', 8],
        ['Bongkar', 9],
        ['Bongkar', 10],
      ],
    },
  ];
  const STEPS = [
    'Antre Muat',
    'Proses Muat',
    'Selesai Muat',
    'Perjalanan',
    'Antre Bongkar',
    'Proses Bongkar',
    'Selesai Bongkar',
  ];
  const ACC = {
    1101: ['Kas & Bank', 'A'],
    1201: ['Piutang Usaha', 'A'],
    1202: ['Piutang Reimburse Pelanggan', 'A'],
    1301: ['PPh 23 Dibayar Dimuka', 'A'],
    2101: ['Utang Tagihan Vendor', 'L'],
    2201: ['PPN Keluaran', 'L'],
    3101: ['Modal Disetor', 'E'],
    4101: ['Pendapatan Jasa Angkut', 'R'],
    5101: ['Beban Uang Jalan Supir', 'X'],
    5102: ['Beban Sewa Armada Vendor', 'X'],
    5103: ['Beban Reimburse Supir', 'X'],
  };

  const cN = (id) => CUST.find((c) => c.id == id)?.n || '-';
  const pN = (id) => PROJ.find((p) => p.id == id)?.n || '-';
  const lN = (id) => LOC.find((l) => l.id == id)?.n || '-';
  const fT = (id) => FLEET.find((f) => f.id == id);
  const dN = (id) => DRV.find((d) => d.id == id)?.n || '-';
  const vN = (id) => VEND.find((v) => v.id == id)?.n || '-';

  /* ---------- transaksi ---------- */
  const S = {
    do: [],
    spk: [],
    pod: [],
    inv: [],
    rcv: [],
    vch: [],
    rbs: [],
    pay: [],
    rbc: [],
    jr: [],
    log: [],
    closed: [],
    seq: {},
  };
  const no = (k, d) => {
    S.seq[k] = (S.seq[k] || 0) + 1;
    return `${k}-${new Date(d || NOW).getFullYear()}-${pad(S.seq[k])}`;
  };
  const log = (t, ts) => S.log.unshift({ t, ts: ts || new Date(), r: ROLE });
  const ERR = (m) => {
    throw new Error(m);
  };

  function journal(date, memo, ref, lines) {
    if (S.closed.includes(ym(date)))
      ERR(`Periode ${ym(date)} sudah di-closing. Transaksi tidak bisa diposting ke periode terkunci.`);
    S.jr.push({ no: no('JU', date), date: new Date(date), memo, ref, lines });
  }
  const normRef = (s) =>
    String(s)
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '');
  function lev(a, b) {
    const m = a.length,
      n = b.length;
    if (!m || !n) return Math.max(m, n);
    let p = [...Array(n + 1).keys()];
    for (let i = 1; i <= m; i++) {
      const c = [i];
      for (let j = 1; j <= n; j++)
        c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      p = c;
    }
    return p[n];
  }
  function dupCheck(ref) {
    const r = normRef(ref);
    if (r.length < 3) return null;
    let best = null;
    for (const d of S.do) {
      const o = normRef(d.ref);
      const sim = 1 - lev(r, o) / Math.max(r.length, o.length);
      if (!best || sim > best.sim) best = { sim, d };
    }
    return best && best.sim >= 0.8 ? best : null;
  }

  const spkOf = (doId) => S.spk.find((s) => s.doId === doId);
  const podOf = (spkId) => S.pod.find((p) => p.spkId === spkId);
  const tripIdx = (s) => s.ev.length - 1;
  const invOfDo = (doId) => S.inv.find((i) => i.doIds.includes(doId));
  const invPaid = (i) =>
    sumv(
      S.rcv.filter((r) => r.invId === i.id && r.st === 'Approved'),
      (r) => r.amt + r.pph,
    );
  const invTotal = (i) => i.dpp + i.ppn;
  const apPaid = (s) =>
    sumv(
      S.pay.filter((p) => p.spkId === s.id && p.st === 'Approved'),
      (p) => p.amt,
    );
  const apPend = (s) =>
    sumv(
      S.pay.filter((p) => p.spkId === s.id && p.st !== 'Approved'),
      (p) => p.amt,
    );
  function stage(d) {
    if (d.st !== 'Approved') return [d.st, 'warn'];
    const s = spkOf(d.id);
    if (!s) return ['Approved', 'info'];
    if (s.st !== 'Approved') return ['SPK Draft', 'warn'];
    const p = podOf(s.id);
    const i = invOfDo(d.id);
    if (i) {
      return invPaid(i) >= invTotal(i) - 1 ? ['Lunas', 'ok'] : ['Ditagih', 'acc'];
    }
    if (p && p.st === 'Approved') return ['Siap Ditagih', 'ok'];
    if (p) return ['POD Draft', 'warn'];
    return [STEPS[tripIdx(s)] || 'Menunggu Muat', 'info'];
  }

  function addDO(o, ts = new Date()) {
    if (!o.cust || !o.ref) ERR('Pelanggan dan No. Ref Order wajib diisi.');
    if (!o.routes.some((r) => r[0] === 'Muat') || !o.routes.some((r) => r[0] === 'Bongkar'))
      ERR('Rute minimal punya 1 titik muat dan 1 titik bongkar.');
    const d = { id: Date.now() + Math.random(), no: no('DO', ts), date: ts, st: 'Menunggu Approval', ...o };
    S.do.push(d);
    log(`Input ${d.no} (${cN(d.cust)})`, ts);
    return d;
  }
  function addSPK(o, ts = new Date()) {
    const d = S.do.find((x) => x.id === o.doId);
    if (!d || d.st !== 'Approved') ERR('DO belum di-approve.');
    if (spkOf(o.doId)) ERR(`${d.no} sudah punya SPK. Satu DO hanya boleh satu SPK.`);
    const s = {
      id: Date.now() + Math.random(),
      no: no('SPK', ts),
      date: ts,
      st: 'Menunggu Approval',
      ev: [],
      ...o,
    };
    S.spk.push(s);
    log(`Buat ${s.no} untuk ${d.no}`, ts);
    return s;
  }
  function approve(kind, id, ts = new Date()) {
    const L = {
      do: S.do,
      spk: S.spk,
      pod: S.pod,
      inv: S.inv,
      rcv: S.rcv,
      vch: S.vch,
      rbs: S.rbs,
      pay: S.pay,
      rbc: S.rbc,
    }[kind];
    const x = L.find((e) => e.id === id);
    if (!x) return;
    if (kind === 'spk' && x.mode === 'Vendor')
      journal(ts, `Sewa armada ${vN(x.vendor)}`, x.no, [
        ['5102', x.cost, 0],
        ['2101', 0, x.cost],
      ]);
    if (kind === 'vch')
      journal(ts, `Uang jalan ${x.no}`, x.no, [
        ['5101', x.amt, 0],
        ['1101', 0, x.amt],
      ]);
    if (kind === 'inv') {
      const l = [
        ['1201', invTotal(x), 0],
        ['4101', 0, x.dpp],
      ];
      if (x.ppn) l.push(['2201', 0, x.ppn]);
      journal(ts, `Tagihan ${cN(x.cust)}`, x.no, l);
    }
    if (kind === 'rcv')
      journal(ts, `Penerimaan ${S.inv.find((i) => i.id === x.invId).no}`, x.no, [
        ['1101', x.amt, 0],
        ...(x.pph ? [['1301', x.pph, 0]] : []),
        ['1201', 0, x.amt + x.pph],
      ]);
    if (kind === 'pay')
      journal(ts, `Bayar ${vN(S.spk.find((s) => s.id === x.spkId).vendor)}`, x.no, [
        ['2101', x.amt, 0],
        ['1101', 0, x.amt],
      ]);
    if (kind === 'rbs')
      journal(ts, `Reimburse supir ${x.no}`, x.no, [
        ['5103', x.amt, 0],
        ['1101', 0, x.amt],
      ]);
    if (kind === 'rbc')
      journal(ts, `Reimburse ke pelanggan ${x.no}`, x.no, [
        ['1202', x.amt, 0],
        ['1101', 0, x.amt],
      ]);
    x.st = 'Approved';
    x.apAt = ts;
    x.apBy = ROLE;
    if (kind === 'spk' && x.mode === 'MPM' && !S.vch.find((v) => v.spkId === x.id)) {
      const amt = sumv(Object.values(x.uj), (v) => v);
      S.vch.push({
        id: Date.now() + Math.random(),
        no: no('VUJ', ts),
        spkId: x.id,
        amt,
        st: 'Menunggu Approval',
        date: ts,
      });
    }
    if (kind === 'spk' && x.mode === 'Vendor' && x.dp > 0)
      S.pay.push({
        id: Date.now() + Math.random(),
        no: no('PAY', ts),
        spkId: x.id,
        amt: x.dp,
        note: 'DP sewa armada',
        st: 'Menunggu Approval',
        date: ts,
      });
    log(`Approve ${x.no}`, ts);
  }
  function tripStep(s, ts = new Date()) {
    if (s.st !== 'Approved') ERR('SPK belum di-approve.');
    if (s.ev.length >= STEPS.length) return;
    s.ev.push(ts);
    log(`${s.no}: ${STEPS[s.ev.length - 1]}`, ts);
  }
  function addPOD(o, ts = new Date()) {
    const s = S.spk.find((x) => x.id === o.spkId);
    if (tripIdx(s) < 4) ERR('POD baru bisa dibuat saat perjalanan sudah masuk Antre Bongkar.');
    if (podOf(s.id)) ERR('SPK ini sudah punya POD.');
    const p = { id: Date.now() + Math.random(), no: no('POD', ts), date: ts, st: 'Menunggu Approval', ...o };
    S.pod.push(p);
    log(`Draft ${p.no}`, ts);
    return p;
  }
  function addInv(o, ts = new Date()) {
    if (!o.doIds.length) ERR('Pilih minimal satu DO.');
    const dpp = sumv(o.doIds, (id) => S.do.find((d) => d.id === id).price);
    const i = {
      id: Date.now() + Math.random(),
      no: no('INV', ts),
      date: ts,
      st: 'Menunggu Approval',
      dpp,
      ppn: o.ppnOn ? Math.round(dpp * 0.11) : 0,
      ...o,
    };
    S.inv.push(i);
    log(`Buat ${i.no}`, ts);
    return i;
  }

  /* ---------- seed: jalankan alur nyata agar data konsisten ---------- */
  function seed() {
    const r = ROLE;
    ROLE = 'Super Admin';
    const mk = (dAgo, c, p, ref, routes, price, sjs, stg, mode, extra = {}) => {
      const t0 = ago(dAgo);
      const d = addDO(
        {
          cust: c,
          proj: p,
          ref,
          routes,
          price,
          sj: sjs,
          files: ['surat_jalan_' + ref.replace(/\W/g, '') + '.pdf'],
        },
        t0,
      );
      if (stg < 1) return d;
      approve('do', d.id, ago(dAgo, -2));
      if (stg < 2) return d;
      const fl = FLEET.find((f) => f.id === extra.truck);
      const s = addSPK(
        mode === 'MPM'
          ? {
              doId: d.id,
              mode,
              truck: extra.truck,
              driver: extra.driver,
              uj: {
                BBM: Math.round(price * 0.18),
                Tol: Math.round(price * 0.06),
                Makan: 150000,
                'Parkir & lain': 50000,
              },
            }
          : {
              doId: d.id,
              mode,
              vendor: extra.vendor,
              vpl: extra.vpl,
              vt: extra.vt,
              cost: Math.round(price * 0.72),
              dp: Math.round(price * 0.3),
            },
        ago(dAgo, -3),
      );
      if (stg < 3) return d;
      approve('spk', s.id, ago(dAgo, -4));
      const v = S.vch.find((x) => x.spkId === s.id);
      if (v && stg >= 4) approve('vch', v.id, ago(dAgo, -5));
      const p0 = S.pay.find((x) => x.spkId === s.id);
      if (p0 && stg >= 4) approve('pay', p0.id, ago(dAgo, -5));
      const nSteps = stg >= 5 ? 7 : extra.steps || 3;
      let h = 6;
      for (let k = 0; k < nSteps; k++) {
        h += [1.5, 1.2, 0.4, 7, 1.1, 1.6, 0.5][k] * (extra.slow || 1);
        tripStep(s, ago(dAgo, -h));
      }
      if (stg < 6) return d;
      const pd = addPOD(
        {
          spkId: s.id,
          recv: 'Petugas gudang',
          note: 'Muatan lengkap, kondisi baik',
          files: ['bast_' + d.no + '.jpg'],
        },
        ago(dAgo, -h - 1),
      );
      if (stg < 7) return d;
      approve('pod', pd.id, ago(dAgo - 1));
      return d;
    };
    journal(new Date(yr, 0, 2), 'Saldo awal kas & modal', 'SA-' + yr, [
      ['1101', 850000000, 0],
      ['3101', 0, 850000000],
    ]);
    S.closed = [];
    for (let m = 0; m < NOW.getMonth() - 2; m++) S.closed.push(yr + '-' + String(m + 1).padStart(2, '0'));
    const R1 = [
        ['Muat', 1],
        ['Transit', 3],
        ['Bongkar', 2],
      ],
      R2 = [
        ['Muat', 6],
        ['Transit', 13],
        ['Bongkar', 7],
      ],
      R3 = [
        ['Muat', 8],
        ['Bongkar', 9],
        ['Bongkar', 10],
      ],
      R4 = [
        ['Muat', 4],
        ['Bongkar', 5],
      ],
      R5 = [
        ['Muat', 11],
        ['Bongkar', 12],
      ];
    const a = mk(30, 1, 1, 'SPN/PO/2611/0087', R1, 4200000, ['SJ-88121', 'SJ-88122'], 7, 'MPM', {
      truck: 1,
      driver: 2,
      slow: 1,
    });
    const b = mk(28, 2, 3, 'MBP-ORD-55410', R2, 6800000, ['SJ-A7781'], 7, 'Vendor', {
      vendor: 2,
      vpl: 'D 8123 LA',
      vt: 'Tronton',
      slow: 1.25,
    });
    const c = mk(25, 3, 4, 'ALM/2611/PPK-019', R3, 5100000, ['SJ-3301', 'SJ-3302', 'SJ-3303'], 7, 'MPM', {
      truck: 5,
      driver: 4,
      slow: 1.4,
    });
    const d = mk(21, 1, 2, 'SPN/EXP/2611/0012', R4, 3900000, ['SJ-88190'], 7, 'MPM', {
      truck: 4,
      driver: 1,
      slow: 0.85,
    });
    const e = mk(14, 4, 5, 'KP-PO-11782', R5, 2900000, ['SJ-0912'], 7, 'Vendor', {
      vendor: 1,
      vpl: 'B 9402 KCB',
      vt: 'CDD Box',
      slow: 1.8,
    });
    mk(9, 2, 3, 'MBP-ORD-55488', R2, 6800000, ['SJ-A7810', 'SJ-A7811'], 6, 'MPM', {
      truck: 2,
      driver: 5,
      slow: 1.1,
    });
    mk(6, 3, 4, 'ALM/2612/PPK-002', R3, 5100000, ['SJ-3340'], 5, 'Vendor', {
      vendor: 3,
      vpl: 'T 8812 PK',
      vt: 'CDE Bak',
      slow: 1.55,
    });
    mk(2, 1, 1, 'SPN/PO/2612/0004', R1, 4200000, ['SJ-88301'], 4, 'MPM', { truck: 3, driver: 3, steps: 4 });
    mk(1, 4, 5, 'KP-PO-11830', R5, 2900000, ['SJ-0950'], 4, 'Vendor', {
      vendor: 1,
      vpl: 'B 9871 KCA',
      vt: 'Wingbox',
      steps: 2,
      slow: 0.3,
    });
    mk(1, 2, 3, 'MBP-ORD-55502', R2, 6800000, ['SJ-A7840'], 2, 'MPM', { truck: 2, driver: 5 });
    mk(0.4, 1, 1, 'SPN/PO/2612/0011', R1, 4200000, ['SJ-88340'], 1);
    mk(0.2, 3, 4, 'ALM/2612/PPK-005', R3, 5100000, ['SJ-3361', 'SJ-3362'], 0);
    const i1 = addInv({ cust: 1, doIds: [a.id, d.id], ppnOn: true }, ago(18));
    approve('inv', i1.id, ago(18, -2));
    const i2 = addInv({ cust: 2, doIds: [b.id], ppnOn: true }, ago(16));
    approve('inv', i2.id, ago(16, -2));
    const i3 = addInv({ cust: 3, doIds: [c.id], ppnOn: true }, ago(10));
    approve('inv', i3.id, ago(10, -1));
    const r1 = {
      id: 1e9,
      no: no('RCV', ago(6)),
      invId: i1.id,
      amt: invTotal(i1) - Math.round(i1.dpp * 0.02),
      pph: Math.round(i1.dpp * 0.02),
      date: ago(6),
      st: 'Menunggu Approval',
    };
    S.rcv.push(r1);
    approve('rcv', r1.id, ago(6, -3));
    const r2 = {
      id: 1e9 + 1,
      no: no('RCV', ago(1)),
      invId: i2.id,
      amt: 5000000,
      pph: 0,
      date: ago(1),
      st: 'Menunggu Approval',
    };
    S.rcv.push(r2);
    const sb = spkOf(b.id);
    S.pay.push({
      id: 2e9,
      no: no('PAY', ago(4)),
      spkId: sb.id,
      amt: sb.cost - sb.dp,
      note: 'Pelunasan',
      st: 'Menunggu Approval',
      date: ago(4),
    });
    const sa = spkOf(a.id);
    S.rbs.push({
      id: 3e9,
      no: no('RBS', ago(26)),
      spkId: sa.id,
      items: [['Solar tambahan (macet KM 66)', 180000]],
      amt: 180000,
      files: ['struk_spbu.jpg'],
      st: 'Menunggu Approval',
      date: ago(26),
    });
    approve('rbs', 3e9, ago(25));
    S.rbc.push({
      id: 4e9,
      no: no('RBC', ago(20)),
      doId: c.id,
      items: [
        ['Biaya bongkar Kios Subang', 250000],
        ['Parkir inap', 75000],
      ],
      amt: 325000,
      files: ['kwitansi_bongkar.jpg'],
      st: 'Menunggu Approval',
      date: ago(20),
    });
    approve('rbc', 4e9, ago(19));
    void e;
    S.log.sort((x, y) => y.ts - x.ts);
    ROLE = r;
  }
  seed();

  /* ---------- ui helpers ---------- */
  const toast = (m) => {
    const t = $('#toast');
    t.textContent = m;
    t.classList.add('on');
    clearTimeout(toast.h);
    toast.h = setTimeout(() => t.classList.remove('on'), 3200);
  };
  const openM = (h) => {
    $('#md').innerHTML = h;
    label();
    $('#ov').classList.add('on');
    $('#md').querySelector('input,select,button')?.focus();
  };
  const closeM = () => $('#ov').classList.remove('on');
  const bd = (t, c) => `<span class="bd ${c || ''}">${esc(t)}</span>`;
  const stB = (st) => bd(st, st === 'Approved' ? 'ok' : st === 'Menunggu Approval' ? 'warn' : '');
  const due = (d) => {
    const k = Math.round((new Date(d) - NOW) / 864e5);
    return k < 0 ? bd(`Lewat ${-k} hari`, 'bad') : k <= 30 ? bd(`${k} hari lagi`, 'warn') : bd(fd(d), 'ok');
  };
  const tbl = (heads, rows, empty = 'Belum ada data.') =>
    rows.length
      ? `<div class="scroll"><table class="stack"><thead><tr>${heads.map((h) => `<th class="${h[0] === '#' ? 'n' : ''}">${esc(h.replace(/^#/, ''))}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`
      : `<div class="empty">${empty}</div>`;
  const apBtn = (kind, x, perm) =>
    x.st === 'Approved'
      ? `<span class="mut">oleh ${esc(x.apBy)}</span>`
      : can(perm)
        ? `<button class="btn sm ok" data-act="ap" data-k="${kind}" data-id="${x.id}">Approve</button>`
        : lock(perm);
  const opts = (arr, val, f) =>
    arr
      .map((x) => {
        const [v, l] = f(x);
        return `<option value="${esc(v)}" ${v == val ? 'selected' : ''}>${esc(l)}</option>`;
      })
      .join('');
  const routeTxt = (rs) =>
    rs
      .map((r) => lN(r[1]).replace(/^(Gudang|Pelabuhan|Pabrik|Pool|DC|Kios Tani|Rest Area) /, ''))
      .join(' → ');
  let VIEW = 'dash',
    Q = '',
    F = '',
    TAB = 'bulanan';

  /* ---------- views ---------- */
  const V = {};
  V.dash = () => {
    const pend =
      S.do.filter((d) => d.st !== 'Approved').length +
      S.spk.filter((s) => s.st !== 'Approved').length +
      S.pod.filter((p) => p.st !== 'Approved').length;
    const active = S.spk.filter((s) => s.st === 'Approved' && s.ev.length < 7).length;
    const ready = S.do.filter((d) => stage(d)[0] === 'Siap Ditagih');
    const ar = sumv(
      S.inv.filter((i) => i.st === 'Approved'),
      (i) => invTotal(i) - invPaid(i),
    );
    const ap = sumv(
      S.spk.filter((s) => s.mode === 'Vendor' && s.st === 'Approved'),
      (s) => s.cost - apPaid(s),
    );
    const docs = FLEET.flatMap((f) =>
      [
        ['Pajak tahunan', f.pt],
        ['Pajak 5 tahunan', f.p5],
        ['KIR', f.kir],
      ]
        .filter((x) => (x[1] - NOW) / 864e5 <= 30)
        .map((x) => ({ f, x })),
    );
    const cnt = [
      ['DO masuk', S.do.length],
      ['DO approved', S.do.filter((d) => d.st === 'Approved').length],
      ['Sudah SPK', S.spk.length],
      ['Selesai bongkar', S.spk.filter((s) => s.ev.length === 7).length],
      ['POD approved', S.pod.filter((p) => p.st === 'Approved').length],
      ['Ditagihkan', S.inv.reduce((n, i) => n + i.doIds.length, 0)],
    ];
    const mx = cnt[0][1] || 1;
    const done = S.spk
      .filter((s) => s.ev.length === 7)
      .map((s) => ({ s, lt: (s.ev[6] - s.ev[0]) / 36e5, d: S.do.find((d) => d.id === s.doId) }));
    const lmx = Math.max(...done.map((x) => x.lt), 1);
    const alerts = [
      ...docs.map(({ f, x }) => [
        x[1] < NOW ? 'bad' : 'warn',
        `${x[0]} ${f.pl} (${f.t}) ${x[1] < NOW ? 'sudah lewat' : 'jatuh tempo'} ${fd(x[1])}`,
      ]),
      ...DRV.filter((d) => Object.values(d.docs).includes(0)).map((d) => [
        'warn',
        `Berkas supir ${d.n} belum lengkap: ${Object.entries(d.docs)
          .filter((e) => !e[1])
          .map((e) => e[0])
          .join(', ')}`,
      ]),
      ...(pend ? [['acc', `${pend} dokumen DO/SPK/POD menunggu approval`]] : []),
      ...(ready.length ? [['ok', `${ready.length} DO sudah POD approved dan siap ditagihkan`]] : []),
    ];
    return `<p class="demo">Selamat datang, login sebagai <b>${esc(ROLE)}</b>. Semua angka di bawah berasal dari data contoh demo dan dihitung langsung dari transaksi.</p>
  <div class="kpis">
   <div class="kpi"><small>DO bulan ini</small><strong>${S.do.filter((d) => ym(d.date) === ym(NOW)).length}</strong><span>${S.do.length} DO total di demo</span></div>
   <div class="kpi"><small>SPK dalam perjalanan</small><strong>${active}</strong><span>tercatat real-time</span></div>
   <div class="kpi"><small>Menunggu approval</small><strong>${pend}</strong><span>DO, SPK, POD</span></div>
   <div class="kpi"><small>Siap ditagih</small><strong>${rp(sumv(ready, (d) => d.price))}</strong><span>${ready.length} DO, POD approved</span></div>
   <div class="kpi"><small>Piutang outstanding</small><strong>${rp(ar)}</strong><span>${S.inv.length} invoice</span></div>
   <div class="kpi"><small>Utang vendor outstanding</small><strong>${rp(ap)}</strong><span>tidak bisa dibayar lebih</span></div>
  </div>
  <div class="g2">
   <div class="card"><h2>Alur dokumen: DO sampai tagihan</h2><p class="sub">Setiap tahap terkunci 1 banding 1, sehingga DO yang hilang di tengah jalan langsung terlihat.</p>
   ${cnt.map((c) => `<div class="hbar"><span>${c[0]}</span><div><i style="width:${(c[1] / mx) * 100}%"></i></div><em>${c[1]}</em></div>`).join('')}
   <div class="sum" style="border-top:1px solid var(--line);padding-top:12px;margin-top:14px"><span>Nilai seluruh DO approved</span><b>${rp(
     sumv(
       S.do.filter((d) => d.st === 'Approved'),
       (d) => d.price,
     ),
   )}</b><span>Sudah ditagihkan</span><b>${rp(sumv(S.inv, (i) => i.dpp))}</b><span>Masih di lapangan / belum POD</span><b>${rp(
     sumv(
       S.do.filter((d) => d.st === 'Approved' && !['Siap Ditagih', 'Ditagih', 'Lunas'].includes(stage(d)[0])),
       (d) => d.price,
     ),
   )}</b><span>Siap ditagih, belum dibuat invoice</span><b>${rp(sumv(ready, (d) => d.price))}</b></div></div>
   <div class="card"><h2>Perlu perhatian</h2><p class="sub">Peringatan otomatis dari armada, berkas, dan approval.</p>${alerts.map((a) => `<div class="alert"><span class="dot ${a[0]}"></span><span>${esc(a[1])}</span></div>`).join('') || '<div class="empty">Semua aman.</div>'}</div>
  </div>
  <div class="g2">
   <div class="card"><h2>Lead time perjalanan</h2><p class="sub">Dari masuk antrean muat sampai selesai bongkar, dari timestamp tracking.</p>
   ${
     done
       .map(
         (x) =>
           `<div class="hbar"><span>${esc(x.d.no.slice(-4))} · ${esc(
             cN(x.d.cust)
               .replace(/^(PT|CV) /, '')
               .split(' ')[0],
           )}</span><div><i style="width:${(x.lt / lmx) * 100}%"></i></div><em>${x.lt.toFixed(1).replace('.', ',')} j</em></div>`,
       )
       .join('') || '<div class="empty">Belum ada perjalanan selesai.</div>'
   }</div>
   <div class="card"><h2>Jejak aktivitas</h2><p class="sub">Audit trail: siapa melakukan apa, kapan.</p>${S.log
     .slice(0, 8)
     .map(
       (l) =>
         `<div class="alert"><span class="dot"></span><span>${esc(l.t)}<br><span class="mut">${esc(l.r)} · ${fdt(l.ts)}</span></span></div>`,
     )
     .join('')}</div>
  </div>`;
  };
  V.users =
    () => `<div class="card"><h2>Pengguna</h2><p class="sub">Contoh akun. Setiap akun terikat ke satu role.</p>${tbl(
      ['Nama', 'Username', 'Role', 'Status'],
      USERS.map(
        (u) =>
          `<tr><td>${esc(u[0])}</td><td class="mut">${esc(
            u[0]
              .toLowerCase()
              .replace(/[^a-z]+/g, '.')
              .replace(/^\.|\.$/g, ''),
          )}</td><td>${bd(u[1], 'info')}</td><td>${bd('Aktif', 'ok')}</td></tr>`,
      ),
    )}</div>
 <div class="card"><h2>Hak akses per role</h2><p class="sub">Centang untuk membuka menu bagi role tersebut. Perubahan langsung berlaku di menu samping. Role baru bisa ditambahkan sesuai struktur MPM.</p>
 <div class="bar">${can('users') ? `<input id="nr" placeholder="Nama role baru, mis. Kasir"><button class="btn" data-act="addrole">Tambah role</button>` : lock('users')}</div>
 <div class="scroll"><table class="mx"><thead><tr><th>Role</th>${GROUPS.map((g) => `<th>${g[1]}</th>`).join('')}</tr></thead><tbody>${Object.keys(
   ROLE_G,
 )
   .map(
     (r) =>
       `<tr><td>${esc(r)}</td>${GROUPS.map((g) => `<td><input type="checkbox" aria-label="${esc(r + ' ' + g[1])}" data-act="perm" data-r="${esc(r)}" data-g="${g[0]}" ${ROLE_G[r].includes(g[0]) ? 'checked' : ''} ${can('users') && r !== 'Super Admin' ? '' : 'disabled'}></td>`).join('')}</tr>`,
   )
   .join('')}</tbody></table></div>
 <p class="mut">Hak input dan approval: DO oleh Staff DO, SPK oleh Planning Man, tracking dan POD oleh Monitoring Man, keuangan oleh Finance; approval oleh GM/Direksi. Semua bisa disesuaikan saat implementasi.</p></div>`;
  V.cust =
    () => `<div class="card"><div class="bar"><div class="sp"><h2>Master pelanggan</h2></div>${can('master') ? '<button class="btn pri" data-act="newcust">+ Pelanggan</button>' : lock('master')}</div>${tbl(
      ['Pelanggan', 'NPWP', 'PIC', 'Jumlah project'],
      CUST.map(
        (c) =>
          `<tr><td>${esc(c.n)}</td><td class="mono">${esc(c.npwp)}</td><td>${esc(c.pic)}</td><td class="n">${PROJ.filter((p) => p.c === c.id).length}</td></tr>`,
      ),
    )}</div>
 <div class="card"><h2>Master project pelanggan</h2><p class="sub">Satu pelanggan bisa punya beberapa project dengan lokasi dan tarif berbeda.</p>${tbl(
   ['Project', 'Pelanggan', 'Lokasi terdaftar', 'DO'],
   PROJ.map(
     (p) =>
       `<tr><td>${esc(p.n)}</td><td>${esc(cN(p.c))}</td><td class="n">${LOC.filter((l) => l.p === p.id).length}</td><td class="n">${S.do.filter((d) => d.proj === p.id).length}</td></tr>`,
   ),
 )}</div>`;
  V.vend =
    () => `<div class="card"><h2>Master vendor</h2><p class="sub">Status PKP menentukan perlakuan pajak saat utang dibayar.</p>${tbl(
      ['Vendor', 'Status pajak', 'Armada', 'SPK berjalan'],
      VEND.map(
        (v) =>
          `<tr><td>${esc(v.n)}</td><td>${v.pkp ? bd('PKP', 'info') : bd('Non-PKP')}</td><td class="n">${VFLEET.filter((f) => f.v === v.id).length}</td><td class="n">${S.spk.filter((s) => s.vendor === v.id).length}</td></tr>`,
      ),
    )}</div>
 <div class="card"><h2>Master armada vendor</h2>${tbl(
   ['Nopol', 'Jenis', 'Vendor'],
   VFLEET.map(
     (f) => `<tr><td class="mono">${esc(f.pl)}</td><td>${esc(f.t)}</td><td>${esc(vN(f.v))}</td></tr>`,
   ),
 )}</div>`;
  V.mpm =
    () => `<div class="card"><h2>Master armada MPM</h2><p class="sub">Aset internal. Status pajak dan KIR dipantau di Fleet Management.</p>${tbl(
      ['Nopol', 'Jenis', 'SIM wajib', 'Trip'],
      FLEET.map(
        (f) =>
          `<tr><td class="mono">${esc(f.pl)}</td><td>${esc(f.t)}</td><td>${esc(SIMREQ[f.t])}</td><td class="n">${S.spk.filter((s) => s.truck === f.id).length}</td></tr>`,
      ),
    )}</div>
 <div class="card"><h2>Master supir MPM</h2>${tbl(
   ['Nama', 'SIM', 'Masa berlaku SIM', 'Trip'],
   DRV.map(
     (d) =>
       `<tr><td>${esc(d.n)}</td><td>${esc(d.sim)}</td><td>${due(d.exp)}</td><td class="n">${S.spk.filter((s) => s.driver === d.id).length}</td></tr>`,
   ),
 )}</div>`;
  V.loc = () =>
    `<div class="card"><div class="bar"><div class="sp"><h2>Tempat muat, transit, dan bongkar</h2></div>${can('master') ? '<button class="btn pri" data-act="newloc">+ Lokasi</button>' : lock('master')}</div><p class="sub">Lokasi diikat ke project pelanggan, jadi Staff DO hanya memilih dari daftar, tidak mengetik ulang.</p>${tbl(
      ['Lokasi', 'Tipe', 'Project', 'Pelanggan'],
      LOC.map((l) => {
        const p = PROJ.find((x) => x.id === l.p);
        return `<tr><td>${esc(l.n)}</td><td>${bd(l.t, l.t === 'Muat' ? 'info' : l.t === 'Bongkar' ? 'acc' : '')}</td><td>${esc(p.n)}</td><td>${esc(cN(p.c))}</td></tr>`;
      }),
    )}</div>`;
  V.route = () =>
    `<div class="card"><h2>Template rute</h2><p class="sub">Rute yang pernah dipakai tersimpan di sini. Saat input DO, cukup pilih template, tidak perlu memilih titik satu per satu. Centang "Simpan sebagai template" di form DO untuk menambah.</p>${tbl(
      ['Nama template', 'Pelanggan', 'Urutan titik'],
      ROUTES.map(
        (r) =>
          `<tr><td>${esc(r.n)}</td><td>${esc(cN(r.c))}</td><td>${r.r.map((x) => `${bd(x[0], x[0] === 'Muat' ? 'info' : x[0] === 'Bongkar' ? 'acc' : '')} ${esc(lN(x[1]))}`).join('<br>')}</td></tr>`,
      ),
    )}</div>`;
  V.price = () =>
    `<div class="card"><h2>Sales pricing</h2><div class="hold"><b>Ditahan sementara.</b> Modul ini menunggu formulasi harga dari pihak MPM. Selama itu, harga jual jasa diinput manual di form DO. Setelah formula diterima, harga akan terisi otomatis berdasarkan pelanggan, project, rute, dan jenis armada.</div></div>`;
  V.fleet =
    () => `<div class="card"><h2>Status pajak dan KIR armada MPM</h2><p class="sub">Merah: lewat jatuh tempo. Kuning: 30 hari ke depan.</p>${tbl(
      ['Nopol', 'Jenis', 'Pajak tahunan', 'Pajak 5 tahunan', 'KIR'],
      FLEET.map(
        (f) =>
          `<tr><td class="mono">${esc(f.pl)}</td><td>${esc(f.t)}</td><td>${due(f.pt)}</td><td>${due(f.p5)}</td><td>${due(f.kir)}</td></tr>`,
      ),
    )}</div>
 <div class="card"><h2>Kelengkapan berkas supir</h2>${tbl(
   ['Supir', ...Object.keys(DRV[0].docs), '#Lengkap'],
   DRV.map((d) => {
     const v = Object.values(d.docs);
     return `<tr><td>${esc(d.n)}</td>${v.map((x) => `<td>${x ? bd('Ada', 'ok') : bd('Belum', 'bad')}</td>`).join('')}<td class="n">${Math.round((sumv(v, (x) => x) / v.length) * 100)}%</td></tr>`;
   }),
 )}</div>
 <div class="card"><h2>Kecocokan SIM supir dengan armada</h2><p class="sub">Mencegah tilang karena SIM tidak sesuai kendaraan. Sistem menolak penugasan yang tidak cocok saat SPK dibuat.</p><div class="scroll"><table class="mx"><thead><tr><th>Supir (SIM)</th>${FLEET.map((f) => `<th>${esc(f.t)}<br><span class="mut">${esc(f.pl)}</span></th>`).join('')}</tr></thead><tbody>${DRV.map((d) => `<tr><td>${esc(d.n)} <span class="mut">(${esc(d.sim)})</span></td>${FLEET.map((f) => `<td>${SIMLV[d.sim] >= SIMLV[SIMREQ[f.t]] ? bd('Boleh', 'ok') : bd('Tidak', 'bad')}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
  V.do = () => {
    const st = ['Menunggu Approval', 'Approved', 'SPK Draft', 'Siap Ditagih', 'Ditagih', 'Lunas'];
    const L = S.do
      .filter(
        (d) =>
          (!Q || (d.no + d.ref + cN(d.cust)).toLowerCase().includes(Q.toLowerCase())) &&
          (!F || stage(d)[0] === F || (F === 'Dalam Perjalanan' && STEPS.includes(stage(d)[0]))),
      )
      .slice()
      .reverse();
    return `<div class="card"><div class="bar"><input id="q" placeholder="Cari no. DO, ref, pelanggan" value="${esc(Q)}"><select id="f"><option value="">Semua status</option>${[...st, 'Dalam Perjalanan'].map((s) => `<option ${s === F ? 'selected' : ''}>${s}</option>`).join('')}</select><span class="sp"></span>${can('do') ? '<button class="btn pri" data-act="newdo">+ Input DO</button>' : lock('do')}</div>
  ${tbl(
    [
      'No. DO',
      'Tanggal',
      'Pelanggan / project',
      'No. ref order',
      'Surat jalan',
      'Rute',
      '#Harga',
      'Status',
      'Aksi',
    ],
    L.map((d) => {
      const [s, c] = stage(d);
      return `<tr><td class="mono">${esc(d.no)}</td><td class="mut">${fd(d.date)}</td><td>${esc(cN(d.cust))}<br><span class="mut">${esc(pN(d.proj))}</span></td><td class="mono">${esc(d.ref)}</td><td class="n">${d.sj.length}</td><td class="mut">${esc(routeTxt(d.routes))}</td><td class="n">${rp(d.price)}</td><td>${bd(s, c)}</td><td><div class="acts"><button class="btn sm" data-act="dodet" data-id="${d.id}">Detail</button>${d.st !== 'Approved' ? apBtn('do', d, 'doA') : ''}</div></td></tr>`;
    }),
    'Tidak ada DO yang cocok.',
  )}</div>`;
  };
  V.spk = () => {
    const free = S.do.filter((d) => d.st === 'Approved' && !spkOf(d.id));
    return `<div class="card"><div class="bar"><div class="sp"><h2>Surat Perintah Kerja</h2><p class="sub" style="margin:0">${free.length} DO approved belum dibuatkan SPK. Satu DO hanya bisa ditarik ke satu SPK.</p></div>${can('spk') ? `<button class="btn pri" data-act="newspk" ${free.length ? '' : 'disabled'}>+ Buat SPK</button>` : lock('spk')}</div>
  ${tbl(
    ['No. SPK', 'DO', 'Armada', 'Kendaraan', 'Supir / vendor', '#Biaya', 'Status', 'Aksi'],
    S.spk
      .slice()
      .reverse()
      .map((s) => {
        const d = S.do.find((x) => x.id === s.doId);
        const f = fT(s.truck);
        return `<tr><td class="mono">${esc(s.no)}</td><td class="mono">${esc(d.no)}</td><td>${bd(s.mode, s.mode === 'MPM' ? 'info' : 'acc')}</td><td>${s.mode === 'MPM' ? esc(f.pl + ' · ' + f.t) : esc(s.vpl + ' · ' + s.vt)}</td><td>${s.mode === 'MPM' ? esc(dN(s.driver)) : esc(vN(s.vendor))}</td><td class="n">${rp(s.mode === 'MPM' ? sumv(Object.values(s.uj), (v) => v) : s.cost)}<br><span class="mut">${s.mode === 'MPM' ? 'uang jalan' : 'sewa, DP ' + rp(s.dp)}</span></td><td>${stB(s.st)}</td><td>${apBtn('spk', s, 'spkA')}</td></tr>`;
      }),
  )}</div>`;
  };
  V.trip = () => {
    const L = S.spk
      .filter((s) => s.st === 'Approved')
      .filter((s) => (F === 'selesai' ? s.ev.length === 7 : s.ev.length < 7))
      .slice()
      .reverse();
    return `<div class="tabs"><button class="${F !== 'selesai' ? 'on' : ''}" data-act="tf" data-v="">Dalam proses</button><button class="${F === 'selesai' ? 'on' : ''}" data-act="tf" data-v="selesai">Selesai bongkar</button></div>
  <p class="demo">Setiap perubahan status tercatat waktunya (time-stamped) untuk menghitung slot time dan lead time. Menu ini juga menjadi dasar aplikasi Android untuk supir lewat API ErpMpm.</p>
  <div class="trips">${
    L.map((s) => {
      const d = S.do.find((x) => x.id === s.doId);
      const i = tripIdx(s);
      const nx = STEPS[i + 1];
      return `<div class="card trip"><div class="bar" style="margin:0"><div class="sp"><h3>${esc(s.no)} · ${esc(d.no)}</h3><span class="mut">${esc(cN(d.cust))} · ${s.mode === 'MPM' ? esc(fT(s.truck).pl + ' / ' + dN(s.driver)) : esc(s.vpl + ' / ' + vN(s.vendor))}</span></div>${bd(STEPS[i] || 'Belum mulai', i === 6 ? 'ok' : 'info')}</div>
   <div class="step">${STEPS.map((t, k) => `<div class="${k < i ? 'd' : k === i ? 'c' : ''}">${t}<time>${s.ev[k] ? fdt(s.ev[k]) : ''}</time></div>`).join('')}</div>
   <div class="bar" style="margin:0"><span class="mut sp">${esc(routeTxt(d.routes))}${i >= 0 ? ` · berjalan ${dur((i === 6 ? s.ev[6] : new Date()) - s.ev[0])}` : ''}</span>${nx ? (can('trip') ? `<button class="btn sm pri" data-act="step" data-id="${s.id}">Catat: ${nx}</button>` : lock('trip')) : ''}</div></div>`;
    }).join('') || '<div class="card empty">Tidak ada perjalanan.</div>'
  }</div>`;
  };
  V.pod = () => {
    const el = S.spk.filter((s) => s.st === 'Approved' && tripIdx(s) >= 4 && !podOf(s.id));
    return `<div class="card"><h2>Siap dibuatkan POD</h2><p class="sub">POD sudah bisa di-draft begitu perjalanan masuk Antre Bongkar.</p>${tbl(
      ['SPK', 'DO', 'Pelanggan', 'Status perjalanan', 'Aksi'],
      el.map((s) => {
        const d = S.do.find((x) => x.id === s.doId);
        return `<tr><td class="mono">${esc(s.no)}</td><td class="mono">${esc(d.no)}</td><td>${esc(cN(d.cust))}</td><td>${bd(STEPS[tripIdx(s)], 'info')}</td><td>${can('pod') ? `<button class="btn sm pri" data-act="newpod" data-id="${s.id}">Draft POD</button>` : lock('pod')}</td></tr>`;
      }),
      'Tidak ada SPK yang menunggu POD.',
    )}</div>
  <div class="card"><h2>Daftar POD</h2><p class="sub">Hanya POD berstatus Approved yang membuat DO sah ditagihkan, menutup celah kebocoran penagihan.</p>${tbl(
    ['No. POD', 'SPK / DO', 'Penerima', 'Lampiran', 'Status', 'Aksi'],
    S.pod
      .slice()
      .reverse()
      .map((p) => {
        const s = S.spk.find((x) => x.id === p.spkId);
        const d = S.do.find((x) => x.id === s.doId);
        return `<tr><td class="mono">${esc(p.no)}</td><td class="mono">${esc(s.no)}<br>${esc(d.no)}</td><td>${esc(p.recv)}<br><span class="mut">${esc(p.note)}</span></td><td class="mut">${esc(p.files.join(', '))}</td><td>${stB(p.st)}</td><td>${apBtn('pod', p, 'podA')}</td></tr>`;
      }),
  )}</div>`;
  };
  V.inv =
    () => `<div class="card"><div class="bar"><div class="sp"><h2>Sales invoice</h2><p class="sub" style="margin:0">Satu invoice bisa menggabungkan beberapa DO yang POD-nya sudah approved.</p></div>${can('fin') ? '<button class="btn pri" data-act="newinv">+ Buat invoice</button>' : lock('fin')}</div>
 ${tbl(
   ['No. invoice', 'Tanggal', 'Pelanggan', 'DO', '#DPP', '#PPN', '#Total', '#Terbayar', 'Status', 'Aksi'],
   S.inv
     .slice()
     .reverse()
     .map(
       (i) =>
         `<tr><td class="mono">${esc(i.no)}</td><td class="mut">${fd(i.date)}</td><td>${esc(cN(i.cust))}</td><td class="mono">${i.doIds.map((id) => esc(S.do.find((d) => d.id === id).no)).join('<br>')}</td><td class="n">${rp(i.dpp)}</td><td class="n">${rp(i.ppn)}</td><td class="n">${rp(invTotal(i))}</td><td class="n">${rp(invPaid(i))}</td><td>${i.st !== 'Approved' ? stB(i.st) : invPaid(i) >= invTotal(i) - 1 ? bd('Lunas', 'ok') : bd('Outstanding', 'acc')}</td><td>${apBtn('inv', i, 'finA')}</td></tr>`,
     ),
 )}</div>`;
  V.rcv =
    () => `<div class="card"><div class="bar"><div class="sp"><h2>Penerimaan piutang</h2><p class="sub" style="margin:0">Setiap penerimaan yang di-approve otomatis membentuk jurnal dan laporan laba rugi.</p></div>${can('fin') ? '<button class="btn pri" data-act="newrcv">+ Catat penerimaan</button>' : lock('fin')}</div>
 ${tbl(
   ['No.', 'Tanggal', 'Invoice', 'Pelanggan', '#Diterima', '#PPh 23 dipotong', 'Status', 'Aksi'],
   S.rcv
     .slice()
     .reverse()
     .map((r) => {
       const i = S.inv.find((x) => x.id === r.invId);
       return `<tr><td class="mono">${esc(r.no)}</td><td class="mut">${fd(r.date)}</td><td class="mono">${esc(i.no)}</td><td>${esc(cN(i.cust))}</td><td class="n">${rp(r.amt)}</td><td class="n">${rp(r.pph)}</td><td>${stB(r.st)}</td><td>${apBtn('rcv', r, 'finA')}</td></tr>`;
     }),
 )}</div>
 <div class="card"><h2>Umur piutang</h2>${tbl(
   ['Invoice', 'Pelanggan', 'Umur', '#Outstanding'],
   S.inv
     .filter((i) => i.st === 'Approved' && invPaid(i) < invTotal(i) - 1)
     .map(
       (i) =>
         `<tr><td class="mono">${esc(i.no)}</td><td>${esc(cN(i.cust))}</td><td>${Math.round((NOW - i.date) / 864e5)} hari</td><td class="n">${rp(invTotal(i) - invPaid(i))}</td></tr>`,
     ),
   'Tidak ada piutang outstanding.',
 )}</div>`;
  V.vch = () =>
    `<div class="card"><h2>Voucher uang jalan supir MPM</h2><p class="sub">Dibuat otomatis saat SPK armada MPM di-approve. Relasi 1 banding 1 dengan SPK dan DO, sehingga uang jalan tidak bisa diberikan dua kali.</p>${tbl(
      ['No. voucher', 'SPK', 'DO', 'Supir', 'Rincian', '#Jumlah', 'Status', 'Aksi'],
      S.vch
        .slice()
        .reverse()
        .map((v) => {
          const s = S.spk.find((x) => x.id === v.spkId);
          const d = S.do.find((x) => x.id === s.doId);
          return `<tr><td class="mono">${esc(v.no)}</td><td class="mono">${esc(s.no)}</td><td class="mono">${esc(d.no)}</td><td>${esc(dN(s.driver))}</td><td class="mut">${Object.entries(
            s.uj,
          )
            .map((e) => esc(e[0]) + ' ' + rp(e[1]))
            .join(
              '<br>',
            )}</td><td class="n">${rp(v.amt)}</td><td>${v.st === 'Approved' ? bd('Dicairkan', 'ok') : stB(v.st)}</td><td>${apBtn('vch', v, 'finA')}</td></tr>`;
        }),
    )}</div>`;
  V.rbs = () =>
    `<div class="card"><div class="bar"><div class="sp"><h2>Reimburse supir ke MPM</h2><p class="sub" style="margin:0">Untuk uang jalan yang kurang. Wajib melampirkan bukti pembayaran.</p></div>${can('fin') ? '<button class="btn pri" data-act="newrbs">+ Ajukan reimburse</button>' : lock('fin')}</div>${tbl(
      ['No.', 'SPK', 'Supir', 'Rincian', 'Bukti', '#Jumlah', 'Status', 'Aksi'],
      S.rbs
        .slice()
        .reverse()
        .map((r) => {
          const s = S.spk.find((x) => x.id === r.spkId);
          return `<tr><td class="mono">${esc(r.no)}</td><td class="mono">${esc(s.no)}</td><td>${esc(dN(s.driver))}</td><td class="mut">${r.items.map((i) => esc(i[0])).join('<br>')}</td><td class="mut">${esc(r.files.join(', '))}</td><td class="n">${rp(r.amt)}</td><td>${stB(r.st)}</td><td>${apBtn('rbs', r, 'finA')}</td></tr>`;
        }),
    )}</div>`;
  V.ap = () => {
    const L = S.spk.filter((s) => s.mode === 'Vendor' && s.st === 'Approved');
    return `<div class="card"><h2>Utang tagihan vendor</h2><p class="sub">Lahir otomatis dari SPK armada vendor. Pembayaran tidak bisa melebihi outstanding di SPK.</p>${tbl(
      ['SPK', 'DO', 'Vendor', 'Pajak', '#Nilai sewa', '#Terbayar', '#Proses', '#Outstanding', 'Aksi'],
      L.slice()
        .reverse()
        .map((s) => {
          const d = S.do.find((x) => x.id === s.doId);
          const v = VEND.find((x) => x.id === s.vendor);
          const os = s.cost - apPaid(s);
          return `<tr><td class="mono">${esc(s.no)}</td><td class="mono">${esc(d.no)}</td><td>${esc(v.n)}</td><td>${v.pkp ? bd('PKP', 'info') : bd('Non-PKP')}</td><td class="n">${rp(s.cost)}</td><td class="n">${rp(apPaid(s))}</td><td class="n">${rp(apPend(s))}</td><td class="n"><b>${rp(os)}</b></td><td>${os - apPend(s) > 0 ? (can('fin') ? `<button class="btn sm pri" data-act="newpay" data-id="${s.id}">Bayar</button>` : lock('fin')) : bd('Lunas', 'ok')}</td></tr>`;
        }),
    )}</div>`;
  };
  V.pay = () =>
    `<div class="card"><h2>Pembayaran tagihan vendor</h2><p class="sub">Setelah di-approve, pembayaran dinyatakan lunas dan otomatis memotong outstanding di Utang Tagihan Vendor.</p>${tbl(
      ['No.', 'Tanggal', 'SPK', 'Vendor', 'Keterangan', '#Jumlah', 'Status', 'Aksi'],
      S.pay
        .slice()
        .reverse()
        .map((p) => {
          const s = S.spk.find((x) => x.id === p.spkId);
          return `<tr><td class="mono">${esc(p.no)}</td><td class="mut">${fd(p.date)}</td><td class="mono">${esc(s.no)}</td><td>${esc(vN(s.vendor))}</td><td>${esc(p.note)}</td><td class="n">${rp(p.amt)}</td><td>${stB(p.st)}</td><td>${apBtn('pay', p, 'finA')}</td></tr>`;
        }),
    )}</div>`;
  V.rbc = () =>
    `<div class="card"><div class="bar"><div class="sp"><h2>Reimburse MPM ke pelanggan</h2><p class="sub" style="margin:0">Biaya parkir, bongkar, dan sejenisnya sesuai SLA. Satu DO satu tagihan reimburse, boleh banyak rincian. Tanpa perhitungan pajak.</p></div>${can('fin') ? '<button class="btn pri" data-act="newrbc">+ Buat tagihan reimburse</button>' : lock('fin')}</div>${tbl(
      ['No.', 'DO', 'Pelanggan', 'Rincian', 'Bukti', '#Jumlah', 'Status', 'Aksi'],
      S.rbc
        .slice()
        .reverse()
        .map((r) => {
          const d = S.do.find((x) => x.id === r.doId);
          return `<tr><td class="mono">${esc(r.no)}</td><td class="mono">${esc(d.no)}</td><td>${esc(cN(d.cust))}</td><td class="mut">${r.items.map((i) => esc(i[0]) + ' ' + rp(i[1])).join('<br>')}</td><td class="mut">${esc(r.files.join(', '))}</td><td class="n">${rp(r.amt)}</td><td>${stB(r.st)}</td><td>${apBtn('rbc', r, 'finA')}</td></tr>`;
        }),
    )}</div>`;
  const bal = () => {
    const b = {};
    for (const j of S.jr)
      for (const [a, dr, cr] of j.lines) {
        b[a] = b[a] || { dr: 0, cr: 0 };
        b[a].dr += dr;
        b[a].cr += cr;
      }
    return b;
  };
  V.gl = () => {
    const rows = [];
    let run = 0;
    for (const j of S.jr.slice().sort((a, b) => a.date - b.date))
      for (const [a, dr, cr] of j.lines) {
        if (F && a !== F) continue;
        const t = ACC[a][1];
        run += t === 'A' || t === 'X' ? dr - cr : cr - dr;
        rows.push(
          `<tr><td class="mut">${fd(j.date)}</td><td class="mono">${esc(j.no)}</td><td class="mono">${esc(j.ref)}</td><td>${esc(j.memo)}</td><td>${esc(a + ' ' + ACC[a][0])}</td><td class="n">${dr ? rp(dr) : ''}</td><td class="n">${cr ? rp(cr) : ''}</td>${F ? `<td class="n">${rp(run)}</td>` : ''}</tr>`,
        );
      }
    return `<div class="card"><div class="bar"><div class="sp"><h2>General ledger</h2><p class="sub" style="margin:0">Semua jurnal di sini terbentuk otomatis dari transaksi yang di-approve, tanpa input jurnal manual.</p></div><select id="f"><option value="">Semua akun</option>${Object.entries(
      ACC,
    )
      .map(([k, v]) => `<option value="${k}" ${k === F ? 'selected' : ''}>${k} ${v[0]}</option>`)
      .join(
        '',
      )}</select></div>${tbl(['Tanggal', 'No. jurnal', 'Ref', 'Keterangan', 'Akun', '#Debit', '#Kredit', ...(F ? ['#Saldo'] : [])], rows.reverse())}</div>`;
  };
  V.tb = () => {
    const b = bal();
    let td = 0,
      tc = 0;
    const rows = Object.keys(ACC)
      .filter((a) => b[a])
      .map((a) => {
        const t = ACC[a][1];
        const net = b[a].dr - b[a].cr;
        const d = net > 0 ? net : 0,
          c = net < 0 ? -net : 0;
        td += d;
        tc += c;
        return `<tr><td class="mono">${a}</td><td>${esc(ACC[a][0])}</td><td>${{ A: 'Aset', L: 'Liabilitas', E: 'Ekuitas', R: 'Pendapatan', X: 'Beban' }[t]}</td><td class="n">${d ? rp(d) : ''}</td><td class="n">${c ? rp(c) : ''}</td></tr>`;
      });
    rows.push(
      `<tr><td></td><td><b>Total</b></td><td></td><td class="n"><b>${rp(td)}</b></td><td class="n"><b>${rp(tc)}</b></td></tr>`,
    );
    return `<div class="card"><h2>Trial balance (neraca saldo)</h2><p class="sub">Per ${fd(NOW)}. ${Math.abs(td - tc) < 1 ? bd('Seimbang', 'ok') : bd('Tidak seimbang', 'bad')}</p>${tbl(['Akun', 'Nama', 'Kelompok', '#Debit', '#Kredit'], rows)}</div>`;
  };
  V.pl = () => {
    const P = {
      mingguan: [ago(7), '7 hari terakhir'],
      bulanan: [new Date(yr, NOW.getMonth(), 1), 'Bulan berjalan'],
      tahunan: [ago(365), '12 bulan terakhir'],
      ytd: [new Date(yr, 0, 1), 'Tahun berjalan'],
    };
    const [from, lab] = P[TAB];
    const b = {};
    for (const j of S.jr) {
      if (j.date < from) continue;
      for (const [a, dr, cr] of j.lines) {
        b[a] = (b[a] || 0) + dr - cr;
      }
    }
    const rev = Object.keys(ACC).filter((a) => ACC[a][1] === 'R'),
      exp = Object.keys(ACC).filter((a) => ACC[a][1] === 'X');
    const R = sumv(rev, (a) => -(b[a] || 0)),
      X = sumv(exp, (a) => b[a] || 0);
    return `<div class="tabs">${Object.entries({
      mingguan: 'Mingguan',
      bulanan: 'Bulanan',
      tahunan: 'Tahunan',
      ytd: 'Tahun berjalan',
    })
      .map(([k, v]) => `<button class="${k === TAB ? 'on' : ''}" data-act="tab" data-v="${k}">${v}</button>`)
      .join('')}</div>
 <div class="kpis"><div class="kpi"><small>Pendapatan</small><strong>${rp(R)}</strong><span>${lab}</span></div><div class="kpi"><small>Beban operasional</small><strong>${rp(X)}</strong><span>uang jalan, sewa vendor, reimburse</span></div><div class="kpi"><small>Laba kotor</small><strong>${rp(R - X)}</strong><span>margin ${R ? Math.round(((R - X) / R) * 100) : 0}%</span></div></div>
 <div class="card"><h2>Laporan laba rugi · ${lab}</h2><p class="sub">Sejak ${fd(from)}, dihitung dari jurnal otomatis.</p>${tbl(['Akun', '#Jumlah'], [...rev.map((a) => `<tr><td>${esc(ACC[a][0])}</td><td class="n">${rp(-(b[a] || 0))}</td></tr>`), `<tr><td><b>Total pendapatan</b></td><td class="n"><b>${rp(R)}</b></td></tr>`, ...exp.map((a) => `<tr><td>${esc(ACC[a][0])}</td><td class="n">(${rp(b[a] || 0)})</td></tr>`), `<tr><td><b>Laba kotor</b></td><td class="n"><b>${rp(R - X)}</b></td></tr>`])}</div>`;
  };
  V.close =
    () => `<div class="card"><h2>Closing periode ${yr}</h2><p class="sub">Periode yang sudah di-closing terkunci: transaksi bertanggal di bulan itu ditolak sistem, sehingga laporan yang sudah dilaporkan tidak berubah.</p>
 <div class="months">${Array.from({ length: 12 }, (_, m) => {
   const k = yr + '-' + String(m + 1).padStart(2, '0');
   const c = S.closed.includes(k);
   const fut = m > NOW.getMonth();
   return `<div><b>${new Date(yr, m, 1).toLocaleDateString('id-ID', { month: 'long' })}</b>${fut ? bd('Belum berjalan') : c ? bd('Terkunci', 'ok') : bd('Terbuka', 'warn')}${fut ? '' : can('close') ? `<button class="btn sm" data-act="cls" data-v="${k}">${c ? 'Buka kembali' : 'Closing bulan'}</button>` : ''}</div>`;
 }).join('')}</div>
 <div class="bar" style="margin-top:14px">${can('close') ? `<button class="btn" data-act="clsyr">Closing tahunan ${yr - 1}</button><span class="mut">Mengunci seluruh periode tahun ${yr - 1} dan memindahkan saldo laba ke tahun berjalan.</span>` : lock('close')}</div></div>`;

  /* ---------- render ---------- */
  function render() {
    const g = ROLE_G[ROLE] || [];
    const pend = {
      do: S.do.filter((d) => d.st !== 'Approved').length,
      spk: S.spk.filter((s) => s.st !== 'Approved').length,
      pod: S.pod.filter((p) => p.st !== 'Approved').length,
      inv: S.inv.filter((i) => i.st !== 'Approved').length,
      rcv: S.rcv.filter((i) => i.st !== 'Approved').length,
      vch: S.vch.filter((i) => i.st !== 'Approved').length,
      pay: S.pay.filter((i) => i.st !== 'Approved').length,
    };
    let html = '',
      lastG = '';
    for (const [grp, id, label, need] of MENU) {
      const gg = need || grp;
      if (!g.includes(gg)) continue;
      if (grp !== lastG && grp !== 'dash') {
        html += `<div class="grp">${GROUPS.find((x) => x[0] === grp)[1]}</div>`;
      }
      lastG = grp;
      html += `<a href="#${id}" data-v="${id}" class="${id === VIEW ? 'on' : ''}">${label}${pend[id] ? `<b>${pend[id]}</b>` : ''}</a>`;
    }
    $('#nav').innerHTML = html;
    const item = MENU.find((m) => m[1] === VIEW);
    if (!item || !g.includes(item[3] || item[0])) {
      $('#ttl').textContent = 'Akses ditolak';
      $('#main').innerHTML =
        `<div class="card empty">Role <b>${esc(ROLE)}</b> tidak punya akses ke menu ini. Atur di Pengaturan, User & Hak Akses.</div>`;
      return;
    }
    $('#ttl').textContent = item[2];
    $('#main').innerHTML = V[VIEW]();
    label();
  }
  function label() {
    for (const t of document.querySelectorAll('table.stack')) {
      const h = [...t.rows[0].cells].map((c) => c.textContent);
      for (const r of t.tBodies[0].rows) [...r.cells].forEach((c, i) => (c.dataset.l = h[i] || ''));
    }
  }
  const go = (v) => {
    VIEW = v;
    Q = '';
    F = '';
    render();
    $('#side').classList.remove('open');
    window.scrollTo(0, 0);
  };

  /* ---------- forms ---------- */
  const rowRoute = (t, l, proj) =>
    `<div class="row"><select name="rt">${['Muat', 'Transit', 'Bongkar'].map((x) => `<option ${x === t ? 'selected' : ''}>${x}</option>`).join('')}</select><select name="rl">${opts(
      LOC.filter((x) => !proj || x.p == proj),
      l,
      (x) => [x.id, x.n + ' (' + x.t + ')'],
    )}</select><button type="button" class="x" data-act="rm" aria-label="Hapus">✕</button></div>`;
  const rowSJ = (v) =>
    `<div class="row r2"><input name="sj" placeholder="No. surat jalan" value="${esc(v || '')}"><input type="file" name="sjf" accept=".pdf,.xls,.xlsx,image/*"><button type="button" class="x" data-act="rm" aria-label="Hapus">✕</button></div>`;
  const rowItem = () =>
    `<div class="row r2"><input name="it" placeholder="Rincian biaya"><input name="am" type="number" min="0" placeholder="Jumlah"><button type="button" class="x" data-act="rm" aria-label="Hapus">✕</button></div>`;
  function formDO() {
    openM(`<h2>Input order pengiriman (DO)</h2><form id="fm" data-f="do">
  <div class="fg"><div class="fld"><label>Pelanggan</label><select name="cust" id="dc">${opts(CUST, 1, (c) => [c.id, c.n])}</select></div><div class="fld"><label>Project</label><select name="proj" id="dp"></select></div></div>
  <div class="fg"><div class="fld"><label>No. ref order pelanggan</label><input name="ref" id="dref" required placeholder="mis. SPN/PO/2612/0011"></div><div class="fld"><label>Harga jual jasa (manual, sales pricing ditahan)</label><input name="price" type="number" min="0" value="4200000"></div></div>
  <div id="dupm"></div>
  <div class="fld"><label>Surat jalan (bisa lebih dari satu, lampiran PDF/Excel/foto)</label></div><div class="rows" id="sjr">${rowSJ()}</div><button type="button" class="btn sm" data-act="addsj">+ Surat jalan</button>
  <div class="bar" style="margin-top:14px"><b class="sp">Rute muat, transit, bongkar</b><select id="tpl"><option value="">Pakai template rute…</option>${opts(ROUTES, '', (r) => [r.id, r.n])}</select></div>
  <div class="rows" id="rr"></div><button type="button" class="btn sm" data-act="addrt">+ Titik rute</button>
  <label class="chk"><input type="checkbox" name="savetpl"> Simpan rute ini sebagai template</label>
  <div id="fe"></div><div class="mfoot"><button type="button" class="btn" data-act="x">Batal</button><button class="btn pri">Simpan DO</button></div></form>`);
    const sync = () => {
      const c = +$('#dc').value;
      $('#dp').innerHTML = opts(
        PROJ.filter((p) => p.c === c),
        '',
        (p) => [p.id, p.n],
      );
      $('#rr').innerHTML = rowRoute('Muat', '', $('#dp').value) + rowRoute('Bongkar', '', $('#dp').value);
    };
    $('#dc').onchange = sync;
    $('#dp').onchange = () => {
      $('#rr').innerHTML = rowRoute('Muat', '', $('#dp').value) + rowRoute('Bongkar', '', $('#dp').value);
    };
    sync();
    $('#tpl').onchange = (e) => {
      const r = ROUTES.find((x) => x.id == e.target.value);
      if (!r) return;
      $('#dc').value = r.c;
      const pid = LOC.find((l) => l.id === r.r[0][1]).p;
      $('#dp').innerHTML = opts(
        PROJ.filter((p) => p.c === r.c),
        pid,
        (p) => [p.id, p.n],
      );
      $('#rr').innerHTML = r.r.map((x) => rowRoute(x[0], x[1], pid)).join('');
      toast('Rute terisi dari template.');
    };
    $('#dref').oninput = (e) => {
      const m = dupCheck(e.target.value);
      $('#dupm').innerHTML = m
        ? `<div class="msg ${m.sim >= 0.999 ? 'bad' : 'warn'}">${m.sim >= 0.999 ? 'No. ref sudah dipakai' : 'Mirip ' + Math.round(m.sim * 100) + '%'} dengan <b>${esc(m.d.no)}</b> (ref ${esc(m.d.ref)}, ${esc(cN(m.d.cust))}). ${m.sim >= 0.999 ? 'DO ganda ditolak.' : 'Periksa kemungkinan order ganda sebelum menyimpan.'}</div>`
        : '';
    };
  }
  function formSPK() {
    const free = S.do.filter((d) => d.st === 'Approved' && !spkOf(d.id));
    openM(`<h2>Buat Surat Perintah Kerja</h2><form id="fm" data-f="spk">
  <div class="fld"><label>Tarik dari DO (hanya DO approved yang belum punya SPK)</label><select name="doId">${opts(free, '', (d) => [d.id, `${d.no} · ${cN(d.cust)} · ${routeTxt(d.routes)}`])}</select></div>
  <div class="tabs" style="margin-top:12px"><button type="button" class="on" data-act="mode" data-v="MPM">Armada MPM</button><button type="button" data-act="mode" data-v="Vendor">Armada vendor</button></div><input type="hidden" name="mode" value="MPM">
  <div id="mm"><div class="fg"><div class="fld"><label>Kendaraan MPM</label><select name="truck" id="st">${opts(FLEET, '', (f) => [f.id, `${f.pl} · ${f.t} (SIM ${SIMREQ[f.t]})`])}</select></div><div class="fld"><label>Supir</label><select name="driver" id="sd">${opts(DRV, '', (d) => [d.id, `${d.n} · SIM ${d.sim}`])}</select></div></div><div id="simm"></div>
  <b>Rincian uang jalan</b><div class="fg" style="margin-top:8px">${['BBM', 'Tol', 'Makan', 'Parkir & lain'].map((k, i) => `<div class="fld"><label>${k}</label><input type="number" min="0" name="uj_${i}" value="${[750000, 250000, 150000, 50000][i]}"></div>`).join('')}</div></div>
  <div id="mv" hidden><div class="fg"><div class="fld"><label>Vendor</label><select name="vendor" id="sv">${opts(VEND, '', (v) => [v.id, v.n + (v.pkp ? ' (PKP)' : '')])}</select></div><div class="fld"><label>Armada vendor</label><select name="vf" id="svf"></select></div></div>
  <div class="fg"><div class="fld"><label>Biaya sewa ke vendor</label><input type="number" min="0" name="cost" value="3000000"></div><div class="fld"><label>DP ke vendor</label><input type="number" min="0" name="dp" value="1000000"></div></div></div>
  <div id="fe"></div><div class="mfoot"><button type="button" class="btn" data-act="x">Batal</button><button class="btn pri">Simpan SPK</button></div></form>`);
    const chk = () => {
      const f = fT(+$('#st').value),
        d = DRV.find((x) => x.id == $('#sd').value);
      const ok = SIMLV[d.sim] >= SIMLV[SIMREQ[f.t]];
      const docs = [
        ['Pajak', f.pt],
        ['KIR', f.kir],
      ].filter((x) => x[1] < NOW);
      $('#simm').innerHTML =
        (ok
          ? `<div class="msg ok">SIM ${esc(d.sim)} sesuai untuk ${esc(f.t)}.</div>`
          : `<div class="msg bad">SIM ${esc(d.sim)} tidak sesuai untuk ${esc(f.t)} (wajib ${esc(SIMREQ[f.t])}). Penugasan akan ditolak.</div>`) +
        (docs.length
          ? `<div class="msg warn">${esc(f.pl)}: ${docs.map((x) => x[0]).join(' & ')} sudah lewat jatuh tempo.</div>`
          : '');
    };
    const vf = () => {
      $('#svf').innerHTML = opts(
        VFLEET.filter((x) => x.v == $('#sv').value),
        '',
        (x) => [x.pl + '|' + x.t, `${x.pl} · ${x.t}`],
      );
    };
    $('#st').onchange = chk;
    $('#sd').onchange = chk;
    $('#sv').onchange = vf;
    chk();
    vf();
  }
  function formPOD(id) {
    const s = S.spk.find((x) => x.id == id),
      d = S.do.find((x) => x.id === s.doId);
    openM(`<h2>Draft POD untuk ${esc(s.no)}</h2><p class="mut">${esc(d.no)} · ${esc(cN(d.cust))} · ${esc(routeTxt(d.routes))}</p><form id="fm" data-f="pod" data-id="${s.id}">
  <div class="fg"><div class="fld"><label>Nama penerima</label><input name="recv" required value="Petugas gudang"></div><div class="fld"><label>Kondisi muatan</label><select name="note"><option>Muatan lengkap, kondisi baik</option><option>Kurang sebagian, ada berita acara</option><option>Rusak sebagian, ada berita acara</option></select></div></div>
  <div class="fld"><label>Bukti serah terima (PDF, foto, Excel)</label><input type="file" name="files" multiple accept=".pdf,.xls,.xlsx,image/*"></div>
  <div id="fe"></div><div class="mfoot"><button type="button" class="btn" data-act="x">Batal</button><button class="btn pri">Simpan POD</button></div></form>`);
  }
  function formInv() {
    const rdy = (id) => S.do.filter((d) => d.cust === id && stage(d)[0] === 'Siap Ditagih').length;
    openM(`<h2>Buat sales invoice</h2><form id="fm" data-f="inv"><div class="fld"><label>Pelanggan</label><select name="cust" id="ic">${opts(CUST, (CUST.find((c) => rdy(c.id)) || CUST[0]).id, (c) => [c.id, c.n + (rdy(c.id) ? ` (${rdy(c.id)} DO siap ditagih)` : '')])}</select></div><div id="idl"></div>
  <label class="chk"><input type="checkbox" name="ppn" id="ippn" checked> Kenakan PPN (tarif efektif 11%; tarif dapat disesuaikan aturan perpajakan yang berlaku)</label>
  <div class="sum" id="isum"></div><div id="fe"></div><div class="mfoot"><button type="button" class="btn" data-act="x">Batal</button><button class="btn pri">Simpan invoice</button></div></form>`);
    const upd = () => {
      const ds = [...document.querySelectorAll('[name=di]:checked')].map((x) =>
        S.do.find((d) => d.id == x.value),
      );
      const dpp = sumv(ds, (d) => d.price),
        ppn = $('#ippn').checked ? Math.round(dpp * 0.11) : 0;
      $('#isum').innerHTML =
        `<span>DPP</span><b>${rp(dpp)}</b><span>PPN</span><b>${rp(ppn)}</b><span>Total tagihan</span><b>${rp(dpp + ppn)}</b><span class="mut">Estimasi PPh 23 (2%) dipotong pelanggan</span><b class="mut">${rp(dpp * 0.02)}</b>`;
    };
    const list = () => {
      const ds = S.do.filter((d) => d.cust == $('#ic').value && stage(d)[0] === 'Siap Ditagih');
      $('#idl').innerHTML =
        `<p class="mut">DO yang POD-nya sudah approved dan belum ditagih:</p>` +
        (ds
          .map(
            (d) =>
              `<label class="chk"><input type="checkbox" name="di" value="${d.id}" checked><span><b class="mono">${esc(d.no)}</b> · ref ${esc(d.ref)}<br><span class="mut">${esc(routeTxt(d.routes))} · ${rp(d.price)}</span></span></label>`,
          )
          .join('') ||
          '<div class="msg info">Tidak ada DO siap ditagih untuk pelanggan ini. Coba pelanggan lain, atau selesaikan POD-nya dulu.</div>');
      upd();
    };
    $('#ic').onchange = list;
    $('#idl').onchange = upd;
    $('#ippn').onchange = upd;
    list();
  }
  function formRcv() {
    const L = S.inv.filter(
      (i) =>
        i.st === 'Approved' &&
        invTotal(i) -
          invPaid(i) -
          sumv(
            S.rcv.filter((r) => r.invId === i.id && r.st !== 'Approved'),
            (r) => r.amt + r.pph,
          ) >
          1,
    );
    openM(
      `<h2>Catat penerimaan piutang</h2><form id="fm" data-f="rcv">${L.length ? `<div class="fld"><label>Invoice</label><select name="inv" id="ri">${opts(L, '', (i) => [i.id, `${i.no} · ${cN(i.cust)} · sisa ${rp(invTotal(i) - invPaid(i))}`])}</select></div><div class="fg" style="margin-top:12px"><div class="fld"><label>Jumlah diterima di bank</label><input type="number" min="0" name="amt" id="ra"></div><div class="fld"><label>PPh 23 dipotong pelanggan</label><input type="number" min="0" name="pph" id="rpph"></div></div>` : '<div class="msg info">Tidak ada invoice outstanding.</div>'}<div id="fe"></div><div class="mfoot"><button type="button" class="btn" data-act="x">Batal</button>${L.length ? '<button class="btn pri">Simpan</button>' : ''}</div></form>`,
    );
    if (L.length) {
      const f = () => {
        const i = S.inv.find((x) => x.id == $('#ri').value);
        const pph = Math.round(i.dpp * 0.02);
        $('#rpph').value = invPaid(i) ? 0 : pph;
        $('#ra').value = invTotal(i) - invPaid(i) - (invPaid(i) ? 0 : pph);
      };
      $('#ri').onchange = f;
      f();
    }
  }
  function formPay(id) {
    const s = S.spk.find((x) => x.id == id);
    const mx = s.cost - apPaid(s) - apPend(s);
    openM(
      `<h2>Bayar tagihan ${esc(vN(s.vendor))}</h2><p class="mut">${esc(s.no)} · nilai sewa ${rp(s.cost)} · sudah dibayar ${rp(apPaid(s))} · dalam proses ${rp(apPend(s))}</p><form id="fm" data-f="pay" data-id="${s.id}"><div class="fg"><div class="fld"><label>Jumlah bayar (maks ${rp(mx)})</label><input type="number" min="1" name="amt" value="${mx}"></div><div class="fld"><label>Keterangan</label><input name="note" value="Pelunasan"></div></div><div id="fe"></div><div class="mfoot"><button type="button" class="btn" data-act="x">Batal</button><button class="btn pri">Ajukan pembayaran</button></div></form>`,
    );
  }
  function formRB(kind) {
    const L =
      kind === 'rbs'
        ? S.spk.filter((s) => s.mode === 'MPM' && s.st === 'Approved')
        : S.do.filter((d) => d.st === 'Approved' && !S.rbc.find((r) => r.doId === d.id));
    openM(`<h2>${kind === 'rbs' ? 'Ajukan reimburse supir' : 'Tagihan reimburse ke pelanggan'}</h2><form id="fm" data-f="${kind}"><div class="fld"><label>${kind === 'rbs' ? 'SPK armada MPM' : 'DO (satu DO hanya satu tagihan reimburse)'}</label><select name="ref">${kind === 'rbs' ? opts(L, '', (s) => [s.id, `${s.no} · ${dN(s.driver)}`]) : opts(L, '', (d) => [d.id, `${d.no} · ${cN(d.cust)}`])}</select></div>
  <div class="fld" style="margin-top:12px"><label>Rincian biaya</label></div><div class="rows" id="itr">${rowItem()}</div><button type="button" class="btn sm" data-act="additem">+ Rincian</button>
  <div class="fld" style="margin-top:12px"><label>Bukti pembayaran (wajib)</label><input type="file" name="files" multiple accept=".pdf,image/*"></div><div id="fe"></div><div class="mfoot"><button type="button" class="btn" data-act="x">Batal</button><button class="btn pri">Simpan</button></div></form>`);
  }
  function doDetail(id) {
    const d = S.do.find((x) => x.id == id);
    const s = spkOf(d.id);
    const p = s && podOf(s.id);
    const i = invOfDo(d.id);
    const v = s && S.vch.find((x) => x.spkId === s.id);
    const ch = [
      [d.no, d.st === 'Approved'],
      [s ? s.no : 'SPK', s && s.st === 'Approved'],
      [s && s.ev.length ? STEPS[tripIdx(s)] : 'Perjalanan', s && s.ev.length === 7],
      [p ? p.no : 'POD', p && p.st === 'Approved'],
      [i ? i.no : 'Invoice', i && i.st === 'Approved'],
      [i && invPaid(i) >= invTotal(i) - 1 ? 'Lunas' : 'Pelunasan', i && invPaid(i) >= invTotal(i) - 1],
    ];
    openM(`<h2>${esc(d.no)}</h2><div class="chain">${ch.map((c, k) => `${k ? '<i>→</i>' : ''}<span class="${c[1] ? 'ok' : ''}">${esc(c[0])}</span>`).join('')}</div>
  <dl class="dl"><dt>Pelanggan</dt><dd>${esc(cN(d.cust))}</dd><dt>Project</dt><dd>${esc(pN(d.proj))}</dd><dt>No. ref order</dt><dd class="mono">${esc(d.ref)}</dd><dt>Tanggal</dt><dd>${fdt(d.date)}</dd><dt>Harga jual</dt><dd>${rp(d.price)}</dd><dt>Surat jalan</dt><dd>${d.sj.map(esc).join(', ')}</dd><dt>Lampiran</dt><dd>${d.files.map(esc).join(', ') || '-'}</dd><dt>Rute</dt><dd>${d.routes.map((r) => `${bd(r[0], r[0] === 'Muat' ? 'info' : r[0] === 'Bongkar' ? 'acc' : '')} ${esc(lN(r[1]))}`).join('<br>')}</dd>
  ${s ? `<dt>Armada</dt><dd>${s.mode === 'MPM' ? esc(fT(s.truck).pl + ' · ' + dN(s.driver)) : esc(s.vpl + ' · ' + vN(s.vendor))}</dd>` : ''}${v ? `<dt>Uang jalan</dt><dd>${esc(v.no)} · ${rp(v.amt)} · ${esc(v.st)}</dd>` : ''}<dt>Approval</dt><dd>${d.apBy ? esc(d.apBy) + ' · ' + fdt(d.apAt) : 'Belum'}</dd></dl>
  <div class="mfoot"><button class="btn" data-act="x">Tutup</button></div>`);
  }

  function submit(fm) {
    const fd_ = new FormData(fm),
      k = fm.dataset.f,
      all = (n) => fd_.getAll(n);
    if (k === 'do') {
      const rt = all('rt'),
        rl = all('rl');
      const m = dupCheck(fd_.get('ref'));
      if (m && m.sim >= 0.999) ERR(`No. ref ${fd_.get('ref')} sudah dipakai di ${m.d.no}. DO ganda ditolak.`);
      const files = [...fm.querySelectorAll('[name=sjf]')].flatMap((i) => [...i.files].map((f) => f.name));
      const d = addDO({
        cust: +fd_.get('cust'),
        proj: +fd_.get('proj'),
        ref: fd_.get('ref').trim(),
        price: +fd_.get('price'),
        sj: all('sj').filter(Boolean),
        files,
        routes: rt.map((t, i) => [t, +rl[i]]),
      });
      if (!d.sj.length) d.sj = ['(belum diisi)'];
      if (fd_.get('savetpl'))
        ROUTES.push({ id: ROUTES.length + 1, n: routeTxt(d.routes), c: d.cust, r: d.routes });
      toast(`${d.no} tersimpan, menunggu approval.`);
    }
    if (k === 'spk') {
      const mode = fd_.get('mode');
      let o = { doId: +fd_.get('doId'), mode };
      if (mode === 'MPM') {
        const f = fT(+fd_.get('truck')),
          dr = DRV.find((x) => x.id == fd_.get('driver'));
        if (SIMLV[dr.sim] < SIMLV[SIMREQ[f.t]])
          ERR(`SIM ${dr.sim} milik ${dr.n} tidak sesuai untuk ${f.t}. Pilih supir lain.`);
        o = {
          ...o,
          truck: f.id,
          driver: dr.id,
          uj: Object.fromEntries(
            ['BBM', 'Tol', 'Makan', 'Parkir & lain'].map((n, i) => [n, +fd_.get('uj_' + i)]),
          ),
        };
      } else {
        const [pl, t] = String(fd_.get('vf')).split('|');
        const cost = +fd_.get('cost'),
          dp = +fd_.get('dp');
        if (dp > cost) ERR('DP tidak boleh melebihi biaya sewa.');
        o = { ...o, vendor: +fd_.get('vendor'), vpl: pl, vt: t, cost, dp };
      }
      const d = S.do.find((x) => x.id === o.doId);
      o.doId = d.id;
      const s = addSPK(o);
      toast(`${s.no} dibuat untuk ${d.no}.`);
    }
    if (k === 'pod') {
      const files = [...fm.querySelector('[name=files]').files].map((f) => f.name);
      const p = addPOD({
        spkId: S.spk.find((x) => x.id == fm.dataset.id).id,
        recv: fd_.get('recv'),
        note: fd_.get('note'),
        files: files.length ? files : ['(lampiran menyusul)'],
      });
      toast(`${p.no} tersimpan sebagai draft.`);
    }
    if (k === 'inv') {
      const ids = all('di').map((v) => S.do.find((d) => d.id == v).id);
      const i = addInv({ cust: +fd_.get('cust'), doIds: ids, ppnOn: !!fd_.get('ppn') });
      toast(`${i.no} dibuat: ${rp(invTotal(i))}.`);
    }
    if (k === 'rcv') {
      const i = S.inv.find((x) => x.id == fd_.get('inv'));
      const amt = +fd_.get('amt'),
        pph = +fd_.get('pph');
      if (amt + pph > invTotal(i) - invPaid(i) + 1) ERR('Jumlah melebihi sisa tagihan invoice.');
      if (amt <= 0) ERR('Jumlah harus lebih dari nol.');
      const r = {
        id: Date.now(),
        no: no('RCV'),
        invId: i.id,
        amt,
        pph,
        date: new Date(),
        st: 'Menunggu Approval',
      };
      S.rcv.push(r);
      log(`Catat ${r.no}`);
      toast(`${r.no} tersimpan, menunggu approval.`);
    }
    if (k === 'pay') {
      const s = S.spk.find((x) => x.id == fm.dataset.id);
      const amt = +fd_.get('amt');
      const mx = s.cost - apPaid(s) - apPend(s);
      if (amt <= 0) ERR('Jumlah harus lebih dari nol.');
      if (amt > mx) ERR(`Ditolak: pembayaran ${rp(amt)} melebihi outstanding ${rp(mx)}.`);
      const p = {
        id: Date.now(),
        no: no('PAY'),
        spkId: s.id,
        amt,
        note: fd_.get('note'),
        date: new Date(),
        st: 'Menunggu Approval',
      };
      S.pay.push(p);
      log(`Ajukan ${p.no}`);
      toast(`${p.no} diajukan. Approve di menu Pembayaran Tagihan.`);
    }
    if (k === 'rbs' || k === 'rbc') {
      const it = all('it'),
        am = all('am');
      const items = it.map((t, i) => [t, +am[i]]).filter((x) => x[0] && x[1] > 0);
      if (!items.length) ERR('Isi minimal satu rincian biaya.');
      const files = [...fm.querySelector('[name=files]').files].map((f) => f.name);
      if (!files.length) ERR('Bukti pembayaran wajib dilampirkan.');
      const ref = fd_.get('ref');
      const o = {
        id: Date.now(),
        no: no(k.toUpperCase()),
        items,
        amt: sumv(items, (x) => x[1]),
        files,
        date: new Date(),
        st: 'Menunggu Approval',
      };
      if (k === 'rbs') o.spkId = S.spk.find((s) => s.id == ref).id;
      else o.doId = S.do.find((d) => d.id == ref).id;
      S[k].push(o);
      log(`Ajukan ${o.no}`);
      toast(`${o.no} tersimpan.`);
    }
    closeM();
    render();
  }

  /* ---------- events ---------- */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-act],[data-v]');
    if (!a) return;
    if (a.closest('#nav')) {
      e.preventDefault();
      go(a.dataset.v);
      return;
    }
    const t = a.dataset.act,
      id = a.dataset.id;
    try {
      if (t === 'x') closeM();
      else if (t === 'ap') {
        approve(a.dataset.k, S[a.dataset.k].find((x) => String(x.id) === id).id);
        toast('Disetujui. Dokumen terkunci dan tercatat di jejak aktivitas.');
        render();
      } else if (t === 'newdo') formDO();
      else if (t === 'newspk') formSPK();
      else if (t === 'newpod') formPOD(id);
      else if (t === 'newinv') formInv();
      else if (t === 'newrcv') formRcv();
      else if (t === 'newpay') formPay(id);
      else if (t === 'newrbs') formRB('rbs');
      else if (t === 'newrbc') formRB('rbc');
      else if (t === 'dodet') doDetail(id);
      else if (t === 'addsj') $('#sjr').insertAdjacentHTML('beforeend', rowSJ());
      else if (t === 'addrt')
        $('#rr').insertAdjacentHTML('beforeend', rowRoute('Transit', '', $('#dp').value));
      else if (t === 'additem') $('#itr').insertAdjacentHTML('beforeend', rowItem());
      else if (t === 'rm') {
        const r = a.closest('.rows');
        if (r.children.length > 1) a.parentElement.remove();
      } else if (t === 'mode') {
        a.parentElement.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b === a));
        $('[name=mode]').value = a.dataset.v;
        $('#mm').hidden = a.dataset.v !== 'MPM';
        $('#mv').hidden = a.dataset.v === 'MPM';
      } else if (t === 'step') {
        tripStep(S.spk.find((s) => String(s.id) === id));
        toast('Status tercatat dengan timestamp.');
        render();
      } else if (t === 'tf') {
        F = a.dataset.v;
        render();
      } else if (t === 'tab') {
        TAB = a.dataset.v;
        render();
      } else if (t === 'cls') {
        const k = a.dataset.v;
        if (S.closed.includes(k)) S.closed = S.closed.filter((x) => x !== k);
        else S.closed.push(k);
        log(`${S.closed.includes(k) ? 'Closing' : 'Buka'} periode ${k}`);
        render();
      } else if (t === 'clsyr') {
        for (let m = 1; m <= 12; m++) {
          const k = yr - 1 + '-' + String(m).padStart(2, '0');
          if (!S.closed.includes(k)) S.closed.push(k);
        }
        log(`Closing tahunan ${yr - 1}`);
        toast(`Seluruh periode ${yr - 1} terkunci.`);
      } else if (t === 'addrole') {
        const n = $('#nr').value.trim();
        if (n && !ROLE_G[n]) {
          ROLE_G[n] = ['dash'];
          fillRoles();
          render();
          toast(`Role ${n} ditambahkan. Atur menunya di tabel.`);
        }
      } else if (t === 'newcust') {
        openM(
          `<h2>Tambah pelanggan</h2><form id="fm" data-f="cust"><div class="fg"><div class="fld"><label>Nama pelanggan</label><input name="n" required></div><div class="fld"><label>NPWP</label><input name="npwp"></div><div class="fld"><label>PIC</label><input name="pic"></div><div class="fld"><label>Project pertama</label><input name="proj" required></div></div><div class="mfoot"><button type="button" class="btn" data-act="x">Batal</button><button class="btn pri">Simpan</button></div></form>`,
        );
      } else if (t === 'newloc') {
        openM(
          `<h2>Tambah lokasi</h2><form id="fm" data-f="loc"><div class="fg"><div class="fld"><label>Nama lokasi</label><input name="n" required></div><div class="fld"><label>Tipe</label><select name="t"><option>Muat</option><option>Transit</option><option>Bongkar</option></select></div><div class="fld"><label>Project</label><select name="p">${opts(PROJ, '', (p) => [p.id, p.n + ' · ' + cN(p.c)])}</select></div></div><div class="mfoot"><button type="button" class="btn" data-act="x">Batal</button><button class="btn pri">Simpan</button></div></form>`,
        );
      }
    } catch (err) {
      toast(err.message);
    }
  });
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.act === 'perm') {
      const r = t.dataset.r,
        g = t.dataset.g;
      ROLE_G[r] = t.checked ? [...ROLE_G[r], g] : ROLE_G[r].filter((x) => x !== g);
      render();
      return;
    }
    if (t.id === 'f' && !t.closest('.md')) {
      F = t.value;
      render();
    }
  });
  document.addEventListener('input', (e) => {
    if (e.target.id === 'q') {
      Q = e.target.value;
      const p = e.target.selectionStart;
      render();
      const q = $('#q');
      q.focus();
      q.setSelectionRange(p, p);
    }
  });
  document.addEventListener('submit', (e) => {
    const fm = e.target;
    e.preventDefault();
    if (fm.id === 'lgf') {
      ROLE = $('#lg-r').value;
      $('#login').style.display = 'none';
      $('#app').classList.add('on');
      fillRoles();
      go('dash');
      return;
    }
    const k = fm.dataset.f;
    const fe = fm.querySelector('#fe');
    try {
      if (k === 'cust') {
        const f = new FormData(fm);
        const id = CUST.length + 1;
        CUST.push({ id, n: f.get('n'), npwp: f.get('npwp') || '-', pic: f.get('pic') || '-' });
        PROJ.push({ id: PROJ.length + 1, c: id, n: f.get('proj') });
        closeM();
        render();
        toast('Pelanggan ditambahkan.');
        return;
      }
      if (k === 'loc') {
        const f = new FormData(fm);
        LOC.push({ id: LOC.length + 1, n: f.get('n'), t: f.get('t'), p: +f.get('p') });
        closeM();
        render();
        toast('Lokasi ditambahkan.');
        return;
      }
      submit(fm);
    } catch (err) {
      if (fe) fe.innerHTML = `<div class="msg bad">${esc(err.message)}</div>`;
      else toast(err.message);
    }
  });
  $('#ov').addEventListener('click', (e) => {
    if (e.target.id === 'ov') closeM();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeM();
  });
  function fillRoles() {
    const o = Object.keys(ROLE_G)
      .map((r) => `<option ${r === ROLE ? 'selected' : ''}>${esc(r)}</option>`)
      .join('');
    $('#rsw').innerHTML = o;
    $('#lg-r').innerHTML = o;
  }
  $('#rsw').onchange = (e) => {
    ROLE = e.target.value;
    toast(`Sekarang login sebagai ${ROLE}. Menu dan tombol menyesuaikan hak akses.`);
    render();
  };
  $('#out').onclick = () => {
    $('#app').classList.remove('on');
    $('#login').style.display = '';
  };
  $('#ham').onclick = () => $('#side').classList.toggle('open');
  fillRoles();
})();
