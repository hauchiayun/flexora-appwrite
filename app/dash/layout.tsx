"use client";

import { account } from "@/lib/appwrite";
import { useParams } from "next/navigation";
import { useEffect } from "react";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const params = useParams();

  useEffect(() => {
    const stupidAsyncFunction = async () => {
      const { businessId } = await account.getPrefs();
      if (businessId !== params.businessId) {
        window.location.href = "/dash/onboarding/";
      }
    };
    stupidAsyncFunction();
  }, []);

  return <div>{children}</div>;
}
