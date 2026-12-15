import { setQuantity, subscribe, type CartLine } from '../lib/cart';
import { formatPrice } from '../lib/price';

interface CatalogueItem {
  title: string;
  price: number | null;
  href: string;
  image: string;
}

const catalogue: Record<string, CatalogueItem> = JSON.parse(
  document.getElementById('catalogue')!.textContent!,
);

const find = <T extends Element = HTMLElement>(selector: string, root: ParentNode = document): T =>
  root.querySelector<T>(selector)!;

const dialog = find<HTMLDialogElement>('[data-cart]');
const list = find('[data-cart-lines]', dialog);
const template = find<HTMLTemplateElement>('[data-cart-line]', dialog);

function renderLine({ id, size, quantity }: CartLine) {
  const item = catalogue[id];
  const row = template.content.cloneNode(true) as DocumentFragment;
  const name = `${item.title}, taille ${size}`;

  find<HTMLImageElement>('img', row).src = item.image;
  const title = find<HTMLAnchorElement>('[data-title]', row);
  title.textContent = item.title;
  title.href = item.href;
  find('[data-size]', row).textContent = size;
  find('[data-price]', row).textContent = item.price === null ? '' : formatPrice(item.price);
  find('[data-quantity]', row).textContent = String(quantity);

  row.querySelectorAll<HTMLElement>('[data-step]').forEach((button) => {
    const step = Number(button.dataset.step);
    button.setAttribute('aria-label', `${step > 0 ? 'Ajouter' : 'Enlever'} un exemplaire : ${name}`);
    button.dataset.focusKey = `${id}/${size}/${step}`;
    button.addEventListener('click', () => setQuantity(id, size, quantity + step));
  });
  const remove = find('[data-remove]', row);
  remove.setAttribute('aria-label', `Retirer ${name}`);
  remove.addEventListener('click', () => setQuantity(id, size, 0));
  return row;
}

function orderLink(lines: CartLine[], total: string | null) {
  const items = lines.map(
    ({ id, size, quantity }) => `${quantity} x ${catalogue[id].title}, taille ${size}`,
  );
  const body = ['Bonjour,', '', 'Je souhaite commander :', ...items];
  if (total) body.push('', `Total hors livraison : ${total}`);
  body.push('', 'Mon adresse de livraison :', '');
  const subject = encodeURIComponent('Commande de t-shirts MKS');
  return `mailto:${dialog.dataset.email}?subject=${subject}&body=${encodeURIComponent(body.join('\r\n'))}`;
}

subscribe((stored) => {
  // Ignore products that have left the catalogue since the cart was saved.
  const lines = stored.filter(({ id }) => Object.hasOwn(catalogue, id));
  const count = lines.reduce((sum, { quantity }) => sum + quantity, 0);
  const prices = lines.map(({ id, quantity }) => {
    const { price } = catalogue[id];
    return price === null ? null : price * quantity;
  });

  find('[data-cart-count]').textContent = String(count);
  find('[data-cart-empty]', dialog).hidden = count > 0;
  find('[data-cart-checkout]', dialog).hidden = count === 0;

  // Rows are rebuilt, so put keyboard focus back on the button that was used.
  const focusKey = (document.activeElement as HTMLElement | null)?.dataset.focusKey;
  const hadFocus = list.contains(document.activeElement);
  list.replaceChildren(...lines.map(renderLine));
  if (hadFocus) {
    const same = focusKey && list.querySelector<HTMLElement>(`[data-focus-key="${CSS.escape(focusKey)}"]`);
    (same || find<HTMLElement>('[data-cart-close]', dialog)).focus();
  }

  const priced = prices.every((price) => price !== null);
  find('[data-cart-total]', dialog).hidden = !priced;
  const total = priced
    ? formatPrice(prices.reduce<number>((sum, price) => sum + (price ?? 0), 0))
    : null;
  find('[data-cart-amount]', dialog).textContent = total ?? '';
  find<HTMLAnchorElement>('[data-cart-order]', dialog).href = orderLink(lines, total);
});

const open = () => dialog.showModal();
document.querySelectorAll('[data-cart-open]').forEach((el) => el.addEventListener('click', open));
document.addEventListener('cart:open', open);
dialog.addEventListener('click', (event) => {
  const target = event.target as HTMLElement;
  if (target === dialog || target.closest('[data-cart-close]')) dialog.close();
});
