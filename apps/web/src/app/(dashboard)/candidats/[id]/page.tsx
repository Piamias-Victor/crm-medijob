import { notFound } from 'next/navigation'
import { createServerCaller } from '@/lib/trpc/server'
import { CandidateDetailPage } from '@/components/organisms/CandidateDetailPage'
import { parseCvthequeBackHref } from '@/lib/cvtheque-candidate-href'
import { loadCandidateDetail } from '@/server/candidate/load-candidate-detail'

type Props = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ back?: string }>
}

export default async function Page({ params, searchParams }: Props) {
  const { id } = await params
  const { back } = await searchParams
  const data = await loadCandidateDetail(await createServerCaller(), id)
  if (!data) notFound()

  return (
    <CandidateDetailPage
      profile={data.profile}
      referentials={data.referentials}
      activities={data.activities}
      documents={data.documents}
      interviews={data.interviews}
      comments={data.comments}
      backHref={parseCvthequeBackHref(back)}
    />
  )
}
