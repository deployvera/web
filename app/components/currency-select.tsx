import type {BillingCurrency} from '../data/currency';
import {usePreferences} from '../i18n/context';
export default function CurrencySelect({value,onChange}:{value:BillingCurrency;onChange:(value:BillingCurrency)=>void}){
 const {pick}=usePreferences();const label=pick({tr:'Para birimi',en:'Currency',de:'Währung',fr:'Devise',zh:'货币'});
 return <label className="inline-flex items-center gap-2 text-xs text-fg-muted"><span>{label}</span><select aria-label={label} value={value} onChange={e=>onChange(e.target.value as BillingCurrency)} className="rounded-lg border border-line bg-bg px-3 py-2 text-sm text-fg"><option value="TRY">TRY ₺</option><option value="USD">USD $</option><option value="EUR">EUR €</option></select></label>
}
