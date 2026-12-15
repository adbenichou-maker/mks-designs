/** Cart state, kept in localStorage. No DOM here: the UI subscribes to changes. */
export interface CartLine {
  id: string;
  size: string;
  quantity: number;
}

const KEY = 'mks-cart';
const MAX_QUANTITY = 20;
const listeners = new Set<(lines: CartLine[]) => void>();

const isLine = (value: unknown): value is CartLine => {
  const line = value as CartLine | null;
  return (
    typeof line?.id === 'string' &&
    typeof line.size === 'string' &&
    Number.isInteger(line.quantity) &&
    line.quantity > 0
  );
};

function read(): CartLine[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(stored) ? stored.filter(isLine) : [];
  } catch {
    return [];
  }
}

let lines = read();

function commit(next: CartLine[]) {
  lines = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(lines));
  } catch {
    // Storage blocked (private browsing): the cart still works on this page.
  }
  listeners.forEach((listener) => listener(lines));
}

export function setQuantity(id: string, size: string, quantity: number) {
  const next = Math.min(quantity, MAX_QUANTITY);
  const exists = lines.some((line) => line.id === id && line.size === size);
  if (next <= 0) {
    commit(lines.filter((line) => !(line.id === id && line.size === size)));
  } else if (exists) {
    commit(lines.map((l) => (l.id === id && l.size === size ? { ...l, quantity: next } : l)));
  } else {
    commit([...lines, { id, size, quantity: next }]);
  }
}

export function addToCart(id: string, size: string) {
  const current = lines.find((line) => line.id === id && line.size === size);
  setQuantity(id, size, (current?.quantity ?? 0) + 1);
}

/** Calls the listener now, then after every change (other tabs included). */
export function subscribe(listener: (lines: CartLine[]) => void) {
  listeners.add(listener);
  listener(lines);
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== KEY && event.key !== null) return;
    lines = read();
    listeners.forEach((listener) => listener(lines));
  });
}
