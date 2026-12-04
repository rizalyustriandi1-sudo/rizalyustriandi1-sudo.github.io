# ErpMpm — Demo Prototype

Prototipe tampilan sistem ERP terintegrasi operasional dan keuangan untuk perusahaan angkutan.

## Modul

- **Data master** — user & hak akses, pelanggan & project, vendor & armada vendor, supir & armada, lokasi muat/transit/bongkar, template rute
- **Operasional** — fleet management (pajak, KIR, berkas supir, kecocokan SIM), order pengiriman (DO), SPK, perjalanan & tracking, bukti tiba (POD)
- **Keuangan** — sales invoice, penerimaan piutang, voucher uang jalan, reimburse supir, utang tagihan vendor, pembayaran tagihan, reimburse ke pelanggan
- **Akuntansi** — general ledger, trial balance, laba rugi, closing periode

## Catatan

- Semua data adalah data contoh fiktif dan hanya disimpan di memori browser (kembali ke awal saat halaman dimuat ulang).
- Role pengguna dapat diganti dari bilah atas untuk melihat perbedaan hak akses.

## Pengembang

Muhammad Rizal Yustriandi

## Struktur

```
erpmpm/
├── index.html
├── css/style.css
└── js/app.js
```
