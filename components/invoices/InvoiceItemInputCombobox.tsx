"use client";

import { CheckIcon, ChevronsUpDownIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { memo, useEffect, useMemo, useState } from "react";
import { DBInventoryItem } from "@/lib/types";
import axios from "axios";
import { account } from "@/lib/appwrite";
import { Virtualized, VirtualizedVirtualizer } from "@/components/ui/virtualized";
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxGroup, ComboboxInput, ComboboxItem } from "../ui/combobox";

interface InvoiceItemInputComboboxProps {
  businessID: string;
  addItem: (val: DBInventoryItem) => void;
}

export function InvoiceItemInputCombobox({ addItem, businessID }: InvoiceItemInputComboboxProps) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<DBInventoryItem[]>([]);
  const [selected, setSelected] = useState<DBInventoryItem[]>([]);
  const [e, se] = useState(0);

  useEffect(() => {
    const stupidAsyncFunction = async () => {
      axios.get(`/api/inventory?businessId=${businessID}&jwt=${(await account.createJWT()).jwt}`).then((res) => {
        setItems(res.data.message.documents as DBInventoryItem[]);
        se(e + 1);
      });
    };

    stupidAsyncFunction();
  }, [businessID]);

  function checkIfSelected(name: string): boolean {
    return selected.some((val) => val.item === name);
  }

  const filtered = useMemo(() => {
    if (!(e > 0)) {
      return [];
    }

    return items;
  }, [items]);

  return (
    <Combobox type="single" onInputValueChange={() => {}} shouldFilter={false}>
      <ComboboxInput placeholder="Search item..." />
      <Virtualized asChild>
        <ComboboxContent>
          {filtered.length === 0 && <ComboboxEmpty>No item found.</ComboboxEmpty>}
          {filtered.length > 0 && (
            <ComboboxGroup heading="Items">
              <VirtualizedVirtualizer startMargin={32}>
                {filtered.map((item) => (
                  <ComboboxItem key={item.item} value={item.item}>
                    {item.item}
                  </ComboboxItem>
                ))}
              </VirtualizedVirtualizer>
            </ComboboxGroup>
          )}
        </ComboboxContent>
      </Virtualized>
    </Combobox>
  );
}
