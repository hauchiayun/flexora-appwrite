export type DBBookings = {
  resolved: boolean;
  fullName: string;
  email: string;
  phone: string;
  service: string;
  dateTime: string;
  notes?: string;
};

export type DBInventoryItem = {
  $id?: string;
  item: string;
  stock: number;
  price: number;
  category: string;
};

export type DBInvoicingItem = {
  name: string;
  price: number;
  qty: number;
};

export type DBInvoicingExtraCharges = {
  name: string;
  percentage: number;
};

export type DBInvoicing = {
  $id?: string;
  issuer: string;
  issueDateTime: string;
  items: DBInvoicingItem[];
  price: string[];
  extraCharges: number;
  finalPrice: number;
};

export type DBInventoryConfig = {
  softWarn: number;
  warn: number;
};
