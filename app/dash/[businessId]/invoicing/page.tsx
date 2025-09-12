"use client";

import { useEffect, useState } from "react";
import { Models } from "appwrite";
import { useParams } from "next/navigation";
import { account } from "@/lib/appwrite";
import { Separator } from "@radix-ui/react-select";
import axios from "axios";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { InvoicesTable } from "@/components/invoices/InvoicesTable";
import GenerateInvoiceButton from "@/components/invoices/GenerateInvoiceButton";
import PageTemplate from "@/components/PageTemplate";

export default function Invoicing() {
  const [loggedInUser, setLoggedInUser] = useState<Models.User | null>(null);
  const [buisnessID, setBusinessID] = useState("");
  const params = useParams();

  useEffect(() => {
    axios
      .get(`/api/misc/checkBusiness?businessId=${params.businessId}`)
      .then((response) => {
        if (response.data?.success) {
          setBusinessID(params.businessId as string);
        } else {
          return <div className="text-2xl">404 Business Not Found</div>;
        }
      })
      .catch((error) => {
        console.log(error);
      });

    if (buisnessID == undefined) {
      return;
    }

    const fetchUser = async () => {
      try {
        const user = await account.get();
        setLoggedInUser(user);
      } catch (error) {
        window.location.href = "/login";
      }
    };
    fetchUser();

    const stupidAsyncFunction = async () => {
      const { businessId } = await account.getPrefs();
      if (businessId !== params.businessId) {
        window.location.href = "/dash/";
      }
    };
    stupidAsyncFunction();
  }, [buisnessID]);

  const logout = async () => {
    await account.deleteSession("current");
  };

  if (!loggedInUser) {
    return (
      <div className="flex flex-col justify-center items-center min-h-screen">
        <p className="text-2xl">Fetching User Information...</p>
      </div>
    );
  }

  return (
    <PageTemplate
      title={`Invoicing for ${buisnessID}`}
      subtitle="Invoice List"
      windowtitle={`${buisnessID}'s Invoices`}>
      <Separator className="my-2 mb-7 bg-gray-500" />

      <InvoicesTable businessID={buisnessID} refreshInventory={() => setBusinessID("")} />

      <div className="w-full flex flex-row">
        <div className="w-1/2 px-3">
          <GenerateInvoiceButton businessID={buisnessID} />
        </div>
        <Button variant="outline" className="w-1/2" onClick={() => setBusinessID("")}>
          Refresh Invoices!
        </Button>
      </div>
    </PageTemplate>
  );
}
