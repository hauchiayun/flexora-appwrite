import { NextResponse } from "next/server";
import { Client, Databases } from "node-appwrite";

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
    const collectionId = "config";
    const documents = await databases.listDocuments(dbId, collectionId);

    const result = documents.documents[0].bookingDuration;

    return NextResponse.json({
      success: true,
      message: result,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Server Error." }, { status: 500 });
  }
}
