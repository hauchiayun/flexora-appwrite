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
import InvoiceItemsInput from "./InvoiceItemsInput";
import { InputBase, InputBaseAdornment } from "../ui/input-base";

type InvoiceFormProps = {
  submitCallback: (values: z.infer<typeof addToInvoiceFormSchema>) => void;
  businessId: string;
};

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space-grotesk",
});

export const addToInvoiceFormSchema = z.object({
  items: z.string().min(2).max(100),
  extraCharges: z.string(),
});

export default function GenerateInvoiceForm({ submitCallback, businessId }: InvoiceFormProps) {
  const [currency, setCurrency] = useState<string>("");
  const [items, setItems] = useState<{ name: string; price: number; qty: number }[]>([]);
  const [extraCharges, setExtraCharges] = useState<number>(0);
  const [rounded, setRounded] = useState(0);

  const [basePrice, setBasePrice] = useState(0);
  const [finalPrice, setFinalPrice] = useState(0);

  useEffect(() => {
    let base = 0;
    let final = 0;

    items.forEach((val) => {
      base = base + val.price * val.qty;
    });

    final = base + extraCharges;

    setBasePrice(base);
    setFinalPrice(Math.round(final * 100) / 100); // round to 2 decimals
    setRounded(final - Math.round(final * 100) / 100);
  }, [items, extraCharges]);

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
    }

    stupidAsyncFunction();
  }, [businessId]);

  const form = useForm<z.infer<typeof addToInvoiceFormSchema>>({
    resolver: zodResolver(addToInvoiceFormSchema),
    defaultValues: {
      items: "",
      extraCharges: "",
    },
  });

  function onSubmit(values: z.infer<typeof addToInvoiceFormSchema>) {
    submitCallback(values);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <InvoiceItemsInput
          businessID={businessId}
          name="items"
          control={form.control}
          update={(items) => {
            setItems(items);
          }}
        />

        <FormField
          control={form.control}
          name="extraCharges" // placeholder -- IGNORE
          render={() => (
            <FormItem>
              <FormLabel className="font-mono">BASE PRICE.</FormLabel>
              <InputBase className="hover:cursor-not-allowed font-mono">
                <InputBaseAdornment>{currency}</InputBaseAdornment>
                {basePrice}
              </InputBase>
              <FormDescription>Final Price</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="extraCharges" // actual extracharges
          render={({ field }) => (
            <FormItem>
              <FormLabel>Extra Charges</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  placeholder="....."
                  {...field}
                  onChange={(v) => {
                    setExtraCharges(parseFloat(v.target.value));
                    field.onChange(v);
                  }}
                />
              </FormControl>
              <FormDescription>hidden costs</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="extraCharges" // placeholder -- IGNORE
          render={() => (
            <FormItem>
              <FormLabel className="font-mono">NET PRICE.</FormLabel>
              <InputBase className="hover:cursor-not-allowed font-mono">
                <InputBaseAdornment>{currency}</InputBaseAdornment>
                {finalPrice}
              </InputBase>
              <FormDescription>Final Price</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex flex-row">
          <Button variant="default" className={cn("w-1/2 mr-2", spaceGrotesk.className)}>
            Preview
          </Button>
          <Button type="submit" className={cn("w-1/2 text-black bg-green-400", spaceGrotesk.className)}>
            Submit
          </Button>
        </div>
      </form>
    </Form>
  );
}
