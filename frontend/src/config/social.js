// Centralized social media & WhatsApp configuration for Tero Parbaan.
// Update WHATSAPP_NUMBER in this single file to sync all WhatsApp chat links across the storefront.

export const FACEBOOK_URL = 'https://www.facebook.com/share/1Gz5UqGfuN/';

export const INSTAGRAM_URL =
  'https://www.instagram.com/tero__parbon?hvrq=MWlienRkcHY0Nmh0ZQ==';

export const WHATSAPP_NUMBER = '8801700000000';

export const DEFAULT_WHATSAPP_MESSAGE =
  'Hello Tero Parbaan! I would like to inquire about your collection.';

export function getWhatsAppUrl(message = DEFAULT_WHATSAPP_MESSAGE) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
