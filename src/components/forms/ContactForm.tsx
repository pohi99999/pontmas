"use client";

import React, { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Send, CheckCircle2, Sparkles, AlertCircle } from 'lucide-react';
import Button from '@/components/ui/Button';
import { TOPICS } from '@/lib/contact';
import { FOUNDATION } from '@/lib/foundation';

// ?topic= preselects the subject, but only a value the server also accepts (SECURITY_AUDIT L-1)
const topicFrom = (t: string | null | undefined) => ((TOPICS as readonly string[]).includes(t ?? '') ? (t as string) : 'altalanos');

function ContactFormInner() {
  const searchParams = useSearchParams();
  const initialTopic = topicFrom(searchParams?.get('topic'));

  const [formData, setFormData] = useState({
    nev: '',
    email: '',
    telefon: '',
    tema: initialTopic,
    uzenet: '',
  });

  // A later ?topic= change (client-side navigation to another prefilled link) is adopted during
  // render, React's pattern for state derived from props, instead of a setState in an effect.
  const [seenTopic, setSeenTopic] = useState(initialTopic);
  if (seenTopic !== initialTopic) {
    setSeenTopic(initialTopic);
    setFormData(prev => ({ ...prev, tema: initialTopic }));
  }

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  // Honeypot: a field people never see. Bots fill it, and the server then sends nothing.
  const [honeypot, setHoneypot] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.nev || !formData.email || !formData.uzenet) {
      setErrorMsg('Kérjük, töltse ki az összes kötelező mezőt!');
      return;
    }

    setIsSubmitting(true);

    // Real send through /api/kapcsolat (src/lib/contact.ts). Success is shown ONLY when the server
    // answered { ok: true }, i.e. the mail service accepted the message; every other outcome is an error.
    try {
      const res = await fetch('/api/kapcsolat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, website: honeypot }),
      });
      const data = await res.json().catch(() => null);
      setIsSubmitting(false);
      if (res.ok && data?.ok === true) {
        setIsSuccess(true);
      } else if (res.status === 429) {
        setErrorMsg('Túl sok üzenet érkezett rövid idő alatt. Kérjük, próbálja újra néhány perc múlva.');
      } else if (res.status === 400) {
        setErrorMsg('Kérjük, ellenőrizze a megadott adatokat (név, e-mail cím, üzenet).');
      } else {
        setErrorMsg(`Az üzenetet most nem sikerült elküldeni. Kérjük, próbálja újra később, vagy hívjon minket: ${FOUNDATION.phone}.`);
      }
    } catch {
      setIsSubmitting(false);
      setErrorMsg(`Az üzenetet most nem sikerült elküldeni. Kérjük, próbálja újra később, vagy hívjon minket: ${FOUNDATION.phone}.`);
    }
  };

  if (isSuccess) {
    return (
      <div className="bg-emerald-50 border border-emerald-200/80 rounded-3xl p-8 sm:p-10 flex flex-col items-center justify-center text-center h-full min-h-[400px] shadow-sm">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mb-6">
          <CheckCircle2 size={36} />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Köszönjük megkeresését!</h2>
        <p className="text-slate-600 text-sm sm:text-base max-w-md mb-6 leading-relaxed">
          Üzenetét sikeresen megkaptuk. Alapítványunk munkatársai hamarosan felveszik Önnel a kapcsolatot a megadott elérhetőségeken.
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setIsSuccess(false);
            setFormData({ nev: '', email: '', telefon: '', tema: 'altalanos', uzenet: '' });
          }}
        >
          Új üzenet küldése
        </Button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 p-8 sm:p-10">
      <div className="flex items-center gap-2.5 mb-6 border-b border-slate-100 pb-4">
        <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
          <Sparkles size={20} />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900">Írjon nekünk üzenetet</h2>
          <p className="text-xs text-slate-500">Munkatársunk 1-2 munkanapon belül válaszol</p>
        </div>
      </div>

      {errorMsg && (
        <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
          <AlertCircle size={16} className="flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate={false}>
        <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: '1px', height: '1px', overflow: 'hidden' }}>
          <label htmlFor="website">Weboldal (hagyja üresen)</label>
          <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
        </div>
        <div>
          <label htmlFor="nev" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
            Teljes név <span className="text-red-700">*</span>
          </label>
          <input
            required
            type="text"
            id="nev"
            name="nev"
            value={formData.nev}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all text-sm text-slate-900 bg-slate-50/50"
            placeholder="Kovács Péter"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="email" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              E-mail cím <span className="text-red-700">*</span>
            </label>
            <input
              required
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all text-sm text-slate-900 bg-slate-50/50"
              placeholder="pelda@email.hu"
            />
          </div>

          <div>
            <label htmlFor="telefon" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Telefonszám (opcionális)
            </label>
            <input
              type="tel"
              id="telefon"
              name="telefon"
              value={formData.telefon}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all text-sm text-slate-900 bg-slate-50/50"
              placeholder="+36 30 123 4567"
            />
          </div>
        </div>

        <div>
          <label htmlFor="tema" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
            Üzenet témája
          </label>
          <select
            id="tema"
            name="tema"
            value={formData.tema}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all text-sm text-slate-900 bg-slate-50/50 cursor-pointer font-medium"
          >
            <option value="altalanos">Általános megkeresés / Kérdés</option>
            <option value="mentorszuloi-tanacsadas">Mentorszülői tanácsadás kérése</option>
            <option value="data-applikacio">DATA applikáció letöltési és használati segítség</option>
            <option value="szakkonyvtar">Szakkönyvtári kölcsönzés</option>
            <option value="intezmenyi-tanacsadas">Intézményi és iskolai integrációs tájékoztatás</option>
            <option value="szulo">Szülőklub-regisztráció és részvétel</option>
            <option value="rendezveny">Rendezvények és családi programok (Kék Séta, családi napok)</option>
            <option value="tabor">Nyári táborok</option>
            <option value="onkentes">Önkéntes segítőnek jelentkezem</option>
            <option value="tamogatas">Támogatás és céges adományozás</option>
          </select>
        </div>

        <div>
          <label htmlFor="uzenet" className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
            Üzenet szövege <span className="text-red-700">*</span>
          </label>
          <textarea
            required
            id="uzenet"
            name="uzenet"
            rows={4}
            value={formData.uzenet}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all text-sm text-slate-900 bg-slate-50/50 resize-none"
            placeholder="Miben segíthetünk? Kérjük, fejtse ki részletesen..."
          />
        </div>

        <div className="pt-2">
          <Button
            disabled={isSubmitting}
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            rightIcon={!isSubmitting ? <Send size={18} /> : undefined}
          >
            {isSubmitting ? 'Küldés folyamatban...' : 'Üzenet elküldése'}
          </Button>
          {/* T5: the form asks for a name, an e-mail address and a phone number, so it says where that is explained */}
          <p className="mt-3 text-sm text-slate-600 leading-relaxed">
            Az üzenetét csak a válaszhoz használjuk. Részletek az{' '}
            <Link href="/adatkezeles" className="font-semibold text-blue-700 underline underline-offset-4 hover:text-blue-900">adatkezelési tájékoztatóban</Link>.
          </p>
        </div>
      </form>
    </div>
  );
}

export default function ContactForm() {
  return (
    <Suspense fallback={<div className="bg-white rounded-3xl p-8 text-center text-slate-500">Űrlap betöltése...</div>}>
      <ContactFormInner />
    </Suspense>
  );
}
