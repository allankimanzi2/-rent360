import { connection } from "next/server";
import { getProperties } from "@/lib/services/properties";

export async function GET() {
  await connection();

  try {
    const properties = await getProperties();

    return Response.json({
      success: true,
      count: properties.length,
      data: properties,
    }, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Properties API error:", error);

    return Response.json({
      success: false,
      message: "Unable to retrieve properties",
    }, { status: 500 });
  }
}
