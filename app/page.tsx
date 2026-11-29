import AuthForms from '@/components/AuthForms'

export default function LandingPage({
  searchParams,
}: {
  searchParams?: { redirect?: string }
}) {
  return <AuthForms searchParams={searchParams} />
}
