import type {Language} from '../i18n/config';
export type BillingCurrency='TRY'|'USD'|'EUR';
export const currencyForLanguage=(lang:Language):BillingCurrency=>lang==='tr'?'TRY':['de','fr'].includes(lang)?'EUR':'USD';
export const billingCurrency=(value:string|null|undefined,fallback:BillingCurrency='TRY'):BillingCurrency=>['TRY','USD','EUR'].includes(value??'')?value as BillingCurrency:fallback;
