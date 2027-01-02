/** 01812-345678 or +880 1812 345678 as wa.me wants it. With `text` the message is already written; a person still has to press send. */
export const whatsappLink = (phone: string, text = '') =>
  `https://wa.me/${phone.replace(/\D/g, '').replace(/^0(?=1\d{9}$)/, '880')}${text && `?text=${encodeURIComponent(text)}`}`;
