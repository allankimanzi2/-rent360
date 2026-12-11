import { connection } from "next/server";
import { getProperties } from "@/lib/services/properties";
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
