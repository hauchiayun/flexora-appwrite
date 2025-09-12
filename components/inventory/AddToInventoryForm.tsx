import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { cn } from "@/lib/utils";
import { Space_Grotesk } from "next/font/google";
import { useEffect, useState } from "react";
import axios from "axios";
import { account } from "@/lib/appwrite";
import { DBInventoryItem } from "@/lib/types";

type BookingFormProps = {
  submitCallback: (values: z.infer<typeof addToInventoryFormSchema>) => void;
  businessId: string;
};

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space-grotesk",
});

export const addToInventoryFormSchema = z.object({
  itemName: z.string().min(2).max(100),
  stock: z.number(),
  price: z.string(),
  category: z.string().min(2).max(100),
});

export default function AddToInventoryForm({ submitCallback, businessId }: BookingFormProps) {
  const [currency, setCurrency] = useState<string>("");
  const [categories, setCategory] = useState<string[]>([]);

  useEffect(() => {
    if (businessId === undefined) return;

    async function stupidAsyncFunction() {
      await axios
        .get(`/api/inventory/get-currency?businessId=${businessId}&jwt=${(await account.createJWT()).jwt}`)
        .then((response) => {
          if (response.data?.success) {
            setCurrency(response.data.message);
          }
        })
        .catch((error) => {
          console.error("Error fetching currency:", error);
        });
      await axios
        .get(`/api/inventory/?businessId=${businessId}&jwt=${(await account.createJWT()).jwt}`)
        .then((response) => {
          if (response.data?.success) {
            const uniqueCategories = Array.from(
              new Set(
                (response.data.message.documents as Array<DBInventoryItem>).map((i) => i.category).filter(Boolean)
              )
            );
            console.log(uniqueCategories);
            setCategory(uniqueCategories);
          }
        })
        .catch((error) => {
          console.error("Error fetching inventory:", error);
        });
    }

    stupidAsyncFunction();
  }, [businessId]);

  const form = useForm<z.infer<typeof addToInventoryFormSchema>>({
    resolver: zodResolver(addToInventoryFormSchema),
    defaultValues: {
      itemName: "",
      stock: 0,
      price: "",
      category: "",
    },
  });

  function onSubmit(values: z.infer<typeof addToInventoryFormSchema>) {
    submitCallback(values);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="itemName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Item Name</FormLabel>
              <FormControl>
                <Input placeholder="Item Name Here!!" {...field} />
              </FormControl>
              <FormDescription>Self explanatory</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="price"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Price</FormLabel>
              <div className="flex flex-row">
                <p className="text-lg pr-5 pt-0.5 text-zinc-100">{currency}</p>
                <FormControl>
                  <Input type="number" placeholder="....." {...field} />
                </FormControl>
              </div>
              <FormDescription>Price for the item</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="category"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Category</FormLabel>

              <div className="flex gap-2">
                <div
                  className={cn(
                    `${field.value === "New Category" || !categories.includes(field.value) ? "w-1/2" : "w-full"}`
                  )}>
                  <Select
                    onValueChange={field.onChange}
                    value={categories.includes(field.value) ? field.value : "New Category"}>
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                      <SelectItem value="New Category">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {(field.value === "New Category" || !categories.includes(field.value)) && (
                  <div className="w-1/2">
                    <Input
                      placeholder="New name for category hmm.."
                      value={categories.includes(field.value) ? "" : field.value}
                      onChange={(e) => field.onChange(e.target.value)}
                    />
                  </div>
                )}
              </div>

              <FormDescription>What category should this be in?</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className={cn("w-full text-black bg-green-400", spaceGrotesk.className)}>
          Submit
        </Button>
      </form>
    </Form>
  );
}
