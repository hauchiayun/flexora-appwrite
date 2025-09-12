"use client";
import { useEffect, useState } from "react";
import { account, ID } from "../../lib/appwrite";
import { Models } from "appwrite";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";

const formSchema = z.object({
  email: z.email(),
  password: z.string().min(8, "Password must be at least 6 characters long"),
});

const LoginPage = () => {
  const [loggedInUser, setLoggedInUser] = useState<Models.User | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const user = await account.get();
        setLoggedInUser(user);
      } catch (error) {
        setLoggedInUser(null);
      }
    };
    fetchUser();
  }, []);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    const session = await account.createEmailPasswordSession(values.email, values.password);
    setLoggedInUser(await account.get());
    window.location.href = "/";
    console.log(values);
  }

  /*
  
  const register = async () => {
    await account.create(ID.unique(), email, password, name);
    const session = await account.createEmailPasswordSession(email, password);
    setLoggedInUser(await account.get());
    window.location.href = "/";
  };
  */

  const logout = async () => {
    await account.deleteSession("current");
    setLoggedInUser(null);
  };

  if (loggedInUser) {
    window.location.href = "/";
  }

  return (
    <div className="flex flex-col justify-center items-center min-h-screen px-4">
      <p className="text-2xl text-white pb-10 text-center">Welcome to Flexora!</p>
      <div className="bg-stone-950 p-6 sm:p-10 w-full max-w-md rounded-lg z-10 flex flex-col">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input placeholder="flexora@gmail.com" {...field} />
                  </FormControl>
                  <FormDescription>Email that you used to register with us.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input placeholder="topsecretpassword-donotleak" type="password" {...field} />
                  </FormControl>
                  <FormDescription>Your password</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full">
              Login!
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
};

export default LoginPage;
