import { Pencil } from "lucide-react";
import { Input } from "../ui/input";

export default function EditableRow({
  label,
  value,
  editing,
  onStartEdit,
  onFinishEdit,
  onChange,
  input,
  type = "text",
  valueClassName = "",
}: {
  label: string;
  value: string;
  editing: boolean;
  onStartEdit: () => void;
  onFinishEdit: () => void;
  onChange: (val: string) => void;
  input?: React.ReactNode;
  type?: string;
  valueClassName?: string;
}) {
  return (
    <div className="flex items-center">
      <span className="font-bold inline-block w-32">{label}:</span>
      {editing ? (
        input ?? (
          <Input
            type={type}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onBlur={() => onFinishEdit()} // closes edit mode
            className="border rounded px-2 py-1 text-sm w-40"
            autoFocus
          />
        )
      ) : (
        <>
          <span className={valueClassName}>{value}</span>
          <button className="ml-2 p-1 hover:bg-gray-200 rounded" onClick={onStartEdit}>
            <Pencil size={14} />
          </button>
        </>
      )}
    </div>
  );
}
