import { FormEvent, useState } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageCircle,
  Send,
  CheckCircle2,
} from 'lucide-react';
import { RestaurantSettings } from '../types/restaurant';
import { submitContactInquiry } from '../services/api';

interface ContactPageProps {
  settings: RestaurantSettings;
  onNotify: (
    type: 'success' | 'error' | 'info',
    title: string,
    message?: string
  ) => void;
}

export function ContactPage({ settings, onNotify }: ContactPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const whatsappHref = `https://wa.me/${settings.WhatsApp_Number.replace(
    /\D/g,
    ''
  )}?text=${encodeURIComponent(
    'Hello Royal Taste! I would like to connect with your restaurant team.'
  )}`;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await submitContactInquiry({ name, email, mobile, subject, message });
      setSubmitted(true);
      setName('');
      setEmail('');
      setMobile('');
      setSubject('');
      setMessage('');
      onNotify(
        'success',
        'Message Sent',
        'Our hospitality manager will respond shortly.'
      );
    } catch (err) {
      onNotify(
        'error',
        'Submission Error',
        err instanceof Error ? err.message : 'Unable to send message.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF8E7] text-[#151515]">
      <section className="border-b border-[#402819] bg-[#151515] py-12 text-[#FFF8E7]">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold text-[#D4A017]">
            Hospitality &amp; Reservations
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold sm:text-5xl">
            Contact ROYAL TASTE
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[#FFF8E7]/80 sm:text-base">
            Reach us for private dining bookings, corporate catering, feedback,
            or live order support. Contact details below can be customized
            anytime from Admin Settings.
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-[1400px] gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Contact Details & Map Placeholder */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-[#402819]/15 bg-white p-6">
            <h2 className="font-display text-2xl font-bold">
              Restaurant Information
            </h2>
            <p className="mt-1 text-xs text-[#402819]/70">
              Editable placeholder details managed via Restaurant_Settings
            </p>

            <ul className="mt-6 space-y-4 text-sm text-[#402819]">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#D4A017]" />
                <div>
                  <p className="font-semibold text-[#151515]">Address</p>
                  <p>{settings.Address}</p>
                  <p>{settings.City_Pincode}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#D4A017]" />
                <div>
                  <p className="font-semibold text-[#151515]">Phone</p>
                  <p className="font-mono">{settings.Phone}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#D4A017]" />
                <div>
                  <p className="font-semibold text-[#151515]">Email</p>
                  <p>{settings.Email}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#D4A017]" />
                <div>
                  <p className="font-semibold text-[#151515]">Opening Hours</p>
                  <p>{settings.Opening_Hours}</p>
                </div>
              </li>
            </ul>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#151515] px-5 py-2.5 text-sm font-semibold text-[#D4A017] transition-colors hover:bg-[#402819]"
            >
              <MessageCircle className="h-4 w-4" />
              Chat on WhatsApp
            </a>
          </div>

          {/* Google Maps Embed Placeholder Section */}
          <div className="overflow-hidden rounded-2xl border border-[#402819]/20 bg-[#151515] text-[#FFF8E7]">
            <div className="relative flex h-56 flex-col items-center justify-center bg-gradient-to-br from-[#231914] via-[#151515] to-[#2B1B12] p-6 text-center">
              <MapPin className="h-9 w-9 text-[#D4A017]" />
              <p className="mt-3 font-display text-lg font-bold">
                Google Maps Location Placeholder
              </p>
              <p className="mt-1 max-w-xs text-xs text-[#FFF8E7]/75">
                {settings.Address}, {settings.City_Pincode}
              </p>
              <p className="mt-2 font-mono text-[11px] text-[#D4A017]">
                {settings.Google_Maps_Embed_Note}
              </p>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-[#402819]/15 bg-white p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold">
              Send Us a Message
            </h2>
            <p className="mt-1 text-sm text-[#402819]/80">
              Inquiries are stored in the Contact_Messages sheet for our
              management team.
            </p>

            {submitted && (
              <div className="mt-5 flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                <span>
                  Thank you! Your inquiry has been recorded in Contact_Messages.
                </span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#402819]">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className="mt-1.5 w-full rounded-lg border border-[#402819]/25 px-3.5 py-2.5 text-sm focus:border-[#D4A017] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#402819]">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="+91 98000 00000"
                    className="mt-1.5 w-full rounded-lg border border-[#402819]/25 px-3.5 py-2.5 text-sm focus:border-[#D4A017] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#402819]">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1.5 w-full rounded-lg border border-[#402819]/25 px-3.5 py-2.5 text-sm focus:border-[#D4A017] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#402819]">
                    Subject *
                  </label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Catering, Table Inquiry, Feedback"
                    className="mt-1.5 w-full rounded-lg border border-[#402819]/25 px-3.5 py-2.5 text-sm focus:border-[#D4A017] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#402819]">
                  Message *
                </label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can our team assist you?"
                  className="mt-1.5 w-full rounded-lg border border-[#402819]/25 px-3.5 py-2.5 text-sm focus:border-[#D4A017] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#D4A017] px-7 py-3 text-sm font-bold text-[#151515] hover:bg-[#E2B128] disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
