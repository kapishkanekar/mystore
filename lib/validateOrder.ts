export type OrderInput = {
  name: string;
  email: string;
  phone: string;
  address: string;
};

export type OrderField = keyof OrderInput;

export type OrderErrors = Partial<Record<OrderField, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_SEPARATORS = /[\s()-]/g;
const PHONE_PATTERN = /^\d{10}$/;

function asTrimmedString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function normalizeOrderInput(
  input: Partial<Record<OrderField, unknown>>,
): OrderInput {
  return {
    name: asTrimmedString(input.name),
    email: asTrimmedString(input.email),
    phone: asTrimmedString(input.phone),
    address: asTrimmedString(input.address),
  };
}

export function validateOrder(
  input: Partial<Record<OrderField, unknown>>,
): OrderErrors {
  const { name, email, phone, address } = normalizeOrderInput(input);
  const errors: OrderErrors = {};

  if (!name) {
    errors.name = "Name is required.";
  }

  if (!email) {
    errors.email = "Email is required.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!phone) {
    errors.phone = "Phone number is required.";
  } else if (!PHONE_PATTERN.test(phone.replace(PHONE_SEPARATORS, ""))) {
    errors.phone = "Phone number must be exactly 10 digits.";
  }

  if (!address) {
    errors.address = "Delivery address is required.";
  }

  return errors;
}
