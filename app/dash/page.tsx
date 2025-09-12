"use client";

import { useEffect } from "react";

export default function DashRedirect() {
  useEffect(() => {
    window.location.href = "/dash/onboarding";
  }, []);

  return (
    <p className="flex flex-col justify-center items-center min-h-screen text-lg">
      Oops wrong page, we will redirect you shortly...
    </p>
  );
}
