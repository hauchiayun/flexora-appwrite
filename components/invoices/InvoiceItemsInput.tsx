import { account } from "@/lib/appwrite";
import axios from "axios";
import { ChangeEvent, useEffect, useState } from "react";
import { Control } from "react-hook-form";
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "../ui/form";
import { Input } from "../ui/input";
import { cleanJsonish, cn } from "@/lib/utils";
import { DBInventoryItem } from "@/lib/types";
import InvoiceItemInputText, { InvoiceItemInputTextProps } from "./InvoiceItemInputText";
import { ControlGroup, ControlGroupItem } from "../ui/control-group";
import { Button } from "../ui/button";
import { InputBase, InputBaseControl, InputBaseInput } from "../ui/input-base";
import { toast } from "sonner";
import { InvoiceItemInputCombobox } from "./InvoiceItemInputCombobox";

interface InvoiceItemsInputProps {
  control: Control<any>;
  name: string;
  businessID: string;
  update: (items: { name: string; price: number; qty: number }[]) => void;
}

export default function InvoiceItemsInput({ businessID, control, name, update }: InvoiceItemsInputProps) {
  const [currency, setCurrency] = useState("");

  const [inputs, setInputs] = useState<{ name: string; price: number; qty: number }[]>([]);

  useEffect(() => {
    const stupidAsyncFunction = async () => {
      axios
        .get(`/api/inventory/get-currency?businessId=${businessID}&jwt=${(await account.createJWT()).jwt}`)
        .then((response) => {
          if (response.data?.success) {
            setCurrency(response.data.message);
          }
        })
        .catch((error) => {
          console.error(error);
        });
    };
    stupidAsyncFunction();
  }, [businessID]);

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => {
        useEffect(() => {
          field.onChange(JSON.stringify(inputs));
          update(inputs);
        }, [inputs]);

        return (
          <FormItem>
            <FormLabel>Items</FormLabel>
            <FormControl>
              <ControlGroup orientation="vertical">
                {inputs.map((val, i, arr) => (
                  <InvoiceItemInputText
                    key={i}
                    name={val.name}
                    price={val.price}
                    qty={val.qty}
                    i={i}
                    currency={currency}
                    onChange={(val) => {
                      setInputs((prev) => {
                        const newInputs = [...prev];
                        newInputs[i] = val;
                        return newInputs;
                      });
                    }}
                    onDelete={() => {
                      setInputs((prev) => {
                        const newInputs = [...prev];
                        newInputs.splice(i, 1);
                        return newInputs;
                      });
                    }}
                  />
                ))}
                <ControlGroupItem>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setInputs((prev) => {
                        const newInputs = [...prev];
                        newInputs.push({ name: "", price: 0, qty: 1 });
                        return newInputs;
                      });
                    }}>
                    + Add Item
                  </Button>
                </ControlGroupItem>
              </ControlGroup>
            </FormControl>
            <FormMessage />
          </FormItem>
        );
      }}
    />
  );
}
