import { useState } from 'react';
import RegistrationWizard from './components/RegistrationWizard';
import ResultPage from './components/ResultPage';
import StartPage from './components/StartPage';

export default function App() {
  const [view, setView] = useState<'start' | 'wizard' | 'result'>('start');

  if (view === 'wizard') {
    return <RegistrationWizard onExit={() => setView('start')} />;
  }

  if (view === 'result') {
    return <ResultPage onBack={() => setView('start')} />;
  }

  return (
    <StartPage
      onGoWizard={() => setView('wizard')}
      onGoResult={() => setView('result')}
    />
  );
}

