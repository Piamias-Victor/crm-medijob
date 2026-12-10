import { createServerCaller } from '@/lib/trpc/server'
import { MissionsPage } from '@/components/organisms/MissionsPage'

export default async function Page() {
  const caller = await createServerCaller()
  const [{ rows, kanban }, refs] = await Promise.all([
    caller.mission.list(),
    caller.mission.referentials(),
  ])

  return (
    <MissionsPage
      rows={rows}
      kanban={kanban}
      pharmacies={refs.pharmacies}
      jobTitles={refs.jobTitles}
      recruiters={refs.recruiters}
    />
  )
}
