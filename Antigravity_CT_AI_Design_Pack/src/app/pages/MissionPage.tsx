import { useParams } from 'react-router-dom';
import { getMissionLessonConfig } from '@/data/missions/registry';
import { getMissionById } from '@/features/curriculum/curriculum';
import { MissionShell } from '@/features/missions/MissionShell';
import { NotFoundPage } from './NotFoundPage';

export function MissionPage() {
  const { missionId } = useParams();
  const ctx = getMissionById(missionId);
  if (!ctx) {
    return (
      <NotFoundPage
        title="Mission ID not found"
        message="We could not find this mission. Choose another from your world."
      />
    );
  }

  const lessonConfig = getMissionLessonConfig(ctx.mission.id);
  if (lessonConfig) {
    return <MissionShell key={ctx.mission.id} ctx={ctx} config={lessonConfig} />;
  }

  return <NotFoundPage title="Mission unavailable" message="This mission could not load. Go back to your world and try again." />;
}
