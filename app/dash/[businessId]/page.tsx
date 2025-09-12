"use client";

import { useEffect, useState } from "react";
import { account } from "../../../lib/appwrite";
import { Models } from "appwrite";
import { useParams } from "next/navigation";
import { cn } from "@/lib/utils";
import CardTemplate from "@/components/dash/CardTemplate";
import { toast } from "sonner";
import { Trash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SettingsCard } from "@/components/dash/SettingsCard";
import axios from "axios";
import { DBBookings, DBInventoryItem, DBInvoicing } from "@/lib/types";

export default function MainApp() {
  const [loggedInUser, setLoggedInUser] = useState<Models.User | null>(null);
  const [bookings, setBookings] = useState<number>(0);
  const [itemsWarning, setItemsWarning] = useState<number>(0);
  const [items, setItems] = useState<number>(0);
  const [invoices, setInvoices] = useState<number>(0);
  const [modules, setModules] = useState<string[]>(["bookings"]);
  const params = useParams();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const user = await account.get();
        setLoggedInUser(user);
      } catch (error) {
        window.location.href = "/login";
      }
    };
    fetchUser();

    const stupidAsyncFunction = async () => {
      const { businessId } = await account.getPrefs();
      if (businessId !== params.businessId) {
        window.location.href = "/dash/";
      }

      axios
        .get(`/api/booking/bookedSlots?businessId=${businessId}&jwt=${(await account.createJWT()).jwt}`)
        .then((res) => {
          if (res.data.success && res.data.message) {
            const e = res.data.message.documents;
            e.forEach((element: DBBookings) => {
              const bookingDate = new Date(element.dateTime);
              const today = new Date();
              if (
                bookingDate.getDate() === today.getDate() &&
                bookingDate.getMonth() === today.getMonth() &&
                bookingDate.getFullYear() === today.getFullYear()
              ) {
                setBookings((prev) => prev + 1);
              }
            });
          } else {
            console.error("Failed to fetch config");
          }
        })
        .catch((err) => {
          toast.error("Failed to fetch config", err);
        });

      axios
        .get(`/api/inventory/config?businessId=${businessId}&jwt=${(await account.createJWT()).jwt}`)
        .then((res) => {
          if (res.data.success && res.data.message) {
            const e = JSON.parse(res.data.message).softWarn;
            setItemsWarning(e);
          } else {
            console.error("Failed to fetch config");
          }
        })
        .catch((err) => {
          toast.error("Failed to fetch config", err);
        });

      axios
        .get(`/api/inventory?businessId=${businessId}&jwt=${(await account.createJWT()).jwt}`)
        .then((res) => {
          if (res.data.success && res.data.message) {
            const e = res.data.message.documents;
            e.forEach((element: DBInventoryItem) => {
              const stock = element.stock;
              if (stock <= itemsWarning) {
                setItems((prev) => prev + 1);
              }
            });
          } else {
            console.error("Failed to fetch config");
          }
        })
        .catch((err) => {
          toast.error("Failed to fetch config", err);
        });

      axios
        .get(`/api/invoicing?businessId=${businessId}&jwt=${(await account.createJWT()).jwt}`)
        .then((res) => {
          if (res.data.success && res.data.message) {
            const e = res.data.message.documents;
            e.forEach(() => {
              setInvoices((prev) => prev + 1);
            });
          } else {
            console.error("Failed to fetch config");
          }
        })
        .catch((err) => {
          toast.error("Failed to fetch config", err);
        });

      axios
        .get(`/api/misc/config?businessId=${businessId}&jwt=${(await account.createJWT()).jwt}`)
        .then((res) => {
          if (res.data.success && res.data.message) {
            const e = res.data.message.modules;
            console.log(e);
            setModules(e);
          } else {
            console.error("Failed to fetch config");
          }
        })
        .catch((err) => {
          toast.error("Failed to fetch config", err);
        });
    };
    stupidAsyncFunction();
  }, [params.businessId, itemsWarning]);

  const logout = async () => {
    await account.deleteSession("current");
  };

  if (!loggedInUser) {
    return (
      <div className="flex flex-col justify-center items-center min-h-screen">
        <p className="text-2xl">Fetching User Information...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#121212] p-20">
      <div className="z-10">
        <div className="flex flex-col justify-between flex-1 h-full">
          <p className={cn("text-2xl")}>Welcome, {loggedInUser.name}</p>
          <p className={cn("text-lg text-gray-300")}>Managing {params.businessId}</p>
        </div>
      </div>

      <main className="flex-1 flex my-20">
        <div className="w-full bg-gradient-to-br from-[#1a1a1d] via-[#232526] to-[#1a1a1d] p-8 rounded-lg shadow-2xl overflow-auto animate-fade-in z-10">
          <div className="flex flex-row pb-5">
            <h1 className="text-2xl text-gray-100 font-semibold">{params.businessId}</h1>
            <div className="ml-auto">
              <Button variant="outline" onClick={() => (window.location.href = "/dash/")}>
                Refresh Business
              </Button>
              <Button
                variant="destructive"
                className="ml-auto"
                onClick={async () => {
                  const e = confirm("Are you sure you want to delete this business? This action cant be undone.");
                  if (e) {
                    toast("Deleting Business...", { duration: 2000 });
                    axios
                      .delete("/api/misc/delete", {
                        data: {
                          businessId: params.businessId,
                          jwt: (await account.createJWT()).jwt,
                        },
                      })
                      .then((res) => {
                        if (res.data.success) {
                          toast.success("Business Deleted, sending back to onboarding...", { duration: 4000 });
                          account.updatePrefs({ businessId: "" });
                          setTimeout(() => {
                            logout().then(() => {
                              window.location.href = "/dash/onboarding";
                            });
                          }, 3000);
                        } else {
                          toast.error("Failed to delete business: " + res.data.message);
                        }
                      })
                      .catch((err) => {
                        toast.error("Failed to delete business: " + err);
                      });
                  }
                }}>
                Delete Business
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-5 grid-rows-2 gap-2">
            {modules.includes("bookings") ? (
              <CardTemplate
                className="col-span-2"
                title="Bookings"
                desc="Manage Bookings"
                callback={() => {
                  window.location.href = `/dash/${params.businessId}/bookings`;
                }}>
                <p className="text-md text-green-200">{bookings} Bookings Today. </p>
              </CardTemplate>
            ) : (
              <CardTemplate
                className="col-span-2"
                title="Bookings"
                desc="Feature Not Enabled"
                callback={() => {
                  toast.error("Feature not enabled, please configure it in the settings menu.");
                }}
              />
            )}

            {modules.includes("invoices") ? (
              <CardTemplate
                className="col-span-3 col-start-3"
                title="Invoicing"
                desc="Manage Invoicing"
                callback={() => {
                  window.location.href = `/dash/${params.businessId}/invoicing`;
                }}>
                <p className="text-md text-green-100">
                  Give yourself a pat on the back, you have issued {invoices} invoices.
                </p>
              </CardTemplate>
            ) : (
              <CardTemplate
                className="col-span-3 col-start-3"
                title="Invoicing"
                desc="Feature Not Enabled"
                callback={() => {
                  toast.error("Feature not enabled, please configure it in the settings menu.");
                }}
              />
            )}

            {modules.includes("inventory") ? (
              <CardTemplate
                className="col-span-3 col-start-1 row-start-2"
                title="Inventory Tracker"
                desc="Manage Inventory"
                callback={() => {
                  window.location.href = `/dash/${params.businessId}/inventory`;
                }}>
                <p className="text-md text-red-200">{items} Items Low On Stock.</p>
              </CardTemplate>
            ) : (
              <CardTemplate
                className="col-span-3 col-start-1 row-start-2"
                title="Inventory"
                desc="Feature Not Enabled"
                callback={() => {
                  toast.error("Feature not enabled, please configure it in the settings menu.");
                }}
              />
            )}

            <SettingsCard businessId={(params.businessId as string) || ""} />
          </div>
        </div>
      </main>

      <footer className="mt-auto text-sm text-gray-400">
        {" "}
        &copy; {new Date().getFullYear()} Flexora. All rights reserved.
      </footer>
    </div>
  );
}
