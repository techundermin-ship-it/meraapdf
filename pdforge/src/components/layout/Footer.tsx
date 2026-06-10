import { Shield, Heart } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';

export function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="border-t border-[var(--border)] py-6 sm:py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-6 text-sm text-[var(--text-secondary)]">
            <span className="flex items-center gap-1.5">
              <Shield size={14} className="text-emerald-400" />
              {t('footer.privacy')}
            </span>
            <span>&middot;</span>
            <span>{t('footer.free')}</span>
            <span>&middot;</span>
            <span>{t('footer.openSource')}</span>
          </div>

          <div className="flex items-center gap-1 text-xs text-[var(--text-secondary)]">
            <span>{t('footer.builtWith')}</span>
            <Heart size={12} className="text-red-400 fill-red-400" />
            <span>{t('footer.byPDForge')}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
