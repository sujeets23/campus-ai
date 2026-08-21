import { useState } from 'react'
import { BookOpen, Users, Calendar, Clock, Layers, Award, FileText } from 'lucide-react'
import { MOCK_SUBJECTS, MOCK_TIMETABLE } from '@/lib/mockData'

export function FacultyCourses() {
  const courses = MOCK_SUBJECTS.slice(0, 4)

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">My Assigned Courses</h1>
        <p className="text-xs text-slate-500 mt-1">Syllabus modules, section allocations, and course schedules for Spring 2024</p>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {courses.map((course) => (
          <div key={course.id} className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4 hover:shadow-md transition-all">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
                  {course.code}
                </span>
                <h3 className="text-base font-bold text-slate-900 pt-1">{course.name}</h3>
                <p className="text-xs text-slate-500">Semester {course.semester} • {course.credits} Credits • {course.subject_type.toUpperCase()}</p>
              </div>

              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                Active
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 bg-slate-50 p-3 rounded-xl text-center text-xs">
              <div>
                <span className="text-[10px] text-slate-400 block uppercase font-semibold">Sections</span>
                <span className="font-bold text-slate-800">Sec A & B</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block uppercase font-semibold">Students</span>
                <span className="font-bold text-slate-800">112 Total</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block uppercase font-semibold">Sessions / Wk</span>
                <span className="font-bold text-slate-800">4 Hours</span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-400">Syllabus Completion: <strong>68%</strong></span>
              <button className="text-emerald-600 hover:text-emerald-700 font-bold">
                View Syllabus →
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
