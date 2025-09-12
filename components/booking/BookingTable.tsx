"use client";

import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DBBookings } from "@/lib/types";
import axios from "axios";
import { Check, X } from "lucide-react";
import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "../ui/button";
import { account } from "@/lib/appwrite";

interface BookingTableProps {
  businessId: string;
  type: "full" | "upcoming";
}

export default function BookingTable({ businessId, type }: BookingTableProps) {
  const [bookings, setBookings] = useState<Array<DBBookings>>(new Array<DBBookings>());
  const [open, setOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<DBBookings | undefined>(undefined);

  useEffect(() => {
    axios
      .get(`/api/booking/bookedSlots?businessId=${businessId}`)
      .then((response) => {
        if (response.data?.success && Array.isArray(response.data.message?.documents)) {
          setBookings(response.data.message.documents as Array<DBBookings>);
        }
      })
      .catch((error) => {
        console.error("Error fetching booked data:", error);
      });
  }, [businessId, selectedBooking]);

  const getBookingByDateTime = (dateTime: string) => {
    return bookings.find((booking) => booking.dateTime === dateTime);
  };

  const dialogActions = async (finalResolveState: boolean) => {
    axios
      .post(`/api/booking/admin/resolveBooking`, {
        businessId: businessId,
        bookingDateTime: selectedBooking?.dateTime,
        resolved: finalResolveState,
        jwt: await account.createJWT(),
      })
      .then((response) => {
        if (response.data?.success) {
          setSelectedBooking({ ...selectedBooking!, resolved: response.data.message });
        }
      })
      .catch((error) => {
        console.error("Error fetching booked data:", error);
      });
  };

  const openMenu = (key: string) => {
    setSelectedBooking(getBookingByDateTime(key));
    if (selectedBooking) {
      setOpen(true);
    }
  };

  return (
    <div className="w-full flex flex-col justify-center items-center">
      <div className="border border-zinc-500 rounded-lg w-full">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-1/8">Status</TableHead>
              <TableHead className="w-1/8">Service Type</TableHead>
              <TableHead className="w-1/8">Full Name</TableHead>
              <TableHead className="w-2/8">Email</TableHead>
              <TableHead className="w-1/8">Phone</TableHead>
              <TableHead className="w-1/8">Date/Time</TableHead>
              <TableHead className="w-1/8">Notes</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {type == "upcoming"
              ? bookings
                  .slice()
                  .sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime())
                  .map((booking) =>
                    !booking.resolved ? (
                      <TableRow key={booking.dateTime} onClick={() => openMenu(booking.dateTime)}>
                        <TableCell>{booking.resolved ? <Check /> : <X />}</TableCell>
                        <TableCell className="font-medium">{booking.service}</TableCell>
                        <TableCell>{booking.fullName}</TableCell>
                        <TableCell>{booking.email}</TableCell>
                        <TableCell>{booking.phone}</TableCell>
                        <TableCell>{new Date(booking.dateTime).toLocaleString()}</TableCell>
                        <TableCell>{booking.notes}</TableCell>
                      </TableRow>
                    ) : (
                      ""
                    )
                  )
              : bookings
                  .slice()
                  .sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime())
                  .map((booking) => (
                    <TableRow key={booking.dateTime} onClick={() => openMenu(booking.dateTime)}>
                      <TableCell>{booking.resolved ? <Check /> : <X />}</TableCell>
                      <TableCell className="font-medium">{booking.service}</TableCell>
                      <TableCell>{booking.fullName}</TableCell>
                      <TableCell>{booking.email}</TableCell>
                      <TableCell>{booking.phone}</TableCell>
                      <TableCell>{new Date(booking.dateTime).toLocaleString()}</TableCell>
                      <TableCell>{booking.notes}</TableCell>
                    </TableRow>
                  ))}
          </TableBody>
        </Table>
      </div>
      <p className="text-zinc-400 mt-4">{type == "upcoming" ? "Upcoming Bookings" : "All Bookings"}</p>

      {selectedBooking ? (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger></DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-xl">
                Booking On ( {new Date(selectedBooking!.dateTime).toLocaleString()} )
              </DialogTitle>
              <div className="flex flex-col mt-4">
                <div className="items-start">
                  <p>
                    <span className="font-bold inline-block w-32">Fulfilled:</span>
                    {selectedBooking?.resolved ? (
                      <span className="text-green-400">Yes</span>
                    ) : (
                      <span className="text-red-400">No</span>
                    )}
                  </p>
                  <p>
                    <span className="font-bold inline-block w-32">Full Name:</span>
                    {selectedBooking?.fullName}
                  </p>
                  <p>
                    <span className="font-bold inline-block w-32">Email:</span>
                    {selectedBooking?.email}
                  </p>
                  <p>
                    <span className="font-bold inline-block w-32">Phone:</span>
                    {selectedBooking?.phone}
                  </p>
                  <p>
                    <span className="font-bold inline-block w-32">Service:</span>
                    {selectedBooking?.service}
                  </p>
                  <p>
                    <span className="font-bold inline-block w-32">Notes:</span>
                    {selectedBooking?.notes}
                  </p>
                </div>
              </div>
            </DialogHeader>
            <DialogFooter className="flex flex-col items-center justify-center">
              {selectedBooking.resolved ? (
                <Button variant="destructive" className="w-1/2" onClick={() => dialogActions(false)}>
                  Unmark as Fulfilled
                </Button>
              ) : (
                <Button className="w-1/2 bg-green-400" onClick={() => dialogActions(true)}>
                  Mark As Fulfilled
                </Button>
              )}
              <Button variant="outline" className="w-1/2" onClick={() => setOpen(false)}>
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ) : (
        ""
      )}
    </div>
  );
}
