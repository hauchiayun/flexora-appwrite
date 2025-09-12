"use client";

import { Control } from "react-hook-form";
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "../ui/form";
import { Checkbox } from "@radix-ui/react-checkbox";
import { Label } from "@radix-ui/react-label";

export function OnboardingCheckbox({ control, id, label }: { control: Control<any>; id: string; label: string }) {
  const items = [
    { id: "invoices", label: "Invoices" },
    { id: "inventory", label: "InventoryTracker" },
    { id: "bookings", label: "Bookings" },
  ];

  return (
    <FormField
      control={control}
      name="businessModules"
      render={({ field }) => (
        <FormItem className="w-full mt-4">
          <div className="mb-4 w-full">
            <FormLabel className="text-base">Business Modules</FormLabel>
            <FormDescription className="mb-3">Select the modules you want to enable.</FormDescription>

            <div className="flex flex-col gap-6">
              <Label className="hover:bg-accent/50 flex items-start gap-3 rounded-lg border p-3 has-[[aria-checked=true]]:border-blue-600 has-[[aria-checked=true]]:bg-blue-50 dark:has-[[aria-checked=true]]:border-blue-900 dark:has-[[aria-checked=true]]:bg-blue-950">
                <Checkbox
                  id="toggle-2"
                  defaultChecked
                  checked={field.value?.includes("invoices")}
                  onCheckedChange={(checked) => {
                    return checked
                      ? field.onChange([...field.value, "invoices"])
                      : field.onChange(field.value?.filter((value: any) => value !== "invoices"));
                  }}
                  className="data-[state=checked]:border-blue-600 data-[state=checked]:bg-blue-600 data-[state=checked]:text-white dark:data-[state=checked]:border-blue-700 dark:data-[state=checked]:bg-blue-700"
                />
                <div className="grid gap-1.5 font-normal">
                  <p className="text-sm leading-none font-medium">Invoices</p>
                </div>
              </Label>
            </div>

            <div className="flex flex-col gap-6">
              <Label className="hover:bg-accent/50 flex items-start gap-3 rounded-lg border p-3 has-[[aria-checked=true]]:border-blue-600 has-[[aria-checked=true]]:bg-blue-50 dark:has-[[aria-checked=true]]:border-blue-900 dark:has-[[aria-checked=true]]:bg-blue-950">
                <Checkbox
                  id="toggle-2"
                  defaultChecked
                  checked={field.value?.includes("inventory")}
                  onCheckedChange={(checked) => {
                    return checked
                      ? field.onChange([...field.value, "inventory"])
                      : field.onChange(field.value?.filter((value: any) => value !== "inventory"));
                  }}
                  className="data-[state=checked]:border-blue-600 data-[state=checked]:bg-blue-600 data-[state=checked]:text-white dark:data-[state=checked]:border-blue-700 dark:data-[state=checked]:bg-blue-700"
                />
                <div className="grid gap-1.5 font-normal">
                  <p className="text-sm leading-none font-medium">Inventory</p>
                </div>
              </Label>
            </div>

            <div className="flex flex-col gap-6 w-full">
              <Label className="w-full hover:bg-accent/50 flex items-start gap-3 rounded-lg border p-3 has-[[aria-checked=true]]:border-blue-600 has-[[aria-checked=true]]:bg-blue-50 dark:has-[[aria-checked=true]]:border-blue-900 dark:has-[[aria-checked=true]]:bg-blue-950">
                <Checkbox
                  id="toggle-2"
                  defaultChecked
                  checked={field.value?.includes("bookings")}
                  onCheckedChange={(checked) => {
                    return checked
                      ? field.onChange([...field.value, "bookings"])
                      : field.onChange(field.value?.filter((value: any) => value !== "bookings"));
                  }}
                  className="data-[state=checked]:border-blue-600 data-[state=checked]:bg-blue-600 data-[state=checked]:text-white dark:data-[state=checked]:border-blue-700 dark:data-[state=checked]:bg-blue-700"
                />
                <div className="grid gap-1.5 font-normal">
                  <p className="text-sm leading-none font-medium">Bookings</p>
                </div>
              </Label>
            </div>
          </div>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
