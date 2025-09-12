import { NextResponse } from "next/server";
import { Account, Client, Databases, ID, Query, TablesDB, Users } from "node-appwrite";
import { verifyJWT } from "../../booking/admin/resolveBooking/route";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const businessId = searchParams.get("businessId");
    const jwt = searchParams.get("jwt");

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

    const database = new Databases(client);

    const dbId = `db_${businessId}`;
    const collectionId = "config";

    const selectedDocument = await database.listDocuments(dbId, collectionId);
    const config = selectedDocument.documents[0];

    const response = config.currency;

    return NextResponse.json({
      success: true,
      message: response,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Server Error." }, { status: 500 });
  }
}
