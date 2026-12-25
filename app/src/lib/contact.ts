/**
 * Returns a direct WhatsApp Business link only when the public business number
 * has been configured. Store the number in international format without "+".
 */
const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "");

export function getWhatsAppBusinessHref(message?: string): string | null {
  if (!whatsappNumber) return null;
  const base = `https://wa.me/${whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
