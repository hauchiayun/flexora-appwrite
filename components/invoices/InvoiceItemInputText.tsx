import { ChangeEvent, useEffect, useState } from "react";
import { ControlGroup, ControlGroupItem } from "../ui/control-group";
import { InputBase, InputBaseAdornment, InputBaseControl, InputBaseInput } from "../ui/input-base";
import axios from "axios";
import { account } from "@/lib/appwrite";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";

export interface InvoiceItemInputTextProps {
  name: string;
  price: number;
  i: number;
  currency: string;
  qty: number;

  onChange: (val: { name: string; price: number; qty: number }) => void;
  onDelete: () => void;
}

export default function InvoiceItemInputText({
  name,
  price,
  qty,
  currency,
  i,
  onChange,
  onDelete,
}: InvoiceItemInputTextProps) {
  const [editedItem, setEditedItem] = useState(name);
  const [editedPrice, setEditedPrice] = useState(price);
  const [editedQty, setEditedQty] = useState(qty);

  const onEdit = (field: "item" | "price" | "qty", val: string | number) => {
    if (field == "item") {
      setEditedItem(val as string);
    }
    if (field == "price") {
      setEditedPrice(val as number);
    }
    if (field == "qty") {
      setEditedQty(val as number);
    }
  };

  useEffect(() => {
    onChange({ name: editedItem, price: editedPrice, qty: editedQty });
  }, [editedItem, editedPrice, editedQty]);

  return (
    <ControlGroupItem className="w-full">
      <ControlGroup>
        <ControlGroupItem
          className={cn("w-5/12", i !== 0 ? "first:rounded-es-none first:rounded-ss-none" : "first:rounded-es-none")}>
          <InputBase>
            <InputBaseControl>
              <InputBaseInput
                defaultValue={name}
                required={true}
                placeholder="Item Name"
                onChange={(e: ChangeEvent<HTMLInputElement>) => {
                  const val = e.target.value;
                  onEdit("item", val);
                }}
              />
            </InputBaseControl>
          </InputBase>
        </ControlGroupItem>
        <ControlGroupItem className="w-3/12">
          <InputBase className="font-mono">
            <InputBaseAdornment>{currency}</InputBaseAdornment>
            <InputBaseControl>
              <InputBaseInput
                type="number"
                required={true}
                defaultValue={price.toString()}
                placeholder=".."
                onChange={(e: ChangeEvent<HTMLInputElement>) => {
                  const val = e.target.value;
                  onEdit("price", parseFloat(val));
                }}
              />
            </InputBaseControl>
          </InputBase>
        </ControlGroupItem>

        <ControlGroupItem className="w-3/12">
          <InputBase className="font-mono">
            <InputBaseAdornment>QTY</InputBaseAdornment>
            <InputBaseControl>
              <InputBaseInput
                type="number"
                required={true}
                defaultValue={qty.toString()}
                placeholder=".."
                onChange={(e: ChangeEvent<HTMLInputElement>) => {
                  const val = e.target.value;
                  onEdit("qty", parseFloat(val));
                }}
              />
            </InputBaseControl>
          </InputBase>
        </ControlGroupItem>

        <ControlGroupItem
          className={cn("w-1/12", i !== 0 ? "last:rounded-se-none last:rounded-ee-none" : "last:rounded-ee-none")}>
          <Button variant="outline" className="font-mono text-red-400 font-bold" onClick={() => onDelete()}>
            -
          </Button>
        </ControlGroupItem>
      </ControlGroup>
    </ControlGroupItem>
  );
}
