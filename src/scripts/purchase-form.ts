import { addToCart } from '../lib/cart';

document.querySelectorAll<HTMLFormElement>('[data-purchase]').forEach((form) => {
  const error = form.querySelector<HTMLElement>('[data-error]')!;

  form.addEventListener('change', () => (error.textContent = ''));

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const size = new FormData(form).get('size');
    if (typeof size !== 'string') {
      error.textContent = 'Choisissez d’abord une taille.';
      return;
    }
    addToCart(form.dataset.purchase!, size);
    document.dispatchEvent(new CustomEvent('cart:open'));
  });
});
