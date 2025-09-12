"use client";
import { useEffect } from "react";
import { account } from "../lib/appwrite";
import { protectRoute } from "../lib/protect";

const LoadingPage = () => {
  useEffect(() => {
    protectRoute(account);
  }, []);

  return (
    <div className="flex flex-col justify-center items-center min-h-screen">
      <p className="text-lg">Logging You In...</p>
    </div>
  );
};

export default LoadingPage;
