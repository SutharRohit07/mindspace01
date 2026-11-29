import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardContent, Badge } from '@/components/ui/Card'
import { Phone, ExternalLink, Clock, HeartHandshake } from 'lucide-react'
import CounsellorRequestForm from '@/components/support/CounsellorRequestForm'

export default async function SupportPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/')

  const { data: resources } = await supabase
    .from('support_resources')
    .select('*')
    .order('display_order', { ascending: true })

  const hotlines = resources?.filter(r => r.resource_type === 'hotline' || r.resource_type === 'emergency') ?? []
  const counsellors = resources?.filter(r => r.resource_type === 'counsellor') ?? []
  const online = resources?.filter(r => r.resource_type === 'online') ?? []

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-teal-800 dark:text-teal-200">Trusted Support Network 💚</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Free, confidential, verified resources. Reaching out is a sign of strength.
        </p>
      </div>

      {/* Helplines */}
      <section className="mb-8" aria-labelledby="helplines-heading">
        <h2 id="helplines-heading" className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
          24/7 & Crisis Helplines
        </h2>
        <div className="space-y-3">
          {hotlines.map(res => (
            <Card key={res.id} className={res.resource_type === 'emergency' ? 'border-red-200 dark:border-red-900' : ''}>
              <CardContent className="p-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-gray-800 dark:text-gray-200 text-sm">{res.name}</h3>
                    {res.resource_type === 'emergency' && <Badge variant="danger">Emergency</Badge>}
                  </div>
                  {res.description && <p className="text-xs text-gray-500 mb-1">{res.description}</p>}
                  {res.timings && (
                    <p className="text-xs text-teal-600 dark:text-teal-400 flex items-center gap-1">
                      <Clock size={11} /> {res.timings}
                    </p>
                  )}
                </div>
                {res.phone && (
                  <a
                    href={`tel:${res.phone}`}
                    className="shrink-0 inline-flex items-center gap-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-medium px-3.5 py-2 rounded-xl transition-colors"
                  >
                    <Phone size={13} />
                    {res.phone}
                  </a>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Campus Counsellors */}
      {counsellors.length > 0 && (
        <section className="mb-8" aria-labelledby="counsellors-heading">
          <h2 id="counsellors-heading" className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
            Campus Counsellors
          </h2>
          <div className="space-y-3">
            {counsellors.map(c => (
              <Card key={c.id}>
                <CardContent className="p-4 flex items-center justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-gray-800 dark:text-gray-200 text-sm">{c.name}</h3>
                    {c.description && <p className="text-xs text-gray-500 mt-0.5">{c.description}</p>}
                    {c.timings && <p className="text-xs text-teal-600 mt-1">{c.timings}</p>}
                  </div>
                  {c.phone && (
                    <a
                      href={`tel:${c.phone}`}
                      className="shrink-0 inline-flex items-center gap-1.5 bg-teal-50 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300 text-xs font-medium px-3 py-2 rounded-xl"
                    >
                      <Phone size={13} />
                      Call
                    </a>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Request a counsellor */}
      <section className="mb-8" aria-labelledby="request-heading">
        <h2 id="request-heading" className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
          Request a Campus Counsellor
        </h2>
        <CounsellorRequestForm userId={user.id} />
      </section>

      {/* Online resources */}
      {online.length > 0 && (
        <section className="mb-8" aria-labelledby="online-heading">
          <h2 id="online-heading" className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
            Online Resources
          </h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {online.map(o => (
              <a
                key={o.id}
                href={o.url ?? '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
              >
                <Card className="h-full hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-semibold text-sm text-teal-700 dark:text-teal-300">{o.name}</h3>
                      <ExternalLink size={13} className="text-gray-400" />
                    </div>
                    <p className="text-xs text-gray-500">{o.description}</p>
                  </CardContent>
                </Card>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* How to support a friend */}
      <section aria-labelledby="friend-heading">
        <h2 id="friend-heading" className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
          How to Support a Friend
        </h2>
        <Card className="bg-teal-50/50 dark:bg-teal-950/40 border-teal-200 dark:border-teal-900">
          <CardContent className="p-5 space-y-3 text-sm text-gray-700 dark:text-gray-300">
            <div className="flex items-center gap-2 text-teal-700 dark:text-teal-300 font-semibold">
              <HeartHandshake size={18} />
              <span>5 Gentle Ways to Be There</span>
            </div>
            <ul className="space-y-2 text-xs leading-relaxed list-disc pl-5">
              <li><strong>Listen without fixing:</strong> Often people just need to feel heard, not given immediate solutions.</li>
              <li><strong>Validate their feelings:</strong> Say &ldquo;That sounds really tough&rdquo; instead of &ldquo;It could be worse.&rdquo;</li>
              <li><strong>Check in consistently:</strong> A simple &ldquo;Thinking of you, no need to reply&rdquo; means a lot.</li>
              <li><strong>Offer practical help:</strong> Grabbing tea together, walking to class, or studying side-by-side.</li>
              <li><strong>Know when to escalate:</strong> If they mention self-harm, encourage calling Tele-MANAS (14416) or a campus counsellor together.</li>
            </ul>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
