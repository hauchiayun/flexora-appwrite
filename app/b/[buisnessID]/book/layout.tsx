import { cn } from "@/lib/utils";
import { Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import React from "react";

interface LayoutProps {
  children: React.ReactNode;
}

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"], // regular → bold
  variable: "--font-plus-jakarta",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space-grotesk",
});

const BookLayout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className={cn("min-h-screen", plusJakarta.variable, spaceGrotesk.variable)}>
      <main>{children}</main>
    </div>
  );
};

export default BookLayout;
