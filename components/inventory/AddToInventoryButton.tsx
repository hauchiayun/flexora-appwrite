"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useEffect, useState } from "react";
import { account } from "@/lib/appwrite";
import axios from "axios";
import { z } from "zod";
import { Separator } from "../ui/separator";
import AddToInventoryForm, { addToInventoryFormSchema } from "./AddToInventoryForm";

interface AddToInventoryProps {
  businessID: string;
}

export default function AddToInventoryButton({ businessID }: AddToInventoryProps) {
  const [currency, setCurrency] = useState<string>("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (businessID == undefined) {
      return;
    }

    const stupidAsyncFunction = async () => {
      axios
        .get(`/api/inventory/get-currency?businessId=${businessID}&jwt=${(await account.createJWT()).jwt}`)
        .then((response) => {
          if (response.data?.success) {
            console.log(response.data);
            setCurrency(response.data.message);
          }
        })
        .catch((error) => {
          console.log(error);
        });
    };

    stupidAsyncFunction();
  }, [businessID]);

  const onSubmit = async (v: z.infer<typeof addToInventoryFormSchema>) => {
    axios
      .post(`/api/inventory`, {
        businessId: businessID,
        jwt: (await account.createJWT()).jwt,
        item: v.itemName,
        stock: v.stock,
        price: parseFloat(v.price),
        category: v.category,
      })
      .then((response) => {
        if (response.data?.success) {
          setOpen(false);
        }
      })
      .catch((error) => {
        console.error(error);
      });
  };

  return (
    <Dialog open={open} onOpenChange={(o) => setOpen(o)}>
      <DialogTrigger className="w-full inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive h-9 px-4 py-2 has-[>svg]:px-3 dark:bg-green-700 dark:text-white dark:font-semibold dark:border-input dark:hover:bg-green-700/50">
        Add To Inventory
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Adding a new item to RaithBusiness</DialogTitle>
          <DialogDescription className="flex flex-col" asChild>
            <div>
              <Separator className="my-2" />
              <span className="font-bold">Important:</span>
              <span>Use this form to add new items only.</span>
              <span>To update stock quantities, select an item from the table and modify its details there.</span>
              <Separator className="my-3" />
              <AddToInventoryForm businessId={businessID} submitCallback={(v) => onSubmit(v)} />
            </div>
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <footer className="text-xs text-gray-400">
            {" "}
            &copy; {new Date().getFullYear()} Flexora. All rights reserved.{" "}
          </footer>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
