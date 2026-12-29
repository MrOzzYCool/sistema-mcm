import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

/**
 * GET /api/admin/cron/keepalive
 *
 * Mantiene el proyecto de Supabase (plan Free) activo haciendo una consulta
 * mínima cada pocos días. Supabase pausa proyectos gratuitos tras 1 semana
 * de inactividad, lo que detiene los cron jobs (incluyendo la generación
 * automática de boletas a fin de mes).
 *
 * Llamado por Vercel Cron cada 3 días (ver vercel.json).
 * Acepta autenticación por:
 *  - Header Authorization: Bearer <CRON_SECRET>  (Vercel Cron automático)
 *  - Header x-api-key: <CRON_API_KEY>            (llamadas manuales)
 */
export async function GET(req: NextRequest) {
  const apiKey    = req.headers.get("x-api-key") ?? req.nextUrl.searchParams.get("api_key");
  const authHeader = req.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;
  const cronApiKey = process.env.CRON_API_KEY;

  const autorizadoPorSecret = cronSecret && authHeader === `Bearer ${cronSecret}`;
  const autorizadoPorApiKey  = cronApiKey  && apiKey    === cronApiKey;

  if (!autorizadoPorSecret && !autorizadoPorApiKey) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    // Consulta mínima — solo toca la BD para mantenerla activa
    const { error } = await supabaseAdmin
      .from("profiles")
      .select("id")
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error("[KEEPALIVE] Error consultando Supabase:", error.message);
      return NextResponse.json(
        { success: false, error: error.message, ts: new Date().toISOString() },
        { status: 500 }
      );
    }

    console.log("[KEEPALIVE] Supabase activo —", new Date().toISOString());
    return NextResponse.json({
      success: true,
      message: "Supabase keepalive OK",
      ts: new Date().toISOString(),
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[KEEPALIVE] Error inesperado:", msg);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}
