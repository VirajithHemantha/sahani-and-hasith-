import React, { useEffect, useState } from 'react';
import { Link2, Copy, Check, MessageSquareText } from 'lucide-react';
import { PREFIX_OPTIONS, PrefixKey, buildGuestUrl, formatDisplayName, guestGreeting } from './guestLink';
import { INVITATION } from './wedding';

const buildMessage = (displayName: string, link: string) =>
  `${guestGreeting(displayName)} ❤️

With joyful hearts, we warmly invite you to celebrate one of the most special days of our lives as we begin our journey together.

Please view our wedding invitation and all the event details through the link below 🌐:

${link}

Your presence would truly mean the world to us, and we would be honored to celebrate this beautiful moment together.

With love,
❤️ ${INVITATION.couple.groom} & ${INVITATION.couple.bride}`;

type Generated = { displayName: string; link: string; message: string };

export default function Admin() {
  const [prefix, setPrefix] = useState<PrefixKey>('mr');
  const [guestName, setGuestName] = useState('');
  const [generated, setGenerated] = useState<Generated | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2000);
    return () => clearTimeout(timer);
  }, [toast]);

  // Editing the form after generating makes the old link stale, so copying waits for a new Generate.
  const updatePrefix = (value: PrefixKey) => {
    setPrefix(value);
    setGenerated(null);
  };
  const updateName = (value: string) => {
    setGuestName(value);
    setGenerated(null);
  };

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;

    const displayName = formatDisplayName(prefix, guestName);
    const link = buildGuestUrl(window.location.origin, prefix, guestName);
    setGenerated({ displayName, link, message: buildMessage(displayName, link) });
  };

  const handleCopy = async (kind: 'link' | 'message') => {
    if (!generated) return;
    try {
      await navigator.clipboard.writeText(kind === 'link' ? generated.link : generated.message);
      setToast(kind === 'link' ? 'Link copied!' : 'Message copied!');
    } catch {
      setToast('Copy failed. Please copy manually.');
    }
  };

  const fieldClass =
    'w-full rounded-[10px] border border-[#b98a2f]/45 bg-[#fcf8ee] px-4 py-3 text-[#5a4a33] placeholder:text-[#b9a888] focus:border-[#8c6420] focus:outline-none focus:ring-1 focus:ring-[#b98a2f]/40 transition-colors';
  const labelClass = 'text-[0.9rem] font-semibold text-[#8c6420]';
  const copyButtonClass =
    'inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-40';

  return (
    <div
      className="h-[100dvh] overflow-y-auto px-4 py-12"
      style={{ background: 'rgba(237, 223, 184, 0.4)', fontFamily: "'Abhaya Libre', Georgia, serif" }}
    >
      <div className="mx-auto max-w-xl rounded-[28px] bg-gradient-to-b from-[#e7cf8c] via-[#b98a2f] to-[#8c6420] p-[1.5px] shadow-[0_40px_80px_-40px_rgba(120,86,30,0.6)]">
        <div className="rounded-[26.5px] bg-[#fcf8ee] p-6 md:p-10">
          <h1
            className="flex items-center justify-center gap-2 text-sm font-semibold uppercase tracking-[0.34em] text-[#8c6420]"
            style={{ fontFamily: "'Montserrat', Arial, sans-serif" }}
          >
            <Link2 className="h-5 w-5 text-[#b98a2f]" />
            Invitation Link Generator
          </h1>
          <p className="mt-2 mb-8 text-center text-[#8a7a60]">
            {INVITATION.couple.bride} &amp; {INVITATION.couple.groom}
          </p>

          <form onSubmit={handleGenerate} className="space-y-5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="prefix" className={labelClass}>
                Select Prefix
              </label>
              <select
                id="prefix"
                value={prefix}
                onChange={(e) => updatePrefix(e.target.value as PrefixKey)}
                className={fieldClass}
              >
                {PREFIX_OPTIONS.map((option) => (
                  <option key={option.key} value={option.key}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="guest-name" className={labelClass}>
                Guest Name
              </label>
              <input
                id="guest-name"
                type="text"
                placeholder="e.g. Sanjaya"
                value={guestName}
                onChange={(e) => updateName(e.target.value)}
                className={fieldClass}
                required
              />
            </div>

            {guestName.trim() && (
              <p className="rounded-xl bg-[#b98a2f]/[0.08] px-4 py-3 text-center text-[#6b5a40]">
                Greeting preview:{' '}
                <span className="font-bold text-[#8c6420]">
                  {guestGreeting(formatDisplayName(prefix, guestName))} ❤️
                </span>
              </p>
            )}

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-gradient-to-br from-[#b98a2f] to-[#8c6420] py-4 text-[1.02rem] font-bold text-[#fdf8ec] shadow-[0_14px_30px_-12px_rgba(120,86,30,0.6)] transition-transform duration-200 hover:-translate-y-0.5 active:scale-95"
            >
              <MessageSquareText className="h-4 w-4" />
              Generate Link
            </button>
          </form>

          <div className="mt-8 space-y-4">
            {generated && (
              <>
                <div className="flex flex-col gap-1.5">
                  <span className={labelClass}>Generated Link</span>
                  <a
                    href={generated.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="break-all rounded-xl border border-[#b98a2f]/35 bg-white/70 px-4 py-3 text-[#8c6420] underline underline-offset-4"
                  >
                    {generated.link}
                  </a>
                </div>

                <div className="flex flex-col gap-1.5">
                  <span className={labelClass}>Message Preview</span>
                  <pre
                    className="whitespace-pre-wrap break-words rounded-2xl border border-[#b98a2f]/35 bg-white/70 p-5 text-[0.95rem] leading-[1.8] text-[#5a4a33]"
                    style={{ fontFamily: 'inherit' }}
                  >
                    {generated.message}
                  </pre>
                </div>
              </>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                disabled={!generated}
                onClick={() => handleCopy('link')}
                className={`${copyButtonClass} border border-[#b98a2f]/50 text-[#8c6420] enabled:hover:bg-[#b98a2f]/10`}
              >
                <Copy className="h-4 w-4" />
                Copy Link Only
              </button>
              <button
                type="button"
                disabled={!generated}
                onClick={() => handleCopy('message')}
                className={`${copyButtonClass} bg-gradient-to-br from-[#b98a2f] to-[#8c6420] text-[#fdf8ec] shadow-[0_10px_20px_-12px_rgba(120,86,30,0.7)] enabled:hover:-translate-y-0.5`}
              >
                <Copy className="h-4 w-4" />
                Copy Full Message
              </button>
            </div>
          </div>
        </div>
      </div>

      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-50 inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#3a2a14] px-5 py-2.5 text-sm font-semibold text-[#f3dfa6] shadow-lg"
        >
          <Check className="h-4 w-4" />
          {toast}
        </div>
      )}
    </div>
  );
}
