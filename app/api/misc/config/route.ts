import { NextResponse } from "next/server";
import { verifyJWT } from "../../booking/admin/resolveBooking/route";
import { Client, Databases } from "node-appwrite";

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

    const databases = new Databases(client);

    const dbId = `db_${businessId}`;
    const collectionId = "config";
    const documents = await databases.listDocuments(dbId, collectionId);

    return NextResponse.json({
      success: true,
      message: documents.documents[0],
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Server Error." }, { status: 500 });
  }
}

export async function PUT(req: Request) {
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
    const collectionId = "config";
    const documents = await databases.listDocuments(dbId, collectionId);
    const update = await databases.updateDocument(dbId, collectionId, documents.documents[0].$id, data);

    return NextResponse.json({
      success: true,
      message: update,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Server Error." }, { status: 500 });
  }
}
