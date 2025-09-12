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
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
} from "@/components/ui/combobox";
import Fuse from "fuse.js";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DBInventoryConfig, DBInventoryItem } from "@/lib/types";
import React, { KeyboardEventHandler, useEffect, useMemo, useState } from "react";
import { InventoryCategoryFilter } from "./InventoryCategoryFilter";
import { account } from "@/lib/appwrite";
import axios from "axios";
import { InventoryFilterBy } from "./InventoryFilterBy";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DialogFooter, DialogHeader } from "../ui/dialog";
import { cn } from "@/lib/utils";
import EditableRow from "./EditableRow";
import { toast } from "sonner";

interface InventoryTableProps {
  businessID: string;
  refreshInventory: () => void;
}

export function InventoryTable({ businessID, refreshInventory }: InventoryTableProps) {
  const [globalFilter, setGlobalFilter] = useState("");
  const [data, setData] = useState<DBInventoryItem[]>([]);
  const [currency, setCurrency] = useState<string>("");
  const [pageSize, _] = useState(5); // default
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<string | null>("item");
  const [config, setConfig] = useState<DBInventoryConfig>({
    softWarn: 10,
    warn: 50,
  });
  const [selectedItem, setSelectedItem] = useState<DBInventoryItem>();
  const [open, setOpen] = useState(false);
  const [deleteConfirmation, setDelConf] = useState(false);
  const [editingField, setEditingField] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [editedData, setEditedData] = useState<DBInventoryItem>();
  const [categoryEditValue, setCategoryEditValue] = useState(editedData?.category ?? selectedItem?.category);

  useEffect(() => {
    setCategoryEditValue(editedData?.category ?? selectedItem?.category);
  }, [editedData, selectedItem]);

  const startEditing = (field: string, value: string) => {
    setEditingField(field);
    setEditValue(value);
  };

  const finishEditing = () => {
    if (!editingField) return;

    setEditedData((prev) => ({
      ...prev!,
      [editingField]: editValue,
    }));

    setEditingField(null);
    setEditValue("");
  };

  useEffect(() => {
    if (open == false) {
      setEditingField(null);
      setEditValue("");
      setDelConf(false);
      setEditedData(undefined);
    }
  }, [open]);

  useEffect(() => {
    if (selectedItem) {
      setEditedData(selectedItem);
      console.log(selectedItem);
    }
  }, [selectedItem]);

  useEffect(() => {
    if (businessID == "") {
      return;
    }

    const stupidAsyncFunction = async () => {
      axios
        .get(`/api/inventory?businessId=${businessID}&jwt=${(await account.createJWT()).jwt}`)
        .then((response) => {
          if (response.data?.success) {
            setData(response.data.message.documents as DBInventoryItem[]);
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

      axios
        .get(`/api/inventory/config?businessId=${businessID}&jwt=${(await account.createJWT()).jwt}`)
        .then((response) => {
          if (response.data?.success) {
            console.log({ config, ...JSON.parse(response.data.message) });
            setConfig({ ...JSON.parse(response.data.message) });
          }
        })
        .catch((error) => {
          console.log(error);
        });
    };

    stupidAsyncFunction();
  }, [businessID]);

  const categories = useMemo(() => Array.from(new Set(data.map((item) => item.category))), [data]);

  const fuse = useMemo(() => {
    return new Fuse(data, {
      keys: ["item"],
      threshold: 0.1,
    });
  }, [data]);

  const filteredData = useMemo(() => {
    let result = [...data];

    // Category filter first
    if (selectedCategory) {
      result = result.filter((item) => item.category === selectedCategory);
    }

    // Fuse search filter next
    if (globalFilter) {
      result = fuse.search(globalFilter).map((res) => res.item);
    }

    // Sorting last
    if (selectedFilter === "category") {
      result.sort((a, b) => a.category.localeCompare(b.category));
    } else if (selectedFilter === "item") {
      result.sort((a, b) => a.item.localeCompare(b.item, undefined, { numeric: true }));
    }

    return result;
  }, [data, fuse, globalFilter, selectedCategory, selectedFilter]);

  const columns = useMemo<ColumnDef<DBInventoryItem>[]>(
    () => [
      {
        accessorKey: "category",
        header: "Category",
      },
      {
        accessorKey: "item",
        header: "Name",
      },
      {
        accessorKey: "price",
        header: `Price (${currency})`,
        cell: ({ row }) => `${currency} ${row.original.price.toFixed(2)}`,
      },
      {
        accessorKey: "stock",
        header: "Stock",
        cell: ({ row }) => (
          <span
            className={
              row.original.stock < config.warn
                ? "text-red-500"
                : row.original.stock < config.softWarn
                ? "text-orange-500"
                : ""
            }>
            {row.original.stock}
          </span>
        ),
      },
    ],
    [currency, config.softWarn, config.warn, config]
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

        <div className="flex flex-row ml-auto">
          {/* Category Filter */}
          <InventoryFilterBy selectedFilter={selectedFilter} onFilterChange={setSelectedFilter} />
          <div className="ml-2">
            <InventoryCategoryFilter
              categories={categories}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-md border">
        <Table key={`${currency}-${config.warn}-${config.softWarn}`}>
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

      {/* Update Dialog */}

      {selectedItem ? (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger></DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-xl">Item ({selectedItem!.item})</DialogTitle>

              <div className="flex flex-col mt-4 space-y-3">
                {/* CATEGORY */}
                <div className="flex flex-row">
                  <span className="font-bold inline-block w-32 pt-1">Item Category:</span>
                  <Combobox
                    type="single"
                    value={categoryEditValue}
                    onValueChange={(e: string) => {
                      setEditedData((prev) => ({
                        ...(prev ?? selectedItem),
                        category: e,
                      }));
                      setCategoryEditValue(e);
                    }}
                    onBlur={() => {
                      if (editedData?.category == "" || editedData?.category == undefined) {
                        setEditedData((prev) => ({
                          ...(prev ?? selectedItem),
                          category: selectedItem?.category,
                        }));
                        setCategoryEditValue(selectedItem?.category);
                      }
                    }}>
                    <ComboboxInput
                      // @ts-expect-error - not typed by component dev but works
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                        setEditedData((prev) => ({
                          ...(prev ?? selectedItem),
                          category: e.target.value,
                        }));
                        setCategoryEditValue(e.target.value);
                      }}
                      value={categoryEditValue}
                      placeholder="Keep typing if you want to create a new category."
                    />
                    <ComboboxContent>
                      <ComboboxEmpty>
                        No Category Named "{editedData?.category}". You may safely ignore this if you are creating an
                        new category.
                      </ComboboxEmpty>
                      <ComboboxGroup heading="Existing Categories">
                        {categories.map((value: string) => (
                          <ComboboxItem
                            key={value}
                            value={value}
                            onClick={() => {
                              setEditedData((prev) => ({
                                ...(prev ?? selectedItem),
                                category: value,
                              }));
                              setCategoryEditValue(value);
                            }}>
                            {value}
                          </ComboboxItem>
                        ))}
                        {!categories.includes(categoryEditValue ?? "") ? (
                          <ComboboxItem value={categoryEditValue || "null"}>{categoryEditValue ?? ""}</ComboboxItem>
                        ) : (
                          ""
                        )}
                      </ComboboxGroup>
                    </ComboboxContent>
                  </Combobox>
                </div>

                {/* PRICE */}
                <EditableRow
                  label="Item Price"
                  value={
                    (editValue === undefined || editingField !== "price"
                      ? editedData?.price ?? selectedItem.price
                      : editValue
                    )?.toString() ?? ""
                  }
                  editing={editingField === "price"}
                  onStartEdit={() => startEditing("price", (editedData?.price ?? selectedItem.price).toString())}
                  onChange={(val) => setEditValue(val)}
                  onFinishEdit={() => finishEditing()}
                  type="number"
                />

                {/* STOCK */}
                <EditableRow
                  label="Item Stock"
                  value={
                    (editValue === undefined || editingField !== "stock"
                      ? editedData?.stock ?? selectedItem.stock
                      : editValue
                    )?.toString() ?? ""
                  }
                  editing={editingField === "stock"}
                  onStartEdit={() => startEditing("stock", (editedData?.stock ?? selectedItem.stock).toString())}
                  onChange={(val) => setEditValue(val)}
                  onFinishEdit={() => finishEditing()}
                  type="number"
                  valueClassName={
                    (editedData?.stock ?? selectedItem.stock) < config.warn
                      ? "text-red-500 font-bold"
                      : (editedData?.stock ?? selectedItem.stock) < config.softWarn
                      ? "text-orange-500 font-semibold"
                      : ""
                  }
                />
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
                      `/api/inventory?businessId=${businessID}&jwt=${(await account.createJWT()).jwt}&id=${
                        selectedItem.$id
                      }`
                    )
                    .catch((error) => {
                      toast.error("Oopsies!", {
                        description: `We have encountered an issue whilst attempting to process your request. ${error.message}`,
                      });
                    });

                  toast.info("Item Deleted!", {
                    description: `We have successfully deleted "${selectedItem.item}"!`,
                  });

                  refreshInventory();
                  setEditedData(undefined);
                  setDelConf(false);
                  setOpen(false);
                }}>
                {!deleteConfirmation ? "Delete Item" : "Are you sure you want to delete this item?"}
              </Button>
              <Button
                variant="outline"
                className="w-1/2"
                onClick={async () => {
                  console.log(editedData);

                  if (editedData?.category == "" || editedData?.category == undefined) {
                    toast.error("Oopsies!", {
                      description: "Category cannot be empty!",
                    });
                    return;
                  } else if (editedData?.price == 0) setEditedData(undefined);

                  await axios
                    .patch("/api/inventory", {
                      businessId: businessID,
                      jwt: (await account.createJWT()).jwt,
                      item: editedData.item,
                      price: parseFloat(editedData.price.toString()),
                      category: editedData.category.toString(),
                      stock: parseInt(editedData.stock.toString()),
                      id: editedData.$id,
                    })
                    .catch((error) => {
                      toast.error("Error from the server!", { description: error.message });
                      return;
                    });
                  toast.info("Saved successfully!");
                  refreshInventory();

                  setOpen(false);
                }}>
                Save And Close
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
