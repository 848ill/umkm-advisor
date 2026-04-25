import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { omzet_bulanan, biaya_bulanan } = await req.json();

    const omzet_tahunan = omzet_bulanan * 12;
    const biaya_tahunan = biaya_bulanan * 12;
    const laba_tahunan = omzet_tahunan - biaya_tahunan;
    const margin = omzet_tahunan > 0 ? (laba_tahunan / omzet_tahunan) * 100 : 0;

    // PPh Final UMKM 0.5%
    let pajak_tahunan = 0;
    let pajak_bulanan = 0;
    let keterangan = "";

    if (omzet_tahunan <= 500_000_000) {
      pajak_tahunan = 0;
      keterangan = "BEBAS PAJAK — Omzet di bawah Rp 500 juta/tahun tidak dikenakan PPh (PP 55/2022)";
    } else if (omzet_tahunan <= 4_800_000_000) {
      // Hanya omzet di atas 500jt yang kena pajak
      const omzet_kena_pajak = omzet_tahunan - 500_000_000;
      pajak_tahunan = omzet_kena_pajak * 0.005;
      keterangan = `PPh Final 0.5% dari omzet di atas Rp 500 juta (PP 55/2022). Omzet kena pajak: Rp ${omzet_kena_pajak.toLocaleString("id-ID")}`;
    } else {
      pajak_tahunan = omzet_tahunan * 0.005;
      keterangan = "Omzet melebihi Rp 4,8 Miliar — pertimbangkan konsultasi dengan konsultan pajak untuk skema perpajakan yang optimal";
    }

    pajak_bulanan = pajak_tahunan / 12;
    const laba_setelah_pajak = laba_tahunan - pajak_tahunan;

    return NextResponse.json({
      omzet_bulanan,
      omzet_tahunan,
      biaya_bulanan,
      biaya_tahunan,
      laba_bulanan: laba_tahunan / 12,
      laba_tahunan,
      margin: Math.round(margin * 10) / 10,
      pajak_bulanan: Math.round(pajak_bulanan),
      pajak_tahunan: Math.round(pajak_tahunan),
      laba_setelah_pajak: Math.round(laba_setelah_pajak),
      laba_setelah_pajak_bulanan: Math.round(laba_setelah_pajak / 12),
      keterangan,
    });
  } catch (error) {
    console.error("Tax calc error:", error);
    return NextResponse.json(
      { error: "Gagal menghitung" },
      { status: 500 }
    );
  }
}
