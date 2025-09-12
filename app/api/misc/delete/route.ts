import { NextResponse } from "next/server";
import { Client, Databases } from "node-appwrite";
import { verifyJWT } from "../../booking/admin/resolveBooking/route";

export async function DELETE(req: Request) {
  try {
    const body = await req.json();
    const { businessId, jwt, data } = body;

    if (jwt == null) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    if ((await verifyJWT(jwt)) == false) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    // Server-side Appwrite client
    const client = new Client()
      .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_PUBLIC_ENDPOINT!)
      .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!)
      .setKey(process.env.APPWRITE_API_KEY!); // Only available on server

    const databases = new Databases(client);

    const dbId = `db_${businessId}`;
    const result = await databases.delete({ databaseId: dbId });

    return NextResponse.json({
      success: true,
      message: result,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Server Error." }, { status: 500 });
  }
}
