"use client";

import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import Fuse from "fuse.js";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DBInvoicing, DBInvoicingExtraCharges, DBInvoicingItem } from "@/lib/types";
import React, { KeyboardEventHandler, useEffect, useMemo, useState } from "react";
import { account } from "@/lib/appwrite";
import axios from "axios";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DialogFooter, DialogHeader } from "../ui/dialog";
import { cleanJsonish, cn } from "@/lib/utils";
import { toast } from "sonner";
import { ControlGroup, ControlGroupItem } from "../ui/control-group";
import { InputBase, InputBaseAdornment } from "../ui/input-base";

interface InvoicesTableProps {
  businessID: string;
  refreshInventory: () => void;
}

export function InvoicesTable({ businessID, refreshInventory }: InvoicesTableProps) {
  const [globalFilter, setGlobalFilter] = useState("");
  const [pageSize, _] = useState(5); // default
  const [selectedFilter, setSelectedFilter] = useState<string | null>("item");

  const [currency, setCurrency] = useState("");

  const [data, setData] = useState<DBInvoicing[]>([]);
  const [selectedItem, setSelectedItem] = useState<DBInvoicing>();
  const [open, setOpen] = useState(false);
  const [deleteConfirmation, setDelConf] = useState(false);

  useEffect(() => {
    console.log("selectedItem", selectedItem);
  }, [selectedItem]);

  useEffect(() => {
    if (businessID == "") {
      return;
    }

    const stupidAsyncFunction = async () => {
      axios
        .get(`/api/invoicing?businessId=${businessID}&jwt=${(await account.createJWT()).jwt}`)
        .then((response) => {
          if (response.data?.success) {
            const documents = response.data.message.documents as DBInvoicing[];

            const e = `[{"name":"Therapy","price":999},{"name":"Anti Depression Pills","price":9999}]`;
            console.log(JSON.parse(e));

            setData(documents);
          }
        })
        .catch((error) => {
          console.error(error);
        });

      axios
        .get(`/api/inventory/get-currency?businessId=${businessID}&jwt=${(await account.createJWT()).jwt}`)
        .then((response) => {
          if (response.data?.success) {
            console.log(response.data);
            setCurrency(response.data.message);
          }
        })
        .catch((error) => {
          console.error(error);
        });
    };

    stupidAsyncFunction();
  }, [businessID]);

  const fuse = useMemo(() => {
    return new Fuse(data, {
      keys: ["item"],
      threshold: 0.1,
    });
  }, [data]);

  const filteredData = useMemo(() => {
    let result = [...data];

    // Fuse search filter next
    if (globalFilter) {
      result = fuse.search(globalFilter).map((res) => res.item);
    }

    return result;
  }, [data, fuse, globalFilter, selectedFilter]);

  const columns = useMemo<ColumnDef<DBInvoicing>[]>(
    () => [
      {
        accessorKey: "$id",
        header: "Invoice ID",
      },
      {
        accessorKey: "issuer",
        header: "Issuer",
      },
      {
        accessorKey: "issueDateTime",
        header: "Issued Date/Time",
      },
      {
        accessorKey: "finalPrice",
        header: "Final Price",
      },
    ],
    []
  );

  const table = useReactTable({
    data: filteredData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    initialState: {
      pagination: {
        pageSize: pageSize,
      },
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-row">
        {/* Search */}
        <Input
          placeholder="Search inventory..."
          value={globalFilter}
          onChange={(e) => setGlobalFilter(e.target.value)}
          className="max-w-sm"
        />
      </div>

      {/* Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id} className="w-1/4">
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  onClick={() => {
                    setSelectedItem(row.original);
                    setOpen(true);
                  }}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <Button variant="outline" size="sm" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>
          Previous
        </Button>
        <span className="text-sm">
          Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
        </span>
        <Button variant="outline" size="sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
          Next
        </Button>
      </div>

      {/* Dialog */}

      {selectedItem ? (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger></DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-xl font-bold">Invoice ({selectedItem!.$id})</DialogTitle>
              <div className="flex flex-col mt-4">
                <p>
                  <span className="font-semibold inline-block w-32">Issuer:</span>
                  {selectedItem.issuer}
                </p>
                <p>
                  <span className="font-semibold inline-block w-32 pb-5">Issued Time:</span>
                  {selectedItem.issueDateTime}
                </p>

                <h2 className="font-bold text-lg pb-1">Items:</h2>
                {Array.isArray(JSON.parse(cleanJsonish(selectedItem.items.toString()))) &&
                  JSON.parse(cleanJsonish(selectedItem.items.toString())).map((item: DBInvoicingItem, i: number) => (
                    <ControlGroup key={i}>
                      <ControlGroupItem>
                        <InputBase className="w-6/8">
                          <InputBaseAdornment>{item.name}</InputBaseAdornment>
                        </InputBase>
                      </ControlGroupItem>
                      <ControlGroupItem>
                        <InputBase className="w-2/8">
                          <InputBaseAdornment className="font-mono w-full flex">
                            <div>{currency}</div>

                            <span className="ml-auto">{item.price}</span>
                          </InputBaseAdornment>
                        </InputBase>
                      </ControlGroupItem>
                      <ControlGroupItem>
                        <InputBase className="w-2/8">
                          <InputBaseAdornment className="font-mono w-full flex">
                            <div>QTY</div>

                            <span className="ml-auto">{item.qty}</span>
                          </InputBaseAdornment>
                        </InputBase>
                      </ControlGroupItem>
                    </ControlGroup>
                  ))}

                <p className="pt-5">
                  <span className="font-semibold inline-block w-32">Price:</span>
                  {selectedItem.price}
                </p>

                <p className="">
                  <span className="font-semibold inline-block w-32">Extra Charges:</span>
                  {selectedItem.extraCharges}
                </p>

                <p className="">
                  <span className="font-semibold inline-block w-32">NET Price:</span>
                  {selectedItem.finalPrice}
                </p>
              </div>
            </DialogHeader>
            <DialogFooter className="flex flex-col items-center justify-center">
              <Button
                variant="destructive"
                className={cn("w-1/2 font-bold", `${!deleteConfirmation ? "" : "text-[0.7rem]"}`)}
                onClick={async () => {
                  if (!deleteConfirmation) {
                    setDelConf(true);
                    return;
                  }

                  axios
                    .delete(
                      `/api/invoicing?businessId=${businessID}&jwt=${(await account.createJWT()).jwt}&id=${
                        selectedItem.$id
                      }`
                    )
                    .catch((error) => {
                      toast.error("Oopsies!", {
                        description: `We have encountered an issue whilst attempting to process your request. ${error.message}`,
                      });
                    });

                  toast.info("Item Deleted!", {
                    description: `We have successfully deleted "${selectedItem.$id}"!`,
                  });

                  refreshInventory();
                  setDelConf(false);
                  setOpen(false);
                }}>
                {!deleteConfirmation ? "Delete Invoice" : "Are you sure you want to delete this invoice?"}
              </Button>
              <Button
                variant="outline"
                className="w-1/2"
                onClick={async () => {
                  setOpen(false);
                }}>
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
