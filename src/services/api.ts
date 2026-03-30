export type UserData = {
  fullName: string;
  birthDate: string;
  address: string;
};

export type CertificateStatus = 'success' | 'warning' | 'error';

export type Certificate = {
  id: string;
  name: string;
  issuedDate: string;
  expiryDate: string;
  status: CertificateStatus;
};

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const passportRegex = /^[A-Z]{2}\d{7}$/;
const pinflRegex = /^\d{14}$/;

function formatBirthDate(seed: string) {
  const year = 1980 + (Number(seed.slice(-2)) % 25);
  const month = 1 + (Number(seed.slice(-4, -2)) % 12);
  const day = 1 + (Number(seed.slice(-6, -4)) % 28);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${year}-${pad(month)}-${pad(day)}`;
}

function computeCertificateStatus(expiryDate: string): CertificateStatus {
  const now = new Date();
  const expiry = new Date(expiryDate + 'T00:00:00');

  if (expiry.getTime() < now.getTime()) return 'error';

  const sixMonthsMs = 6 * 30 * 24 * 60 * 60 * 1000;
  if (expiry.getTime() - now.getTime() < sixMonthsMs) return 'warning';

  return 'success';
}

export async function verifyIdentity(payload: {
  pinfl: string;
  passportNumber: string;
}): Promise<{ success: true; user: UserData }> {
  await sleep(900);

  const pinfl = payload.pinfl.trim();
  const passportNumber = payload.passportNumber.trim().toUpperCase();

  if (!pinflRegex.test(pinfl)) {
    throw new ApiError(400, 'PINFL noto\'g\'ri format');
  }
  if (!passportRegex.test(passportNumber)) {
    throw new ApiError(400, 'Pasport raqami noto\'g\'ri format');
  }

  // deterministic failures for demo
  if (pinfl === '00000000000000' || pinfl.endsWith('0')) {
    throw new ApiError(404, 'Ma\'lumotlar topilmadi');
  }

  if (pinfl.endsWith('9')) {
    throw new ApiError(500, 'Server xatosi');
  }

  const fullName = `Foydalanuvchi ${pinfl.slice(-4)} ${pinfl.slice(0, 2)} (Demo)`;
  const birthDate = formatBirthDate(pinfl);
  const address = `Toshkent shahar, ${10 + (Number(pinfl.slice(-3)) % 70)}-uy`;

  return {
    success: true,
    user: {
      fullName,
      birthDate,
      address,
    },
  };
}

export async function fetchCertificates(
  pinfl: string,
): Promise<{ certificates: Certificate[] }> {
  await sleep(650);

  const normalizedPinfl = pinfl.trim();

  if (!pinflRegex.test(normalizedPinfl)) {
    throw new ApiError(400, 'PINFL noto\'g\'ri format');
  }

  // empty list for demo
  if (normalizedPinfl.endsWith('1')) {
    return { certificates: [] };
  }

  if (normalizedPinfl.endsWith('9')) {
    throw new ApiError(500, 'Server xatosi');
  }

  const base = [
    {
      id: 'cert-1',
      name: 'Tibbiy sertifikat (Demo)',
      issuedDate: '2025-01-10',
      expiryDate: '2026-01-10',
    },
    {
      id: 'cert-2',
      name: 'Ta\'lim sertifikati (Demo)',
      issuedDate: '2024-11-01',
      expiryDate: '2025-11-01',
    },
    {
      id: 'cert-bad',
      name: 'Qo\'shimcha sertifikat (Demo)',
      issuedDate: '2025-02-01',
      expiryDate: '2027-02-01',
    },
  ];

  const certificates = base
    .slice(0, normalizedPinfl.endsWith('2') ? 1 : 2)
    .map((c) => ({
      ...c,
      status: computeCertificateStatus(c.expiryDate),
    }));

  return { certificates };
}

export async function submitPayment(payload: {
  pinfl: string;
  passportNumber: string;
  certificateId: string;
}): Promise<{ success: true }> {
  await sleep(1100);

  if (!pinflRegex.test(payload.pinfl.trim())) {
    throw new ApiError(400, 'PINFL noto\'g\'ri format');
  }
  if (!passportRegex.test(payload.passportNumber.trim().toUpperCase())) {
    throw new ApiError(400, 'Pasport raqami noto\'g\'ri format');
  }

  if (payload.certificateId === 'cert-bad') {
    throw new ApiError(400, 'To\'lov amalga oshirilmadi');
  }

  if (payload.certificateId === 'cert-error') {
    throw new ApiError(500, 'Server xatosi');
  }

  return { success: true };
}

function base64ToUint8Array(base64: string) {
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

// Tiny static PDF (mock). Displays "Result (Demo)".
const DEMO_PDF_BASE64 =
  'JVBERi0xLjQKJeLjz9MKMSAwIG9iago8PAovVHlwZSAvQ2F0YWxvZwovUGFnZXMgMiAwIFIKPj4KZW5kb2JqCjIgMCBvYmoKPDwKL1R5cGUgL1BhZ2VzCi9LaWRzIFszIDAgUl0KL0NvdW50IDEKPj4KZW5kb2JqCjMgMCBvYmoKPDwKL1R5cGUgL1BhZ2UKL1BhcmVudCAyIDAgUgovTWVkaWFCb3ggWzAgMCA2MTIgNzkyXQovQ29udGVudHMgNCAwIFIKL1Jlc291cmNlcyA8PAovRm9udCA8PAovRjEgNSAwIFIKPj4KPj4KPj4KZW5kb2JqCjQgMCBvYmoKPDwKL0xlbmd0aCAxMTUKPj4Kc3RyZWFtCkJUCi9GMSAyNCBUZgoxMDAgNzAwIFRkCihSZXN1bHQgKERlbW8pKSBUagpFVAplbmRzdHJlYW0KZW5kb2JqCjUgMCBvYmoKPDwKL1R5cGUgL0ZvbnQKL1N1YnR5cGUgL1R5cGUxCi9CYXNlRm9udCAvSGVsdmV0aWNhCj4+CmVuZG9iagp4cmVmCjAgNgowMDAwMDAwMDAwIDY1NTM1IGYgCjAwMDAwMDAwMTUgMDAwMDAgbiAKMDAwMDAwMDA2NSAwMDAwMCBuIAowMDAwMDAwMTI3IDAwMDAwIG4gCjAwMDAwMDAyNzEgMDAwMDAgbiAKMDAwMDAwMDQzNiAwMDAwMCBuIAp0cmFpbGVyCjw8Ci9TaXplIDYKL1Jvb3QgMSAwIFIKPj4Kc3RhcnR4cmVmCjUyMgolJUVPRgo=';

export async function fetchResultPdf(pinfl: string): Promise<Blob> {
  await sleep(700);

  const normalizedPinfl = pinfl.trim();
  if (!pinflRegex.test(normalizedPinfl)) {
    throw new ApiError(400, "PINFL noto'g'ri format");
  }

  // Demo: PDF faqat "shu userga tegishli" bo'lganda chiqadi.
  // Hozircha bitta PINFL uchun mavjud qilib qo'yamiz.
  if (normalizedPinfl !== '12345678901234') {
    throw new ApiError(404, 'Natija topilmadi');
  }

  const bytes = base64ToUint8Array(DEMO_PDF_BASE64);
  return new Blob([bytes], { type: 'application/pdf' });
}

