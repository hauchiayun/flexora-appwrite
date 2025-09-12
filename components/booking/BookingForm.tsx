import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { set, z } from "zod";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import "@/app/date-picker.css";

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { cn } from "@/lib/utils";
import { Space_Grotesk } from "next/font/google";
import { useEffect, useState } from "react";
import { DBBookings } from "@/lib/types";
import axios from "axios";

type BookingFormProps = {
  submitCallback: (values: z.infer<typeof formSchema>) => void;
  businessId: string;
};

// Tailwind overrides for react-datepicker
const customInputClass = cn(
  "file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input flex h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
  "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
  "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  "input"
);

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space-grotesk",
});

const formSchema = z.object({
  fullName: z.string().min(2).max(100),
  email: z.string().email(),
  phoneNumber: z.string(),

  service: z.string().min(2).max(100),
  dateTime: z.string(), // hackathon be fas

  notes: z.string().max(500).optional(),
});

const getDisabledTimes = (date: Date, bookings: DBBookings[], duration: number) => {
  const disabledTimes: Date[] = [];

  bookings.forEach((booking) => {
    const start = new Date(booking.dateTime);
    const end = new Date(start.getTime() + duration * 60 * 60 * 1000);

    if (
      start.toDateString() === date.toDateString() // same day
    ) {
      // generate 15-min interval slots to disable
      let current = new Date(start);
      while (current < end) {
        disabledTimes.push(new Date(current));
        current = new Date(current.getTime() + 15 * 60 * 1000); // 15 min steps
      }
    }
  });

  return disabledTimes;
};

export default function BookingForm({ submitCallback, businessId }: BookingFormProps) {
  const [bookings, setBookings] = useState<Array<DBBookings>>(new Array<DBBookings>());
  const [bookDuration, setBookDuration] = useState<number>(1); // in hours
  const [services, setServices] = useState<Array<string>>(["This Business Has no Services"]);

  useEffect(() => {
    if (businessId === "") return;

    axios
      .get(`/api/booking/bookedSlots?businessId=${businessId}`)
      .then((response) => {
        if (response.data?.success && Array.isArray(response.data.message?.documents)) {
          setBookings(response.data.message.documents as Array<DBBookings>);
        }
      })
      .catch((error) => {
        console.error("Error fetching booked slots:", error);
      });

    axios
      .get(`/api/booking/bookDuration?businessId=${businessId}`)
      .then((response) => {
        if (response.data?.success) {
          setBookDuration(response.data.message as number);
        }
      })
      .catch((error) => {
        console.error("Error fetching booking duration:", error);
      });

    axios
      .get(`/api/booking/services?businessId=${businessId}`)
      .then((response) => {
        if (response.data?.success) {
          setServices(response.data.message as Array<string>);
        }
      })
      .catch((error) => {
        console.error("Error fetching booking services:", error);
      });
  }, [businessId]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phoneNumber: "",

      service: "",
      dateTime: "",

      notes: "",
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    submitCallback(values);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="fullName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Full Name</FormLabel>
              <FormControl>
                <Input placeholder="(e.g Daniel)" {...field} />
              </FormControl>
              <FormDescription>This is your name for the booking.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input placeholder="flexora@gmail.com" type="email" {...field} />
              </FormControl>
              <FormDescription>This is your email that we will send the booking confirmation to.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="phoneNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Phone Number</FormLabel>
              <FormControl>
                <Input placeholder="Your phone number with country code" {...field} />
              </FormControl>
              <FormDescription>This is the phone number we can reach you at.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="service"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Service</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select a service" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {services.map((service, _) => (
                    <SelectItem key={service} value={service}>
                      {service}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormDescription>Type of service you are booking.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Special Notes</FormLabel>
              <FormControl>
                <Input placeholder="Notes" {...field} />
              </FormControl>
              <FormDescription>Any specials notes for the buisness?</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="dateTime"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Date/Time</FormLabel>
              <FormControl>
                <DatePicker
                  selected={field.value ? new Date(field.value) : null}
                  onChange={(date: Date | null) => {
                    if (date) {
                      field.onChange(date.toISOString());
                    } else {
                      field.onChange("");
                    }
                  }}
                  showTimeSelect
                  dateFormat="yyyy-MM-dd HH:mm"
                  placeholderText="Select date and time"
                  minDate={new Date()} // disable previous days
                  filterTime={(time) => {
                    const selectedDate = field.value ? new Date(field.value) : new Date();
                    const disabled = getDisabledTimes(time, bookings, bookDuration);
                    console.log("Disabled times:", disabled);
                    return !disabled.some((d) => d.getTime() === time.getTime());
                  }}
                  className={customInputClass}
                  calendarClassName="border border-input rounded-md shadow-md p-2 text-foreground"
                />
              </FormControl>
              <FormDescription>Date/Time for the booking.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className={cn("w-full bg-gray-50 text-black", spaceGrotesk.className)}>
          Submit
        </Button>
      </form>
    </Form>
  );
}
