import { STUDIO_SOCIAL_CONFIG } from '../data/residenceData';

const STORAGE_KEY = 'forma_studio_bookings_v1';

export function getStoredBookings() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStoredBookings(bookings) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function createBookingRecord(payload) {
  const existing = getStoredBookings();
  const num = 1001 + existing.length;
  const record = {
    id: `FRM-${num}`,
    createdAt: new Date().toISOString(),
    status: 'NEW',
    name: payload.name.trim(),
    email: payload.email.trim(),
    phone: (payload.phone || '').trim(),
    location: (payload.location || '').trim(),
    timeline: (payload.timeline || '').trim(),
    preferredDate: (payload.preferredDate || '').trim(),
    scope: payload.scope,
    notes: (payload.notes || '').trim(),
    internalNote: '',
  };
  const updated = [record, ...existing];
  saveStoredBookings(updated);
  return { record, bookings: updated };
}

export function updateBookingStatus(id, status) {
  const updated = getStoredBookings().map((b) => (b.id === id ? { ...b, status } : b));
  saveStoredBookings(updated);
  return updated;
}

export function updateBookingInternalNote(id, internalNote) {
  const updated = getStoredBookings().map((b) =>
    b.id === id ? { ...b, internalNote } : b
  );
  saveStoredBookings(updated);
  return updated;
}

export function createDemoBookings() {
  const existing = getStoredBookings();
  const demos = [
    {
      id: `FRM-${1001 + existing.length + 1}`,
      createdAt: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
      status: 'NEW',
      name: 'Kabir Singhania',
      email: 'kabir.singhania@atelier.in',
      phone: '+91 98201 44890',
      location: 'Worli Sea Face, Mumbai',
      timeline: 'Q4 2026 — 6 Months',
      preferredDate: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
      scope: 'FULL INTERIOR ARCHITECTURE',
      notes:
        '4,600 sq ft sea-facing duplex. Looking for exposed concrete finishes, rift white oak millwork, and warm linear cove lighting throughout.',
      internalNote: '',
    },
    {
      id: `FRM-${1001 + existing.length}`,
      createdAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
      status: 'CONTACTED',
      name: 'Ananya Deshmukh',
      email: 'ananya.d@gmail.com',
      phone: '+91 98112 77320',
      location: 'Jubilee Hills, Hyderabad',
      timeline: 'Immediate Start',
      preferredDate: new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10),
      scope: 'BESPOKE MILLWORK & STONE',
      notes:
        'Primary suite, walk-in travertine bath, and floating concrete staircase renovation.',
      internalNote: 'Shared Casa Forma material dossier on WhatsApp.',
    },
  ];
  const updated = [...demos, ...existing];
  saveStoredBookings(updated);
  return updated;
}

export function formatRelativeTime(isoString) {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(isoString).getTime()) / 1000));
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;
  return new Date(isoString).toLocaleDateString();
}

export function deleteBookingRecord(id) {
  const updated = getStoredBookings().filter((b) => b.id !== id);
  saveStoredBookings(updated);
  return updated;
}

export async function dispatchBookingEmailNotification(record) {
  const key = STUDIO_SOCIAL_CONFIG.web3formsAccessKey?.trim();
  if (!key) {
    return { sent: false, reason: 'no_access_key' };
  }

  try {
    const response = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        access_key: key,
        subject: `New FORMA Consultation Booking [${record.id}] — ${record.name}`,
        from_name: 'FORMA Interior Design Website',
        booking_id: record.id,
        client_name: record.name,
        client_email: record.email,
        client_phone: record.phone || 'Not provided',
        discipline: record.scope,
        site_location: record.location || 'Not provided',
        preferred_date: record.preferredDate || 'Flexible',
        timeline: record.timeline || 'Not specified',
        architectural_brief: record.notes || 'No extra notes',
      }),
    });
    const data = await response.json();
    return { sent: Boolean(data?.success), reason: data?.message || '' };
  } catch {
    return { sent: false, reason: 'network_error' };
  }
}

export function exportBookingsCsv(bookings) {
  const headers = [
    'Booking ID',
    'Date',
    'Status',
    'Name',
    'Email',
    'Phone',
    'Scope',
    'Location',
    'Preferred Date',
    'Timeline',
    'Brief',
  ];
  const escapeCell = (val) => `"${String(val || '').replace(/"/g, '""')}"`;
  const rows = bookings.map((b) =>
    [
      b.id,
      new Date(b.createdAt).toLocaleString(),
      b.status,
      b.name,
      b.email,
      b.phone,
      b.scope,
      b.location,
      b.preferredDate,
      b.timeline,
      b.notes,
    ]
      .map(escapeCell)
      .join(',')
  );

  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `forma-bookings-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
