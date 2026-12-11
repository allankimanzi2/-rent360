import { connection } from "next/server";
import { getProperties } from "@/lib/services/properties";
import { getDashboardSummary } from "@/lib/services/dashboard";

export async function GET() {
  await connection();

  try {
    const [summary, properties] = await Promise.all([
      getDashboardSummary(),
      getProperties(),
    ]);

    return Response.json({
      success: true,
      data: {
        summary,
        properties,
      },
    }, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Dashboard API error:", error);

    return Response.json({
      success: false,
      message: "Unable to retrieve dashboard data",
    }, { status: 500 });
  }
}
