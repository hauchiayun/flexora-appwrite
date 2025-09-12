import { cn } from "@/lib/utils";

export default function PageTemplate({
  children,
  title,
  subtitle,
  windowtitle,
}: {
  children: React.ReactNode;
  title: string;
  subtitle: string;
  windowtitle: string;
}) {
  return (
    <div className="flex flex-col min-h-screen bg-[#121212] p-20">
      <div className="z-10">
        <div className="flex flex-col justify-between flex-1 h-full">
          <p className={cn("text-2xl")}>{title}</p>
          <p className={cn("text-lg text-gray-300")}>{subtitle}</p>
        </div>
      </div>

      <main className="flex-1 flex my-20">
        <div className="w-full bg-gradient-to-br from-[#1a1a1d] via-[#232526] to-[#1a1a1d] p-8 rounded-lg shadow-2xl overflow-auto animate-fade-in z-10">
          <h1 className="text-2xl text-gray-100 font-semibold">{windowtitle}</h1>
          {children}
        </div>
      </main>

      <footer className="mt-auto flex flex-row text-sm text-gray-400 z-10">
        <p> &copy; 2025 Flexora. All rights reserved.</p>
        <div
          className="ml-auto underline font-semibold cursor-pointer hover:text-gray-100"
          onClick={() => (window.location.href = "/dash/")}>
          {" > Back to dashboard < "}
        </div>
      </footer>
    </div>
  );
}
