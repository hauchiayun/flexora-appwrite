"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface CategoryFilterProps {
  selectedFilter: string | null;
  onFilterChange: (category: string | null) => void;
}

export function InventoryFilterBy({ selectedFilter, onFilterChange }: CategoryFilterProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">{`Sort by: ${selectedFilter == "category" ? "Category Name" : "Item Name"}`}</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuLabel>Filter by ..</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => onFilterChange("category")}>Category Name</DropdownMenuItem>
        <DropdownMenuItem onClick={() => onFilterChange("item")}>Item Name</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
