import { NextResponse } from "next/server";
import { Client, Databases, ID, Query } from "node-appwrite";
import { verifyJWT } from "../booking/admin/resolveBooking/route";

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
    const collectionId = "inventory";
    const documents = await databases.listDocuments(dbId, collectionId);

    return NextResponse.json({
      success: true,
      message: documents,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Server Error." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { businessId, jwt, item, price, stock, category } = await req.json();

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
    const collectionId = "inventory";
    const response = databases.createDocument(dbId, collectionId, ID.unique(), {
      item: item,
      price: price,
      stock: stock,
      category: category,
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

export async function PATCH(req: Request) {
  try {
    const { businessId, jwt, item, price, stock, category, id } = await req.json();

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
    const collectionId = "inventory";

    const response = await databases.updateDocument(dbId, collectionId, id, {
      item: item,
      price: parseFloat(price),
      stock: parseInt(stock),
      category: category,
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

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const businessId = searchParams.get("businessId");
    const jwt = searchParams.get("jwt");
    const id = searchParams.get("id");

    if (id?.toString() == undefined) {
      return NextResponse.json({ success: false, message: "Deletion ID not provided." }, { status: 500 });
    }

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
    const collectionId = "inventory";

    const response = await databases.deleteDocument(dbId, collectionId, id);

    return NextResponse.json({
      success: true,
      message: response,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Server Error." }, { status: 500 });
  }
}
