"use client";

import BookingTable from "@/components/booking/BookingTable";
import PageTemplate from "@/components/PageTemplate";
import { Separator } from "@/components/ui/separator";
import { account } from "@/lib/appwrite";
import axios from "axios";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function BookingsPage() {
  const [businessId, setBusinessId] = useState("");
  const params = useParams();

  useEffect(() => {
    axios
      .get(`/api/misc/checkBusiness?businessId=${params.businessId}`)
      .then((response) => {
        if (response.data?.success) {
          setBusinessId(params.businessId as string);
        } else {
          window.location.href = "/dash/onboarding";
        }
      })
      .catch((error) => {
        console.error("Error checking business:", error);
      });

    const stupidAsyncFunction = async () => {
      const { businessId } = await account.getPrefs();
      if (businessId !== params.businessId) {
        window.location.href = "/dash/";
      }
    };
    stupidAsyncFunction();
  }, []);

  return (
    <PageTemplate title={`Bookings for ${businessId}`} subtitle="Manage your bookings" windowtitle="Bookings Dashboard">
      <Separator className="my-4 w-full bg-amber-50" />
      <p className="text-lg mb-4">Bookings</p>

      <div className="mb-5">{businessId == "" ? "" : <BookingTable businessId={businessId} type="upcoming" />}</div>
      {businessId == "" ? "" : <BookingTable businessId={businessId} type="full" />}
    </PageTemplate>
  );
}
