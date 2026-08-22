import { useState } from 'react'
import { Wrench, Calculator, BarChart, Download, FileSpreadsheet, Percent } from 'lucide-react'

export function FacultyTools() {
  const [examMarks, setExamMarks] = useState('78, 65, 89, 45, 92, 54, 88, 72, 60, 95')
  const [curvePercentage, setCurvePercentage] = useState('5')
  const [curvedResult, setCurvedResult] = useState<number[]>([])

  const calculateCurve = () => {
    const numbers = examMarks.split(',').map(n => parseFloat(n.trim())).filter(n => !isNaN(n))
    const curve = parseFloat(curvePercentage) || 0
    const results = numbers.map(n => Math.min(100, Math.round(n + (n * curve) / 100)))
    setCurvedResult(results)
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">Faculty Academic Utility Tools</h1>
        <p className="text-xs text-[var(--text-secondary)] mt-1">GPA and grading calculators, attendance audit export, and class statistics</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Grading Curve Calculator */}
        <div className="bento-card p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Calculator className="w-5 h-5 text-[var(--text-primary)]" />
            <h2 className="text-base font-bold text-[var(--text-primary)]">Grading Curve Normalization</h2>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">Enter Raw Exam Scores (Comma-separated)</label>
              <input
                type="text"
                value={examMarks}
                onChange={(e) => setExamMarks(e.target.value)}
                className="w-full p-2.5 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-xl text-[var(--text-primary)]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">Curve Scaling Factor (%)</label>
              <input
                type="number"
                value={curvePercentage}
                onChange={(e) => setCurvePercentage(e.target.value)}
                className="w-full p-2.5 text-xs bg-[var(--bg-canvas)] border border-[var(--border-strong)] rounded-xl text-[var(--text-primary)]"
              />
            </div>

            <button
              onClick={calculateCurve}
              className="mono-btn-primary w-full"
            >
              Compute Scaled Marks
            </button>

            {curvedResult.length > 0 && (
              <div className="p-3.5 bg-[var(--bg-card-muted)] border border-[var(--border-subtle)] rounded-xl space-y-1">
                <span className="text-[11px] font-bold text-[var(--text-primary)] block font-mono">Normalized Outputs:</span>
                <p className="text-xs font-mono text-[var(--text-primary)]">{curvedResult.join(', ')}</p>
              </div>
            )}
          </div>
        </div>

        {/* Attendance Exporter */}
        <div className="bento-card p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-[var(--text-primary)]" />
              <h2 className="text-base font-bold text-[var(--text-primary)]">Export Attendance & Grade Reports</h2>
            </div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Generate formatted CSV / Excel sheets containing complete semester attendance records, internal assessment scores, and laboratory evaluations.
            </p>
          </div>

          <div className="space-y-2 pt-4 border-t border-[var(--border-subtle)]">
            <button
              onClick={() => alert('Attendance CSV downloaded successfully!')}
              className="mono-btn-secondary w-full"
            >
              <Download className="w-4 h-4" />
              Export Semester 6 Attendance (.CSV)
            </button>
            <button
              onClick={() => alert('Assessment Report downloaded successfully!')}
              className="mono-btn-secondary w-full"
            >
              <Download className="w-4 h-4" />
              Export Internal Marks Ledger (.XLSX)
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
