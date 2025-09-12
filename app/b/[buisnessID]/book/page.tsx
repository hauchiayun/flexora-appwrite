"use client";

import BookingForm from "@/components/booking/BookingForm";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { z } from "zod";
import { Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import axios from "axios";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"], // regular → bold
  variable: "--font-plus-jakarta",
});

const formSchema = z.object({
  fullName: z.string().min(2).max(100),
  email: z.string().email(),
  phoneNumber: z.string(),

  service: z.string().min(2).max(100),
  dateTime: z.string(), // hackathon be fas

  notes: z.string().max(500).optional(),
});

export default function BookingPage() {
  const [buisnessID, setBuisnessID] = useState<string | undefined>(undefined);
  const params = useParams();

  useEffect(() => {
    if (params.businessId === null) return;

    axios
      .get(`/api/misc/checkBusiness?businessId=${params.buisnessID}`)
      .then((response) => {
        if (response.data?.success) {
          setBuisnessID(params.buisnessID as string);
        } else {
          return <div className="text-2xl">404 Business Not Found</div>;
        }
      })
      .catch((error) => {
        console.log(error);
      });
  }, [params]);

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    axios
      .post("/api/booking/book", {
        ...values,
        businessId: buisnessID,
      })
      .then((response) => {
        // handle success (e.g., show confirmation)
        window.location.href = "/b/" + buisnessID + "/book/success";
      })
      .catch((error) => {
        // handle error (e.g., show error message)
        console.log(error);
      });
  };

  return (
    <div className="flex flex-row justify-center items-center min-h-screen">
      <div className="flex flex-col min-h-screen w-1/2 mr-auto p-20 justify-center rounded-2xl z-10">
        <div className="flex flex-col justify-between flex-1 h-full">
          <p className={cn("text-2xl", spaceGrotesk.className)}>Booking at {buisnessID}</p>
          <p className={cn("text-sm text-gray-300", plusJakarta.className)}>
            A short description about the buisness and how the booking process works.
          </p>
          <div className="my-5" />
          <footer className="mt-auto text-sm text-gray-400">
            &copy; {new Date().getFullYear()} Flexora. All rights reserved.
          </footer>
        </div>
      </div>

      <div className="flex flex-col min-h-screen w-1/2 ml-auto bg-gradient-to-br from-[#1a1a1d] via-[#232526] to-[#1a1a1d] p-8 justify-center rounded-lg z-10 shadow-2xl transition-all duration-700 ease-in-out">
        <h1 className="text-2xl text-gray-100 font-semibold">Welcome to {buisnessID}</h1>
        <Separator className="my-2 mb-7 bg-gray-500" />

        <BookingForm
          businessId={buisnessID ? buisnessID : ""}
          submitCallback={(v) => {
            onSubmit(v);
          }}
        />
      </div>
    </div>
  );
}
