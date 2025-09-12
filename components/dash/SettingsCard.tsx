import { DBInventoryConfig } from "@/lib/types";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "../ui/dialog";
import { DialogHeader } from "../ui/dialog";
import CardTemplate from "./CardTemplate";
import { FormEvent, useEffect, useState } from "react";
import { set } from "zod";
import SettingsInputTemplate from "./SettingsInputTemplate";
import axios from "axios";
import { account } from "@/lib/appwrite";
import { toast } from "sonner";

export function SettingsCard({ businessId }: { businessId: string }) {
  const [open, setOpen] = useState(false);
  const [modules, setModules] = useState<string[]>(["bookings"]);
  const [bookingsDuration, setBookingsDuration] = useState(1);
  const [services, setServices] = useState([""]);
  const [currency, setCurrency] = useState("-");
  const [inventory, setInventory] = useState<DBInventoryConfig>({ softWarn: 50, warn: 10 });

  const [updatedModules, setUpdatedModules] = useState<string[]>(modules);
  const [updatedBookingsDuration, setUpdatedBookingsDuration] = useState<number>(bookingsDuration);
  const [updatedServices, setUpdatedServices] = useState<string[]>(services);
  const [updatedCurrency, setUpdatedCurrency] = useState<string>(currency);
  const [updatedInventory, setUpdatedInventory] = useState<DBInventoryConfig>(inventory);

  useEffect(() => {
    setUpdatedModules(modules);
    setUpdatedBookingsDuration(bookingsDuration);
    setUpdatedServices(services);
    setUpdatedCurrency(currency);
    setUpdatedInventory(inventory);
  }, [modules, bookingsDuration, services, currency, inventory]);

  useEffect(() => {
    if (businessId === undefined) return;

    const stupidAsyncFunction = async () => {
      axios
        .get(`/api/misc/config?businessId=${businessId}&jwt=${(await account.createJWT()).jwt}`)
        .then((res) => {
          if (res.data.success && res.data.message) {
            const config = res.data.message;
            console.log(JSON.parse(config.modules));
            if (config.modules) setModules(JSON.parse(config.modules));
            if (config.bookingsDuration) setBookingsDuration(config.bookingsDuration);
            if (config.services) setServices(config.services);
            if (config.currency) setCurrency(config.currency);
            if (config.inventory) setInventory(JSON.parse(config.inventory) as DBInventoryConfig);
          } else {
            console.error("Failed to fetch config");
          }
        })
        .catch((err) => {
          toast.error("Failed to fetch config", err);
        });
    };
    stupidAsyncFunction();
  }, [businessId]);

  useEffect(() => {
    if (open == false) return;
    if (businessId === undefined) return;

    const stupidAsyncFunction = async () => {
      axios
        .put(`/api/misc/config`, {
          businessId,
          jwt: (await account.createJWT()).jwt,
          data: {
            modules: JSON.stringify(
              updatedModules
                .toString()
                .split(",")
                .map((s) => s.trim())
            ),
            bookingDuration: updatedBookingsDuration.toString(),
            services: updatedServices,
            currency: updatedCurrency,
            inventory: JSON.stringify(updatedInventory),
          },
        })
        .then((res) => {
          if (res.data.success) {
            toast.success("Config updated successfully");
          }
        })
        .catch((err) => {
          toast.error("Failed to update config", err);
        });
    };
    stupidAsyncFunction();
  }, [updatedModules, updatedBookingsDuration, updatedServices, updatedCurrency, updatedInventory]);

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
      }}>
      <DialogTrigger asChild>
        <CardTemplate
          className="col-span-2 col-start-4 row-start-2"
          title="Setttings!"
          desc="Manage Settings"
          callback={() => {
            setOpen(true);
          }}
        />
      </DialogTrigger>
      <DialogContent className="overflow-y-auto max-h-[80vh]">
        <DialogHeader>
          <DialogTitle>Settings</DialogTitle>
          <DialogDescription>Manage your business settings here. More features coming soon!</DialogDescription>
        </DialogHeader>
        <SettingsInputTemplate
          name="Modules"
          value={updatedModules}
          callback={(v) => {
            setUpdatedModules(v as string[]);
          }}
        />

        <SettingsInputTemplate
          name="Services [seperate with space]"
          value={services}
          callback={(v) => {
            setUpdatedServices((v as string).split(" "));
          }}
        />
        <SettingsInputTemplate
          name="BookingsTime [hours]"
          value={bookingsDuration.toString()}
          callback={(v) => {
            setUpdatedBookingsDuration(parseInt(v as string));
          }}
        />

        <SettingsInputTemplate
          name="Currency"
          value={currency}
          callback={(v) => {
            setUpdatedCurrency(v as string);
          }}
        />
        <SettingsInputTemplate
          name="Inventory Soft-Warn"
          value={inventory.softWarn.toString()}
          callback={(v) => {
            setUpdatedInventory((prev) => ({ ...prev, softWarn: parseInt(v as string) }));
          }}
        />
        <SettingsInputTemplate
          name="Inventory Warn"
          value={inventory.warn.toString()}
          callback={(v) => {
            setUpdatedInventory((prev) => ({ ...prev, warn: parseInt(v as string) }));
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
