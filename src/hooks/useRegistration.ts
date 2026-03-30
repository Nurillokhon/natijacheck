/** @format */

import { useCallback, useMemo, useState } from "react";
import {
  fetchCertificates,
  submitPayment,
  verifyIdentity,
  type Certificate,
  type UserData,
} from "../services/api";

type StepErrors = {
  verifyIdentity?: string;
  certificates?: string;
  payment?: string;
};

type UseRegistrationOptions = {
  demoMode?: boolean;
};

const DEMO_PINFL = "12345678901234";
const DEMO_PASSPORT = "AA1234567";
const DEMO_USER_DATA: UserData = {
  fullName: "Telba Telbayev (Demo)",
  birthDate: "1990-01-01",
  address: "Toshkent shahar, Demo ko'chasi",
};

const DEMO_FALLBACK_CERT: Certificate = {
  id: "cert-1",
  name: "Tibbiy sertifikat (Demo)",
  issuedDate: "2025-01-10",
  expiryDate: "2026-01-10",
  status: "success",
};

export default function useRegistration(options: UseRegistrationOptions = {}) {
  // Demo mode: UI ni tez ko'rib chiqish uchun bosqich gating'ini yumshatadi.
  const demoMode = options.demoMode ?? true;

  const [activeStep, setActiveStep] = useState<number>(0);
  const [furthestStep, setFurthestStep] = useState<number>(0);

  const [pinfl, setPinfl] = useState<string>("");
  const [passportNumber, setPassportNumber] = useState<string>("");

  const [userData, setUserData] = useState<UserData | null>(null);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [selectedCertificate, setSelectedCertificate] =
    useState<Certificate | null>(null);

  const [isLoadingIdentity, setIsLoadingIdentity] = useState(false);
  const [isLoadingCertificates, setIsLoadingCertificates] = useState(false);
  const [isSubmittingPayment, setIsSubmittingPayment] = useState(false);

  const [errors, setErrors] = useState<StepErrors>({});

  const readOnlyForStep = useCallback(
    (stepIndex: number) => {
      if (demoMode) return false;
      return stepIndex < furthestStep;
    },
    [demoMode, furthestStep],
  );

  const canNavigateTo = useCallback(
    (stepIndex: number) => {
      if (demoMode) return true;
      return stepIndex <= furthestStep;
    },
    [demoMode, furthestStep],
  );

  const goToStep = useCallback(
    (stepIndex: number) => {
      if (!canNavigateTo(stepIndex)) return;
      setActiveStep(stepIndex);
    },
    [canNavigateTo],
  );

  const verifyIdentityAndStore = useCallback(
    async (payload: { pinfl: string; passportNumber: string }) => {
      setIsLoadingIdentity(true);
      setErrors({});

      const normalizedPassport = payload.passportNumber.trim().toUpperCase();
      const normalizedPinfl = payload.pinfl.trim();

      setPinfl(normalizedPinfl);
      setPassportNumber(normalizedPassport);
      setUserData(null);

      try {
        const res = await verifyIdentity({
          pinfl: normalizedPinfl,
          passportNumber: normalizedPassport,
        });
        setUserData(res.user);
      } catch (e) {
        setUserData(null);
        setErrors((prev) => ({
          ...prev,
          verifyIdentity:
            e instanceof Error ? e.message : "Ma'lumotlar topilmadi",
        }));
      } finally {
        setIsLoadingIdentity(false);
      }
    },
    [],
  );

  const loadCertificatesIfNeeded = useCallback(async () => {
    const pinflToUse = pinfl || (demoMode ? DEMO_PINFL : "");
    if (!pinflToUse) return;
    if (certificates.length > 0) return;
    setIsLoadingCertificates(true);
    setErrors((prev) => ({ ...prev, certificates: undefined }));

    try {
      // Demo rejimda PINFL bo'lmasa ham sertifikatlarni ko'rsatish uchun dummy pinfl ishlatiladi.
      if (demoMode && !pinfl) setPinfl(pinflToUse);

      const res = await fetchCertificates(pinflToUse);
      setCertificates(res.certificates);
      setSelectedCertificate(null);
    } catch (e) {
      setCertificates([]);
      setSelectedCertificate(null);
      setErrors((prev) => ({
        ...prev,
        certificates: e instanceof Error ? e.message : "Ma'lumot topilmadi",
      }));
    } finally {
      setIsLoadingCertificates(false);
    }
  }, [certificates.length, demoMode, pinfl]);

  const continueFromStep1 = useCallback(() => {
    if (!demoMode && !userData) return;

    if (demoMode) {
      if (!pinfl) setPinfl(DEMO_PINFL);
      if (!passportNumber) setPassportNumber(DEMO_PASSPORT);
      if (!userData) {
        setUserData(DEMO_USER_DATA);
      }
    }

    setFurthestStep((prev) => Math.max(prev, 1));
    setActiveStep(1);
  }, [demoMode, passportNumber, pinfl, userData]);

  const selectCertificate = useCallback(
    (certificateId: string) => {
      const found = certificates.find((c) => c.id === certificateId) ?? null;
      setSelectedCertificate(found);
    },
    [certificates],
  );

  const continueFromStep2 = useCallback(() => {
    if (!demoMode && !selectedCertificate) return;

    if (demoMode) {
      if (!selectedCertificate) {
        const fallback: Certificate = certificates[0] ?? DEMO_FALLBACK_CERT;
        setSelectedCertificate(fallback);
      }
    }

    setFurthestStep((prev) => Math.max(prev, 2));
    setActiveStep(2);
  }, [certificates, demoMode, selectedCertificate]);

  const submitPaymentForSelected = useCallback(async () => {
    if (!demoMode) {
      if (!pinfl || !passportNumber || !selectedCertificate) return;
    }

    setIsSubmittingPayment(true);
    setErrors((prev) => ({ ...prev, payment: undefined }));

    try {
      if (demoMode) {
        // Demo rejimda haqiqiy API chaqirilmaydi.
        if (!pinfl) setPinfl(DEMO_PINFL);
        if (!passportNumber) setPassportNumber(DEMO_PASSPORT);
        if (!userData) {
          setUserData(DEMO_USER_DATA);
        }
        if (!selectedCertificate) {
          const fallback: Certificate = certificates[0] ?? DEMO_FALLBACK_CERT;
          setSelectedCertificate(fallback);
        }

        setFurthestStep((prev) => Math.max(prev, 3));
        setActiveStep(3);
        return;
      }

      await submitPayment({
        pinfl,
        passportNumber,
        certificateId: selectedCertificate!.id,
      });
      setFurthestStep((prev) => Math.max(prev, 3));
      setActiveStep(3);
    } catch (e) {
      setErrors((prev) => ({
        ...prev,
        payment: e instanceof Error ? e.message : "To'lov amalga oshirilmadi",
      }));
    } finally {
      setIsSubmittingPayment(false);
    }
  }, [
    certificates,
    demoMode,
    passportNumber,
    pinfl,
    selectedCertificate,
    userData,
  ]);

  const resetWizard = useCallback(() => {
    setActiveStep(0);
    setFurthestStep(0);
    setPinfl("");
    setPassportNumber("");
    setUserData(null);
    setCertificates([]);
    setSelectedCertificate(null);
    setErrors({});
    setIsLoadingIdentity(false);
    setIsLoadingCertificates(false);
    setIsSubmittingPayment(false);
  }, []);

  const stepMeta = useMemo(() => {
    return {
      readOnlyForStep,
      canNavigateTo,
    };
  }, [canNavigateTo, readOnlyForStep]);

  return {
    demoMode,
    // navigation state
    activeStep,
    furthestStep,

    // data state
    pinfl,
    passportNumber,
    userData,
    certificates,
    selectedCertificate,
    errors,

    // loading
    isLoadingIdentity,
    isLoadingCertificates,
    isSubmittingPayment,

    // methods
    readOnlyForStep,
    goToStep,
    verifyIdentityAndStore,
    loadCertificatesIfNeeded,
    continueFromStep1,
    selectCertificate,
    continueFromStep2,
    submitPaymentForSelected,
    resetWizard,
    stepMeta,
  };
}
