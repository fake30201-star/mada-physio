// بيانات المركز: القيم الافتراضية من seed.js، وأي تعديل من لوحة التحكم (الإعدادات) بياخد الأولوية.
import { CLINIC as DEFAULTS } from './seed.js'
import { store } from './store/index.js'
import { useAsync } from './useAsync.js'

export function displayPhone(phone) {
  const digits = String(phone || '').replace(/[^\d]/g, '')
  if (digits.length === 11) return `${digits.slice(0, 3)} ${digits.slice(3, 7)} ${digits.slice(7)}`
  return digits
}

export function useClinic() {
  const { data } = useAsync(() => store.getSettings())
  const phone = data?.phone || DEFAULTS.phone
  return {
    ...DEFAULTS,
    phone,
    phoneDisplay: displayPhone(phone),
    whatsapp: data?.whatsapp || DEFAULTS.whatsapp,
    address: data?.address || DEFAULTS.address,
  }
}
