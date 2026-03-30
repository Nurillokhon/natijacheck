import { ArrowLeftOutlined } from '@ant-design/icons';
import { Button, Grid, Steps } from 'antd';
import useRegistration from '../../hooks/useRegistration';
import { stepsConfig } from '../../constants/steps';
import Step1_PersonalInfo from './Step1_PersonalInfo';
import Step2_Certificates from './Step2_Certificates';
import Step3_Payment from './Step3_Payment';
import Step4_Success from './Step4_Success';
import './registrationSteps.css';

export default function RegistrationWizard(props: { onExit?: () => void }) {
  const {
    activeStep,
    demoMode,
    userData,
    pinfl,
    passportNumber,
    certificates,
    selectedCertificate,
    errors,
    isLoadingIdentity,
    isLoadingCertificates,
    isSubmittingPayment,
    readOnlyForStep,
    goToStep,
    verifyIdentityAndStore,
    loadCertificatesIfNeeded,
    continueFromStep1,
    selectCertificate,
    continueFromStep2,
    submitPaymentForSelected,
    resetWizard,
  } = useRegistration({ demoMode: true });

  const screens = Grid.useBreakpoint();
  const isMobile = !screens.md;

  const antdStepsItems = stepsConfig.map((s) => ({
    title: s.title,
    description: s.description,
    icon: s.icon,
  }));

  return (
    <div className="min-h-screen flex items-start sm:items-center justify-center bg-[#FFFFFF] px-4 py-6 sm:py-10">
      <div className="w-full max-w-[720px] border border-[#E1E1E1] bg-[#FFFFFF] rounded-lg p-4 sm:p-6 mx-auto">
        {props.onExit ? (
          <div className="mb-3 flex justify-start">
            <Button
              icon={<ArrowLeftOutlined />}
              onClick={props.onExit}
              style={{ borderColor: '#E1E1E1' }}
            >
              Orqaga
            </Button>
          </div>
        ) : null}

        <Steps
          current={activeStep}
          orientation={isMobile ? 'vertical' : 'horizontal'}
          size={isMobile ? 'small' : 'default'}
          items={antdStepsItems}
          onChange={(next) => goToStep(next)}
          className="registration-steps--creative"
          type={isMobile ? 'default' : 'panel'}
        />

        <div className="mt-6">
          {activeStep === 0 && (
            <Step1_PersonalInfo
              readOnly={readOnlyForStep(0)}
              pinfl={pinfl}
              passportNumber={passportNumber}
              userData={userData}
              isLoading={isLoadingIdentity}
              error={errors.verifyIdentity}
              onVerify={verifyIdentityAndStore}
              onContinue={continueFromStep1}
              continueDisabled={
                demoMode ? false : readOnlyForStep(0) || !userData
              }
            />
          )}

          {activeStep === 1 && (
            <Step2_Certificates
              readOnly={readOnlyForStep(1)}
              certificates={certificates}
              selectedCertificate={selectedCertificate}
              isLoading={isLoadingCertificates}
              error={errors.certificates}
              onLoad={loadCertificatesIfNeeded}
              onSelect={selectCertificate}
              onContinue={continueFromStep2}
              continueDisabled={
                demoMode
                  ? false
                  : readOnlyForStep(1) ||
                    !selectedCertificate ||
                    certificates.length === 0
              }
            />
          )}

          {activeStep === 2 && (
            <Step3_Payment
              readOnly={readOnlyForStep(2)}
              pinfl={pinfl}
              passportNumber={passportNumber}
              userData={userData}
              selectedCertificate={selectedCertificate}
              isLoading={isSubmittingPayment}
              error={errors.payment}
              onPay={submitPaymentForSelected}
              payDisabled={
                demoMode ? false : readOnlyForStep(2) || !userData || !selectedCertificate
              }
            />
          )}

          {activeStep === 3 && <Step4_Success onReset={resetWizard} />}
        </div>

      </div>
    </div>
  );
}

