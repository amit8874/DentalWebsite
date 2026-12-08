import React from 'react';
import { CheckCircle, Home, CalendarPlus, MessageCircle, MailCheck } from 'lucide-react';
import { useSiteData } from '../context/SiteDataContext';
import { readLastBooking } from '../utils/bookingStorage';

export default function ThankYouPage({ bookingData = null, onBackToHome, onBookAnother }) {
  const { siteConfig } = useSiteData();
  const booking = bookingData || readLastBooking();

  const headerCfg = siteConfig?.header || {};
  const footerCfg = siteConfig?.footer || {};
  const waNum = siteConfig?.floatingWhatsApp?.whatsappNumber || '919208430808';

  const clinicTitle = headerCfg.clinicTitle || "Dr. Aditi's";
  const clinicSubtitle = headerCfg.clinicSubtitle || 'Dental & Maxillofacial Clinic';
  const clinicLogo = headerCfg.logo || '/assets/clinic-logo.png';
  const clinicPhone = footerCfg.phoneDisplay || '+91 92084 30808';

  const waMessage = encodeURIComponent("Hello Dr. Aditi's Clinic, I would like to check my appointment request.");
  const waConfirmUrl = `https://wa.me/${waNum}?text=${waMessage}`;

  return (
    <main
      className="thank-you-standalone"
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2.5rem 1.25rem',
        backgroundColor: 'var(--bg-secondary)'
      }}
    >
      <div className="container" style={{ maxWidth: '760px', width: '100%' }}>
        <div className="booking-card animate-fade-in" style={{ margin: '0 auto' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.75rem',
              marginBottom: '1.75rem',
              paddingBottom: '1.25rem',
              borderBottom: '1px solid var(--border-color)'
            }}
          >
            {clinicLogo && (
              <img
                src={clinicLogo}
                alt={clinicTitle}
                style={{ width: '44px', height: '44px', objectFit: 'contain', borderRadius: '8px' }}
              />
            )}
            <div style={{ textAlign: 'left' }}>
              <div
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontWeight: 700,
                  fontSize: '1.15rem',
                  color: 'var(--text-main)',
                  lineHeight: 1.2
                }}
              >
                {clinicTitle}
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{clinicSubtitle}</div>
            </div>
          </div>

          <div className="success-container" style={{ paddingTop: '0.25rem' }}>
            <div className="success-icon-wrapper">
              <CheckCircle size={64} className="success-icon-svg" />
            </div>

            <h1 className="success-title">
              {booking?.name ? `Thank You, ${booking.name}!` : 'Thank You!'}
            </h1>

            {booking ? (
              <p className="success-desc">
                Your request for a <strong>{booking.serviceLabel}</strong> consultation on{' '}
                <strong>{booking.preferredDate}</strong> during the{' '}
                <strong>{booking.timeSlotLabel || booking.timeSlot}</strong> slot has been received.
              </p>
            ) : (
              <p className="success-desc">
                This page displays the details of a request submitted in this tab. Use the link below to return to the appointment form.
              </p>
            )}

            {booking?.email && (
              <p
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  fontSize: '0.92rem',
                  color: 'var(--accent-teal)',
                  backgroundColor: 'var(--accent-teal-light)',
                  padding: '0.5rem 1rem',
                  borderRadius: '999px',
                  marginBottom: '1.75rem'
                }}
              >
                <MailCheck size={16} />
                <span>
                  {booking.emailSentToPatient
                    ? `Request receipt sent to ${booking.email}`
                    : `Details recorded for ${booking.email}`}
                </span>
              </p>
            )}

            {booking && <div className="success-next-steps">
              <h4>What happens next?</h4>
              <ol className="steps-list">
                <li>
                  Your request is saved in Dr. Aditi&apos;s clinic desk inbox and emailed directly to the
                  doctor.
                </li>
                <li>
                  {booking?.phone ? (
                    <>
                      Our coordinator will call you at <strong>{booking.phone}</strong> to confirm your
                      exact timing.
                    </>
                  ) : (
                    'Our coordinator will call you shortly to confirm your exact appointment timing.'
                  )}
                </li>
                <li>
                  For urgent assistance, call us at <strong>{clinicPhone}</strong> or send a quick
                  WhatsApp confirmation below.
                </li>
              </ol>
            </div>}

            <div className="success-actions" style={{ flexWrap: 'wrap', gap: '0.8rem' }}>
              <button type="button" onClick={onBackToHome} className="btn btn-primary">
                <Home size={16} />
                <span>Back to Home</span>
              </button>

              <button type="button" onClick={onBookAnother} className="btn btn-outline-gold">
                <CalendarPlus size={16} />
                <span>Book Another Appointment</span>
              </button>

              <a
                href={waConfirmUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
              >
                <MessageCircle size={16} />
                <span>Notify via WhatsApp</span>
              </a>

            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
