import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { HomePage } from '@/pages/HomePage';
import { OccasionsPage } from '@/pages/OccasionsPage';
import { OccasionDetailPage } from '@/pages/OccasionDetailPage';
import { AboutPage, ContactPage, FaqPage, HowItWorksPage } from '@/pages/InfoPages';
import { DataDeletionPage, NotFoundPage, PrivacyPage, TermsPage } from '@/pages/LegalPages';
import { CreatePage } from '@/pages/CreatePage';
import { PreviewPage } from '@/pages/PreviewPage';
import { RecipientGiftPage } from '@/pages/RecipientGiftPage';
import { AdminPage } from '@/pages/AdminPage';
import { AuthPage } from '@/pages/AuthPage';
import { MyGiftsPage } from '@/pages/MyGiftsPage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/occasions" element={<OccasionsPage />} />
        <Route path="/occasions/:slug" element={<OccasionDetailPage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/faq" element={<FaqPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/data-deletion" element={<DataDeletionPage />} />
        <Route path="/create" element={<CreatePage />} />
        <Route path="/create/:slug" element={<CreatePage />} />
        <Route path="/preview" element={<PreviewPage />} />
        <Route path="/preview/:draftId" element={<PreviewPage />} />
        <Route path="/s/:code" element={<RecipientGiftPage />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="/register" element={<AuthPage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/my-gifts" element={<MyGiftsPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
