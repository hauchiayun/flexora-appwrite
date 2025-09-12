"use client";

import { useEffect, useState } from "react";
import { Models } from "appwrite";
import { useParams } from "next/navigation";
import { account } from "@/lib/appwrite";
import { Separator } from "@radix-ui/react-select";
import axios from "axios";
import { cn } from "@/lib/utils";
import { InventoryTable } from "@/components/inventory/InventoryTable";
import AddToInventoryButton from "@/components/inventory/AddToInventoryButton";
import { Button } from "@/components/ui/button";
import PageTemplate from "@/components/PageTemplate";

export default function Inventory() {
  const [loggedInUser, setLoggedInUser] = useState<Models.User | null>(null);
  const [buisnessID, setBusinessID] = useState("");
  const params = useParams();

  useEffect(() => {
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
      title={`Inventory for ${buisnessID}`}
      subtitle="Inventory List"
      windowtitle={`${buisnessID}'s Inventory`}>
      <Separator className="my-2 mb-7 bg-gray-500" />

      <InventoryTable
        businessID={buisnessID}
        refreshInventory={() => {
          setBusinessID("");
        }}
      />
      <div className="flex flex-row pt-8">
        <div className="pr-5 w-1/2">
          <AddToInventoryButton businessID={buisnessID} />
        </div>
        <div className="w-1/2">
          {" "}
          <Button
            className="w-full"
            variant="outline"
            onClick={() => {
              setBusinessID("");
            }}>
            Refresh Inventory
          </Button>
        </div>
      </div>
    </PageTemplate>
  );
}
