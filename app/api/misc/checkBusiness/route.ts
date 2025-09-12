import { NextResponse } from "next/server";
import { Client, Databases } from "node-appwrite";
import { verifyJWT } from "../../booking/admin/resolveBooking/route";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const businessId = searchParams.get("businessId");

    // Server-side Appwrite client
    const client = new Client()
      .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_PUBLIC_ENDPOINT!)
      .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!)
      .setKey(process.env.APPWRITE_API_KEY!); // Only available on server

    const databases = new Databases(client);

    const dbId = `db_${businessId}`;
    const collectionId = "bookings";
    const documents = await databases.listDocuments(dbId, collectionId);

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    return NextResponse.json({ success: false }, { status: 200 });
  }
}

export async function OPTIONS(req: Request) {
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

    const databases = new Databases(client);

    const dbId = `db_${businessId}`;
    const collectionId = "config";
    const documents = await databases.listDocuments(dbId, collectionId);

    return NextResponse.json({
      success: true,
      message: documents.documents[0].modules,
    });
  } catch (error) {
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
