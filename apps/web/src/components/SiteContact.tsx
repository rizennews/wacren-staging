import { apiGet } from '@/lib/api';
import { getDict, type Locale } from '@/lib/i18n';
import { ContactButton, type ContactData } from './ContactButton';

/** Reads the contact details from the admin settings; a failing settings call just hides the button. */
export async function SiteContact({ locale }: { locale: Locale }) {
  const s = await apiGet<{ contact?: ContactData }>('/settings', ['settings']).catch(() => null);
  if (!s?.contact) return null;
  return <ContactButton contact={s.contact} labels={getDict(locale).quick} />;
}
