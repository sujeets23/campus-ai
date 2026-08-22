import { useState } from 'react'
import { Building2, Plus, Search, Globe, Mail, Phone, X, CheckCircle2 } from 'lucide-react'
import { MOCK_COMPANIES } from '@/lib/mockData'
import type { Company } from '@/types'

export function Companies() {
  const [companies, setCompanies] = useState<Company[]>(MOCK_COMPANIES)
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [name, setName] = useState('')
  const [industry, setIndustry] = useState('Information Technology')
  const [tier, setTier] = useState<'tier_1' | 'tier_2' | 'tier_3'>('tier_1')
  const [website, setWebsite] = useState('')
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name) return

    const newCompany: Company = {
      id: `comp-${Date.now()}`,
      name,
      industry,
      tier,
      website: website || 'https://example.com'
    }

    setCompanies([...companies, newCompany])
    setShowModal(false)
    setName('')
    setWebsite('')
    setSuccessMsg(`Company ${name} registered as corporate recruiter!`)
    setTimeout(() => setSuccessMsg(null), 4000)
  }

  const filtered = companies.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.industry.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">Recruiting Partner Companies</h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">Corporate recruiter directory, MOU agreements, and tier categorization</p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="mono-btn-primary"
        >
          <Plus className="w-4 h-4" />
          Register Recruiter
        </button>
      </div>

      {successMsg && (
        <div className="p-4 bg-[var(--bg-card-muted)] border border-[var(--border-strong)] text-[var(--text-primary)] rounded-2xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          {successMsg}
        </div>
      )}

      {/* Search */}
      <div className="bento-card p-4 flex items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            placeholder="Search companies by name or industry..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-xl focus:outline-none focus:border-[var(--text-primary)] text-[var(--text-primary)]"
          />
        </div>
        <span className="text-xs text-[var(--text-secondary)] font-semibold font-mono">{filtered.length} Companies Total</span>
      </div>

      {/* Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((c) => (
          <div key={c.id} className="bento-card p-6 space-y-4 flex flex-col justify-between hover:border-[var(--border-strong)] transition-all">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-2xl bg-[var(--bg-card-muted)] text-[var(--text-primary)] flex items-center justify-center font-bold text-base border border-[var(--border-subtle)]">
                  <Building2 className="w-5 h-5" />
                </div>
                <span className="mono-pill text-[10px]">
                  {c.tier ? c.tier.replace('_', ' ') : 'Tier 1'}
                </span>
              </div>
              <h3 className="text-base font-bold text-[var(--text-primary)]">{c.name}</h3>
              <p className="text-xs text-[var(--text-secondary)]">{c.industry}</p>
            </div>

            <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <a
                href={c.website}
                target="_blank"
                rel="noreferrer"
                className="text-[var(--text-primary)] hover:underline font-semibold flex items-center gap-1"
              >
                <Globe className="w-3.5 h-3.5" /> Recruiter Portal
              </a>
              <span className="text-[11px] text-[var(--text-muted)] font-mono">Verified Partner</span>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[var(--bg-card)] rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl border border-[var(--border-strong)]">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <h3 className="text-base font-bold text-[var(--text-primary)]">Add Corporate Recruiter</h3>
              <button onClick={() => setShowModal(false)} className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1.5">Company Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Infosys Technologies"
                  className="w-full p-2.5 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-2xl text-[var(--text-primary)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[var(--text-primary)] mb-1.5">Industry Domain</label>
                  <input
                    type="text"
                    required
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    placeholder="e.g. IT Services"
                    className="w-full p-2.5 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-2xl text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--text-primary)] mb-1.5">Category Tier</label>
                  <select
                    value={tier}
                    onChange={(e) => setTier(e.target.value as any)}
                    className="w-full p-2.5 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-2xl text-[var(--text-primary)]"
                  >
                    <option value="tier_1">Tier 1 (Dream &gt; 10 LPA)</option>
                    <option value="tier_2">Tier 2 (Core 6-10 LPA)</option>
                    <option value="tier_3">Tier 3 (Mass 3.5-6 LPA)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1.5">Company Website / Careers Portal</label>
                <input
                  type="url"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://company.com"
                  className="w-full p-2.5 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-2xl text-[var(--text-primary)]"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="mono-btn-primary py-2.5 px-5 text-xs"
                >
                  Save Partner
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
