import { useNavigate, useParams } from 'react-router-dom';
import { MainLayout } from '@/layouts/MainLayout';
import { PreviewViewport } from '@/creator/PreviewViewport';
import { getDraftById, listLocalDrafts } from '@/services/giftService';
import { createDefaultGiftPayload } from '@/data/occasions';

export function PreviewPage() {
  const { draftId } = useParams<{ draftId?: string }>();
  const navigate = useNavigate();

  const draft =
    (draftId ? getDraftById(draftId) : null) ??
    listLocalDrafts()[0] ??
    createDefaultGiftPayload('birthday');

  return (
    <MainLayout>
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <PreviewViewport
          gift={draft}
          onBackToEditor={() => navigate(`/create/${draft.occasion}`)}
        />
      </section>
    </MainLayout>
  );
}
