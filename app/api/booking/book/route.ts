import { NextResponse } from "next/server";
import { Client, Databases, ID, TablesDB } from "node-appwrite";

export async function POST(req: Request) {
  try {
    // Parse the request body
    const { businessId, fullName, email, phoneNumber, service, dateTime, notes } = await req.json();

    // Server-side Appwrite client
    const client = new Client()
      .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_PUBLIC_ENDPOINT!)
      .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!)
      .setKey(process.env.APPWRITE_API_KEY!); // Only available on server

    const tableDB = new Databases(client);

    const dbId = `db_${businessId}`;
    const collectionId = "bookings";

    const response = await tableDB.createDocument(dbId, collectionId, ID.unique(), {
      resolved: false,
      fullName: fullName,
      email: email,
      phone: phoneNumber,
      service: service,
      dateTime: dateTime,
      notes: notes,
    });

    return NextResponse.json({
      success: true,
      message: response,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Server Error." }, { status: 500 });
  }
}
