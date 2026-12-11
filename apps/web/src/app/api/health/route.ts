import { getPool } from "@/lib/db";
import { connection } from "next/server";

export async function GET() {
  await connection();

  try {
    await getPool().query("SELECT 1");

    return Response.json(
      {
        application: "Rent360",
        status: "healthy",
        database: "connected",
        timestamp: new Date().toISOString(),
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("Health check failed:", error);

    return Response.json(
      {
        application: "Rent360",
        status: "unhealthy",
        database: "disconnected",
      },
      {
        status: 503,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }
}
