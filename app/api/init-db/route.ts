import { NextResponse } from "next/server";
import { Account, Client, Databases, ID } from "node-appwrite";
import { verifyJWT } from "../booking/admin/resolveBooking/route";

export async function POST(req: Request) {
  try {
    const { businessId, jwt, modules } = await req.json();

    const e = await verifyJWT(jwt);
    if (!e) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!businessId) {
      return NextResponse.json({ error: "Missing businessId" }, { status: 400 });
    }

    // Server-side Appwrite client
    const client = new Client()
      .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_PUBLIC_ENDPOINT!)
      .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!)
      .setKey(process.env.APPWRITE_API_KEY!); // Only available on server

    const databases = new Databases(client);

    const dbId = `db_${businessId}`;

    // 1. Create the business database
    await databases.create(dbId, `BusinessDB-${businessId}`);

    // =========================
    // Inventory Tracker
    // =========================
    await databases.createCollection(dbId, "inventory", "Inventory Tracker");
    await databases.createStringAttribute(dbId, "inventory", "item", 255, true);
    await databases.createFloatAttribute(dbId, "inventory", "price", true);
    await databases.createIntegerAttribute(dbId, "inventory", "stock", true);
    await databases.createStringAttribute(dbId, "inventory", "category", 255, false);

    // =========================
    // Invoicing
    // =========================
    await databases.createCollection(dbId, "invoices", "Invoicing");
    await databases.createStringAttribute(dbId, "invoices", "issuer", 255, true);
    await databases.createDatetimeAttribute(dbId, "invoices", "issueDateTime", true);
    await databases.createStringAttribute(dbId, "invoices", "items", 5000, true); // store as JSON string
    await databases.createFloatAttribute(dbId, "invoices", "price", true);
    await databases.createStringAttribute(dbId, "invoices", "extraCharges", 5000, false);
    await databases.createFloatAttribute(dbId, "invoices", "finalPrice", true);

    // =========================
    // Bookings
    // =========================
    await databases.createCollection(dbId, "bookings", "Bookings");
    await databases.createStringAttribute(dbId, "bookings", "fullName", 255, true);
    await databases.createStringAttribute(dbId, "bookings", "email", 255, true);
    await databases.createStringAttribute(dbId, "bookings", "phone", 50, true);
    await databases.createStringAttribute(dbId, "bookings", "service", 255, true);
    await databases.createDatetimeAttribute(dbId, "bookings", "dateTime", true);
    await databases.createStringAttribute(dbId, "bookings", "notes", 2000, false);
    await databases.createBooleanAttribute(dbId, "bookings", "resolved", false);

    // =========================
    // Config
    // =========================
    await databases.createCollection(dbId, "config", "Config");
    await databases.createStringAttribute(dbId, "config", "modules", 5000, false);
    await databases.createStringAttribute(dbId, "config", "bookingDuration", 5000, false);
    await databases.createStringAttribute(dbId, "config", "businessId", 100, false);
    await databases.createStringAttribute(dbId, "config", "services", 500, false, undefined, true);
    await databases.createStringAttribute(dbId, "config", "currency", 100, false);
    await databases.createStringAttribute(dbId, "config", "inventory", 5000, false);

    // Wait for attributes to be ready
    await new Promise((resolve) => setTimeout(resolve, 1000)); // wait 1s

    await databases.createDocument(dbId, "config", ID.unique(), {
      modules: modules,
      bookingDuration: "2",
      businessId: businessId,
      services: ["No services"],
      currency: "USD",
      inventory: `{"softWarn": 50, "warn": 10}`,
    });

    return NextResponse.json({
      success: true,
      dbId,
      message: `Database and collections created for business ${businessId}`,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to create business DB" }, { status: 500 });
  }
}
