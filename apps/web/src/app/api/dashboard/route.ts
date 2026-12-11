import { connection } from "next/server";
import { getProperties } from "@/lib/services/properties";
import { getDashboardSummary } from "@/lib/services/dashboard";
import { getSessionUser } from "@/lib/auth/session";

export async function GET() {
  await connection();
  const user = await getSessionUser();

  if (!user || user.role !== "owner") {
    return Response.json(
      {
        success: false,
        message: "Unauthorized",
      },
      {
        status: 401,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }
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
