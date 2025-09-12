import { string } from "zod";
import { ControlGroup, ControlGroupItem } from "../ui/control-group";
import { InputBase, InputBaseAdornment, InputBaseControl, InputBaseInput } from "../ui/input-base";
import { Label } from "@radix-ui/react-label";
import { Checkbox } from "@radix-ui/react-checkbox";
import { FormEvent, FormEventHandler, useEffect, useState } from "react";

export default function SettingsInputTemplate({
  name,
  value,
  callback,
}: {
  name: string;
  value: string | string[];
  callback: (value: string | string[]) => void;
}) {
  const [modulesValue, smv] = useState<string[]>([]);
  const [services, setServices] = useState<string[]>([]);

  const onChange = async (v: string | string[]) => {
    if (typeof v === "object") {
      smv(v as string[]);
      callback(v);
      return;
    }

    smv((prev) => {
      if (prev.includes(v)) {
        callback(prev.filter((item) => item !== v));
        return prev.filter((item) => item !== v);
      } else {
        callback([...prev, v]);
        return [...prev, v];
      }
    });
  };

  // Sync local state from props
  useEffect(() => {
    if (Array.isArray(value)) {
      smv(value);
    } else if (typeof value === "string" && name === "Services [seperate with space]") {
      setServices(value.split(",").map((s) => s.trim()));
    }
  }, [value, name]);

  // Handlers
  const handleToggle = (moduleName: string, checked: boolean) => {
    smv((prev) => {
      const next = checked ? [...prev, moduleName] : prev.filter((m) => m !== moduleName);

      callback(next); // ✅ update parent only after user action
      return next;
    });
  };

  return name === "Services [seperate with space]" ? (
    <ControlGroup className="w-full">
      <ControlGroupItem className="w-1/2">
        <InputBase>
          <InputBaseAdornment className="text-sm">{name}</InputBaseAdornment>
        </InputBase>
      </ControlGroupItem>
      <ControlGroupItem className="w-1/2">
        <InputBase>
          <InputBaseControl>
            <InputBaseInput
              onChange={(e) => {
                callback(e.currentTarget.value);
              }}
              defaultValue={(value as string[]).join(" ") || ""}
              placeholder="..."
            />
          </InputBaseControl>
        </InputBase>
      </ControlGroupItem>
    </ControlGroup>
  ) : name === "Modules" ? (
    <ControlGroup className="w-full">
      <ControlGroupItem className="w-1/2">
        <InputBase>
          <InputBaseAdornment>{name}</InputBaseAdornment>
        </InputBase>
      </ControlGroupItem>
      {["inventory", "invoices", "bookings"].map((module) => (
        <ControlGroupItem key={module}>
          <Label className="hover:bg-accent/50 flex items-start rounded-lg border p-3 has-[[aria-checked=true]]:border-blue-600 has-[[aria-checked=true]]:bg-blue-50 dark:has-[[aria-checked=true]]:border-blue-900 dark:has-[[aria-checked=true]]:bg-blue-950">
            <Checkbox
              checked={modulesValue.includes(module)}
              onCheckedChange={(checked) => handleToggle(module, !!checked)}
              className="data-[state=checked]:border-blue-600 data-[state=checked]:bg-blue-600 data-[state=checked]:text-white dark:data-[state=checked]:border-blue-700 dark:data-[state=checked]:bg-blue-700"
            />
            <div className="grid gap-1.5 font-normal">
              <p className="text-sm leading-none font-medium">{module.charAt(0).toUpperCase() + module.slice(1)}</p>
            </div>
          </Label>
        </ControlGroupItem>
      ))}
    </ControlGroup>
  ) : (
    <ControlGroup className="w-full">
      <ControlGroupItem className="w-1/2">
        <InputBase>
          <InputBaseAdornment>{name}</InputBaseAdornment>
        </InputBase>
      </ControlGroupItem>
      <ControlGroupItem className="w-1/2">
        <InputBase>
          <InputBaseControl>
            <InputBaseInput
              onChange={(e) => callback(e.currentTarget.value)}
              defaultValue={value || ""}
              placeholder="..."
            />
          </InputBaseControl>
        </InputBase>
      </ControlGroupItem>
    </ControlGroup>
  );
}
