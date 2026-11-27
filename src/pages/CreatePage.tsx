import { MainLayout } from '@/layouts/MainLayout';
import { CreatorWizard } from '@/creator/CreatorWizard';

export function CreatePage() {
  return (
    <MainLayout>
      <CreatorWizard />
    </MainLayout>
  );
}
