import { InputScreen } from '@/screens/InputScreen';
import type { TeamResult } from '@/types/api';

function App() {
  const handleResult = (results: TeamResult[]) => {
    // TODO(5단계): 결과 화면(TeamCard 등)으로 전환
    console.log('팀 나누기 결과', results);
  };

  return <InputScreen onResult={handleResult} />;
}

export default App;
