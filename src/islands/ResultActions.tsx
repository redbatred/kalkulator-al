/** @jsxImportSource preact */
import { useState } from 'preact/hooks';
import Icon from './Icon';

interface Props {
  text: string;
  shareTitle?: string;
  shareUrl?: string;
}

export default function ResultActions({ text, shareTitle = 'Rezultati', shareUrl }: Props) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  const share = async () => {
    const url = shareUrl ?? (typeof location !== 'undefined' ? location.href : '');
    if ((navigator as any).share) {
      try { await (navigator as any).share({ title: shareTitle, text, url }); return; } catch {}
    }
    copy();
  };

  return (
    <div class="grid grid-cols-3 gap-2 mt-5 print:hidden">
      <button type="button" onClick={copy} class="btn-ghost" aria-label="Kopjo rezultatin">
        <Icon name={copied ? 'check' : 'copy'} size={16} />
        <span>{copied ? 'U kopjua' : 'Kopjo'}</span>
      </button>
      <button type="button" onClick={share} class="btn-ghost" aria-label="Ndaj rezultatin">
        <Icon name="share" size={16} />
        <span>Ndaj</span>
      </button>
      <button type="button" onClick={() => window.print()} class="btn-ghost" aria-label="Printo">
        <Icon name="printer" size={16} />
        <span>Printo</span>
      </button>
    </div>
  );
}
