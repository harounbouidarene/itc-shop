import { z } from 'zod';
import { WILAYAS } from '@/utils/wilayas';

// zod schemas = validation rules AND the TypeScript types (`z.infer`) in one place.
// The same schema can validate server-side, so client and server never disagree.

export const addressSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name'),
  phone: z.string().trim().regex(/^[+\d][\d\s-]{6,}$/, 'Enter a valid phone number'),
  line1: z.string().trim().min(4, 'Enter your street address'),
  city: z.string().trim().min(2, 'Enter your city'),
  wilayaCode: z.string().refine((code) => WILAYAS.some((wilaya) => wilaya.code === code), 'Choose a wilaya'),
  postalCode: z.string().trim().min(3, 'Enter your postal code'),
  country: z.string().trim().min(2, 'Enter your country'),
});
export type AddressForm = z.infer<typeof addressSchema>;

const digits = (s: string) => s.replace(/\D/g, '');

export const paymentSchema = z
  .object({
    method: z.enum(['card', 'cod']),
    cardBrand: z.enum(['edahabia', 'visa', 'redotpay']),
    cardNumber: z.string().optional(),
    expiry: z.string().optional(),
    cvc: z.string().optional(),
  })
  // superRefine = validation that depends on several fields: card details are only required when paying by card.
  .superRefine((v, ctx) => {
    if (v.method !== 'card') return;
    const issue = (path: string, message: string) => ctx.addIssue({ code: 'custom', path: [path], message });
    if (digits(v.cardNumber ?? '').length < 13 || digits(v.cardNumber ?? '').length > 19) issue('cardNumber', 'Enter a valid card number');
    const m = /^(\d{2})\/(\d{2})$/.exec(v.expiry ?? '');
    const expired = m ? new Date(2000 + Number(m[2]), Number(m[1]), 1).getTime() < Date.now() : true;
    if (!m || Number(m[1]) < 1 || Number(m[1]) > 12 || expired) issue('expiry', 'Use a future date as MM/YY');
    if (!/^\d{3,4}$/.test(v.cvc ?? '')) issue('cvc', 'Enter the 3 or 4 digit code');
  });
export type PaymentForm = z.infer<typeof paymentSchema>;

// Input formatters used by <FormField format=...>
export const formatCardNumber = (raw: string) => digits(raw).slice(0, 19).replace(/(.{4})/g, '$1 ').trim();
export const formatExpiry = (raw: string) => {
  const d = digits(raw).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};
