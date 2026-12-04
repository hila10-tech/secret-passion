export const kes = (n: number) => "KES " + n.toLocaleString("en-KE");

export const STATUSES = ["New", "Contacted", "Awaiting payment", "Paid", "Delivered", "Cancelled"];

// Statuses where the stock is reserved for the customer
export const STOCK_HELD = ["Awaiting payment", "Paid", "Delivered"];

// 0712 345 678 -> 254712345678
export function toIntlPhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("254")) return digits;
  if (digits.startsWith("0")) return "254" + digits.slice(1);
  return "254" + digits;
}
