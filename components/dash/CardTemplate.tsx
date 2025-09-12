import { cn } from "@/lib/utils";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../ui/card";

export default function CardTemplate({
  className,
  title,
  desc,
  children,
  callback,
}: {
  className?: string;
  title: string;
  desc: string;
  children?: React.ReactNode;
  callback: () => void;
}) {
  return (
    <Card
      className={cn(className, "bg-gray-950/20 hover:bg-gray-950/30 transition-colors")}
      onClick={() => {
        callback();
      }}>
      <CardHeader className="h-full">
        <CardTitle>{title}</CardTitle>
        <CardDescription>{desc}</CardDescription>
        <CardAction>{">"}</CardAction>
      </CardHeader>
      <CardContent>{children}</CardContent>
      <CardFooter>
        <p className="text-sm text-gray-300">Click to view more.</p>
      </CardFooter>
    </Card>
  );
}
