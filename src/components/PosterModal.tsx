import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  InvitationContent,
  Language,
  ORIGINAL_POSTER_BACK_URL,
  ORIGINAL_POSTER_URL,
} from '../data/invitationData';

interface PosterModalProps {
  open: boolean;
  language: Language;
  content: InvitationContent;
  onClose: () => void;
}

export function PosterModal({ open, language, content, onClose }: PosterModalProps) {
  const [side, setSide] = useState<'front' | 'back'>('front');
  const isTe = language === 'te';

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  useEffect(() => {
    if (open) setSide('front');
  }, [open]);

  if (!open) return null;

  const isFront = side === 'front';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={content.posterModal.title}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040910]/86 backdrop-blur-md p-4 sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[92svh] w-full max-w-2xl flex-col rounded-2xl border border-[#c9a96e]/30 bg-[#08131f] overflow-hidden shadow-2xl"
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#c9a96e]/18 px-5 py-3.5">
          <h3
            className={`${
              isTe ? 'font-te-display text-base sm:text-lg' : 'font-en-display text-xl'
            } text-[#f4efe6] truncate`}
          >
            {content.posterModal.title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={content.actions.closePoster}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#c9a96e]/30 text-[#f4efe6] hover:border-[#c9a96e] hover:bg-[#0c222b] transition-colors shrink-0 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Front / Back pamphlet toggle */}
        <div className="flex items-center justify-center gap-2 border-b border-[#c9a96e]/14 bg-[#07111c] px-4 py-2.5">
          <button
            type="button"
            onClick={() => setSide('front')}
            className={`rounded-full px-4 py-1.5 text-xs sm:text-sm transition-colors cursor-pointer ${
              isTe ? 'font-te-body' : 'font-en-body'
            } ${
              isFront
                ? 'bg-[#c9a96e] text-[#060e18] font-semibold'
                : 'border border-[#c9a96e]/30 text-[#dcd4c6] hover:border-[#c9a96e]'
            }`}
          >
            {content.posterModal.frontSide}
          </button>
          <button
            type="button"
            onClick={() => setSide('back')}
            className={`rounded-full px-4 py-1.5 text-xs sm:text-sm transition-colors cursor-pointer ${
              isTe ? 'font-te-body' : 'font-en-body'
            } ${
              !isFront
                ? 'bg-[#c9a96e] text-[#060e18] font-semibold'
                : 'border border-[#c9a96e]/30 text-[#dcd4c6] hover:border-[#c9a96e]'
            }`}
          >
            {content.posterModal.backSide}
          </button>
        </div>

        <div className="overflow-y-auto bg-[#0a1420] p-4 sm:p-6 flex flex-col items-center">
          <img
            src={isFront ? ORIGINAL_POSTER_URL : ORIGINAL_POSTER_BACK_URL}
            alt={isFront ? content.posterModal.alt : content.posterModal.altBack}
            referrerPolicy="no-referrer"
            className="w-full max-w-md rounded-lg bg-white shadow-xl"
          />
          <p
            className={`mt-4 text-center text-xs sm:text-sm text-[#b7c2c4] ${
              isTe ? 'font-te-body' : 'font-en-body'
            }`}
          >
            {content.posterModal.caption}
          </p>
        </div>
      </div>
    </div>
  );
}
