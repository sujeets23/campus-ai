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
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Faculty Academic Tools</h1>
        <p className="text-xs text-slate-500 mt-1">GPA and grading calculators, attendance audit export, and class statistics</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Grading Curve Calculator */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Calculator className="w-5 h-5 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-900">Grading Curve Adjustment</h2>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Enter Raw Exam Scores (Comma-separated)</label>
              <input
                type="text"
                value={examMarks}
                onChange={(e) => setExamMarks(e.target.value)}
                className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Curve Bonus (%)</label>
              <input
                type="number"
                value={curvePercentage}
                onChange={(e) => setCurvePercentage(e.target.value)}
                className="w-full p-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl"
              />
            </div>

            <button
              onClick={calculateCurve}
              className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-emerald-600/20"
            >
              Calculate Adjusted Grades
            </button>

            {curvedResult.length > 0 && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1">
                <span className="text-[11px] font-bold text-emerald-900 block">Curved Marks:</span>
                <p className="text-xs font-mono text-emerald-700">{curvedResult.join(', ')}</p>
              </div>
            )}
          </div>
        </div>

        {/* Attendance Exporter */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
              <h2 className="text-base font-bold text-slate-900">Export Attendance & Grade Reports</h2>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Generate formatted CSV / Excel sheets containing complete semester attendance records, internal assessment scores, and laboratory evaluations.
            </p>
          </div>

          <div className="space-y-2 pt-4 border-t border-slate-100">
            <button
              onClick={() => alert('Attendance CSV downloaded successfully!')}
              className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-colors"
            >
              <Download className="w-4 h-4" />
              Export Semester 6 Attendance (.CSV)
            </button>
            <button
              onClick={() => alert('Assessment Report downloaded successfully!')}
              className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-colors"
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
