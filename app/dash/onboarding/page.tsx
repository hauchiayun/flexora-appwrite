"use client";

import { OnboardingCheckbox } from "@/components/onboarding/Dropdown";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { account } from "@/lib/appwrite";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const formSchema = z.object({
  businessName: z.string().min(2).max(50),
  businessModules: z.any(),
});

export default function Onboarding() {
  useEffect(() => {
    const stupidAsyncFunction = async () => {
      const { businessId } = await account.getPrefs();
      if (businessId) {
        window.location.href = `/dash/${businessId}`;
      }
    };
    stupidAsyncFunction();
  }, []);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      businessName: "",
      businessModules: "",
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    console.log(values);
    const stupidAsyncFunction = async () => {
      axios
        .post("/api/init-db", {
          businessId: values.businessName,
          jwt: (await account.createJWT()).jwt,
          modules: JSON.stringify(values.businessModules),
        })
        .then(async (res) => {
          console.log(res.data);
          await account.updatePrefs({
            businessId: values.businessName,
          });
          window.location.href = `/dash/${values.businessName}`;
        })
        .catch((err) => {
          toast.error(err.response?.data?.message || "An error occurred");
        });
    };
    stupidAsyncFunction();
  }

  return (
    <div className="flex flex-col justify-center items-center min-h-screen">
      <div className="items-start z-50">
        <h1 className="text-white text-2xl">Welcome to Flexora!</h1>
        <p className="text-gray-400 mt-2">Let's get you started with setting up your account.</p>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="mt-5 bg-stone-950/50 py-5 px-5 rounded-lg flex flex-col items-start w-full">
            <FormField
              control={form.control}
              name="businessName"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormLabel>Business ID / Name</FormLabel>
                  <FormControl>
                    <Input placeholder="flexora" {...field} />
                  </FormControl>
                  <FormDescription>This is your BusinessID and Name.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <OnboardingCheckbox control={form.control} id="invoices" label="Invoices" />

            <Button type="submit" className="w-full mt-3">
              Submit
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
}
