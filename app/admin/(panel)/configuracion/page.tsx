import SettingsForm from '@/components/admin/SettingsForm';
import { requireAdminPage } from '@/lib/auth';
import { getSettings } from '@/lib/store';

export default async function SettingsPage() {
  await requireAdminPage();

  return (
    <>
      <h1 className="text-4xl">Configuración</h1>
      <SettingsForm settings={await getSettings()} />
    </>
  );
}
