"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function BookingSuccessPage() {
  const [buisnessID, setBuisnessID] = useState<string | null>(null);
  const params = useParams();

  useEffect(() => {
    const fetchBuisnessID = async () => {
      const { buisnessID } = params;
      if (buisnessID && typeof buisnessID === "string") {
        setBuisnessID(buisnessID);
      }
    };
    fetchBuisnessID();
  }, []);

  return (
    <div className="flex flex-col justify-center items-center min-h-screen">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-16 h-auto">
        <path
          d="M20 6 9 17l-5-5"
          stroke="currentColor"
          strokeWidth={2}
          strokeDasharray={28}
          strokeDashoffset={0} // start fully drawn
          style={{
            animation: "draw-back 0.5s forwards ease-in-out",
          }}
        />
        <style>{`
                @keyframes draw-back {
                from { stroke-dashoffset: 28; }
                to { stroke-dashoffset: 0; }
                }
            `}</style>
      </svg>

      <h1 className="text-3xl font-bold mb-4">Booking Successful!</h1>
      <p className="text-lg">Thank you for using Flexora!</p>
      <p className="text-lg">A business representive from {buisnessID} will contact you shortly!</p>

      <footer className="mt-10 text-sm text-gray-400">
        {" "}
        &copy; {new Date().getFullYear()} Flexora. All rights reserved.{" "}
      </footer>
    </div>
  );
}
