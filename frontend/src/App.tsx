import { useState } from 'react';
import { ProgressOverlay } from '@/components/ProgressOverlay';
import { DevMockToggle } from '@/dev/DevMockToggle';
import { MOCK_RIOT_IDS, MOCK_TEAM_RESULTS } from '@/dev/mockData';
import { InputScreen } from '@/screens/InputScreen';
import { ResultScreen } from '@/screens/ResultScreen';
import type { TeamResult } from '@/types/api';

const MOCK_PROGRESS_DURATION_MS = 1600;

type Phase = 'input' | 'result';

function App() {
  const [phase, setPhase] = useState<Phase>('input');
  const [results, setResults] = useState<TeamResult[]>([]);
  const [resultIndex, setResultIndex] = useState(0);
  const [mockLoading, setMockLoading] = useState(false);

  const handleResult = (teamResults: TeamResult[]) => {
    setResults(teamResults);
    setResultIndex(0);
    setPhase('result');
  };

  const handleCycle = () => {
    setResultIndex((i) => (i + 1) % results.length);
  };

  const handleReset = () => {
    setPhase('input');
  };

  const handleMockPreview = () => {
    setMockLoading(true);
    setTimeout(() => {
      setMockLoading(false);
      handleResult(MOCK_TEAM_RESULTS);
    }, MOCK_PROGRESS_DURATION_MS);
  };

  return (
    <>
      {phase === 'input' ? (
        <InputScreen onResult={handleResult} />
      ) : (
        <ResultScreen
          results={results}
          index={resultIndex}
          onCycle={handleCycle}
          onReset={handleReset}
        />
      )}

      {mockLoading && <ProgressOverlay riotIds={MOCK_RIOT_IDS} />}

      {import.meta.env.DEV && (
        <DevMockToggle onTrigger={handleMockPreview} disabled={mockLoading} />
      )}
    </>
  );
}

export default App;
