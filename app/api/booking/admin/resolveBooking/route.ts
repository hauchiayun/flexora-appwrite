import { NextResponse } from "next/server";
import { Account, Client, Databases, ID, Query, TablesDB, Users } from "node-appwrite";
import { success } from "zod";

export async function verifyJWT(jwt: string) {
  const client = new Client()
    .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_PUBLIC_ENDPOINT!)
    .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!)
    .setJWT(jwt);

  const account = new Account(client);
  try {
    const user = await account.get(); // fetch user data
    return true;
  } catch (error) {
    console.log(jwt);
    return false;
  }
}

export async function POST(req: Request) {
  try {
    // Parse the request body
    const { businessId, bookingDateTime, resolved, jwt } = await req.json();

    // Server-side Appwrite client
    const client = new Client()
      .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_PUBLIC_ENDPOINT!)
      .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!)
      .setKey(process.env.APPWRITE_API_KEY!); // Only available on server

    const database = new Databases(client);

    if ((await verifyJWT(jwt.jwt)) == false) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const dbId = `db_${businessId}`;
    const collectionId = "bookings";

    const selectedDocument = await database.listDocuments(dbId, collectionId, [
      Query.equal("dateTime", bookingDateTime),
    ]);
    const selectedDocumentID = selectedDocument.documents[0].$id;

    const response = await database.updateDocument(dbId, collectionId, selectedDocumentID, {
      resolved: resolved,
    });

    return NextResponse.json({
      success: true,
      message: resolved,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Server Error." }, { status: 500 });
  }
}
