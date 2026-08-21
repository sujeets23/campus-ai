// ============================================================
// Supabase Database TypeScript Schema Definitions
// ============================================================

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      departments: {
        Row: {
          id: string
          name: string
          code: string
          description: string | null
          hod_name: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          code: string
          description?: string | null
          hod_name?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          code?: string
          description?: string | null
          hod_name?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      profiles: {
        Row: {
          id: string
          user_id: string | null
          full_name: string
          email: string
          phone: string | null
          avatar_url: string | null
          role: 'student' | 'faculty' | 'admin' | 'placement_officer'
          department_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          full_name: string
          email: string
          phone?: string | null
          avatar_url?: string | null
          role: 'student' | 'faculty' | 'admin' | 'placement_officer'
          department_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          full_name?: string
          email?: string
          phone?: string | null
          avatar_url?: string | null
          role?: 'student' | 'faculty' | 'admin' | 'placement_officer'
          department_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      courses: {
        Row: {
          id: string
          name: string
          code: string
          department_id: string
          duration: string
          description: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          code: string
          department_id: string
          duration?: string
          description?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          code?: string
          department_id?: string
          duration?: string
          description?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      semesters: {
        Row: {
          id: string
          name: string
          year: number
          semester_number: number
          start_date: string | null
          end_date: string | null
          status: 'active' | 'completed' | 'upcoming'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          year: number
          semester_number: number
          start_date?: string | null
          end_date?: string | null
          status?: 'active' | 'completed' | 'upcoming'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          year?: number
          semester_number?: number
          start_date?: string | null
          end_date?: string | null
          status?: 'active' | 'completed' | 'upcoming'
          created_at?: string
          updated_at?: string
        }
      }
      sections: {
        Row: {
          id: string
          name: string
          course_id: string
          semester_id: string
          department_id: string
          academic_year: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          course_id: string
          semester_id: string
          department_id: string
          academic_year: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          course_id?: string
          semester_id?: string
          department_id?: string
          academic_year?: string
          created_at?: string
          updated_at?: string
        }
      }
      subjects: {
        Row: {
          id: string
          name: string
          code: string
          credits: number
          department_id: string
          course_id: string
          semester_id: string
          subject_type: 'theory' | 'lab' | 'elective'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          code: string
          credits?: number
          department_id: string
          course_id: string
          semester_id: string
          subject_type?: 'theory' | 'lab' | 'elective'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          code?: string
          credits?: number
          department_id?: string
          course_id?: string
          semester_id?: string
          subject_type?: 'theory' | 'lab' | 'elective'
          created_at?: string
          updated_at?: string
        }
      }
      students: {
        Row: {
          id: string
          user_id: string | null
          profile_id: string | null
          student_id: string
          full_name: string
          department_id: string | null
          course_id: string | null
          semester_id: string | null
          section_id: string | null
          date_of_birth: string | null
          phone: string | null
          email: string
          cgpa: number
          backlogs: number
          skills: string[]
          profile_image: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          profile_id?: string | null
          student_id: string
          full_name: string
          department_id?: string | null
          course_id?: string | null
          semester_id?: string | null
          section_id?: string | null
          date_of_birth?: string | null
          phone?: string | null
          email: string
          cgpa?: number
          backlogs?: number
          skills?: string[]
          profile_image?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          profile_id?: string | null
          student_id?: string
          full_name?: string
          department_id?: string | null
          course_id?: string | null
          semester_id?: string | null
          section_id?: string | null
          date_of_birth?: string | null
          phone?: string | null
          email?: string
          cgpa?: number
          backlogs?: number
          skills?: string[]
          profile_image?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      faculty: {
        Row: {
          id: string
          user_id: string | null
          profile_id: string | null
          faculty_id: string
          full_name: string
          department_id: string | null
          designation: string
          email: string
          phone: string | null
          profile_image: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          profile_id?: string | null
          faculty_id: string
          full_name: string
          department_id?: string | null
          designation: string
          email: string
          phone?: string | null
          profile_image?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          profile_id?: string | null
          faculty_id?: string
          full_name?: string
          department_id?: string | null
          designation?: string
          email?: string
          phone?: string | null
          profile_image?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      timetable: {
        Row: {
          id: string
          section_id: string
          subject_id: string
          faculty_id: string
          room: string
          day_of_week: number
          start_time: string
          end_time: string
          academic_year: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          section_id: string
          subject_id: string
          faculty_id: string
          room: string
          day_of_week: number
          start_time: string
          end_time: string
          academic_year: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          section_id?: string
          subject_id?: string
          faculty_id?: string
          room?: string
          day_of_week?: number
          start_time?: string
          end_time?: string
          academic_year?: string
          created_at?: string
          updated_at?: string
        }
      }
      attendance: {
        Row: {
          id: string
          subject_id: string
          section_id: string
          faculty_id: string
          attendance_date: string
          start_time: string | null
          end_time: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          subject_id: string
          section_id: string
          faculty_id: string
          attendance_date: string
          start_time?: string | null
          end_time?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          subject_id?: string
          section_id?: string
          faculty_id?: string
          attendance_date?: string
          start_time?: string | null
          end_time?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      attendance_records: {
        Row: {
          id: string
          attendance_id: string
          student_id: string
          status: 'present' | 'absent' | 'late' | 'excused'
          remarks: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          attendance_id: string
          student_id: string
          status: 'present' | 'absent' | 'late' | 'excused'
          remarks?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          attendance_id?: string
          student_id?: string
          status?: 'present' | 'absent' | 'late' | 'excused'
          remarks?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      attendance_thresholds: {
        Row: {
          id: string
          normal_min: number
          warning_min: number
          critical_max: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          normal_min?: number
          warning_min?: number
          critical_max?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          normal_min?: number
          warning_min?: number
          critical_max?: number
          created_at?: string
          updated_at?: string
        }
      }
      assignments: {
        Row: {
          id: string
          title: string
          description: string | null
          subject_id: string
          faculty_id: string
          section_id: string
          assigned_date: string
          due_date: string
          max_marks: number
          attachment_url: string | null
          status: 'active' | 'archived' | 'draft'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description?: string | null
          subject_id: string
          faculty_id: string
          section_id: string
          assigned_date?: string
          due_date: string
          max_marks?: number
          attachment_url?: string | null
          status?: 'active' | 'archived' | 'draft'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string | null
          subject_id?: string
          faculty_id?: string
          section_id?: string
          assigned_date?: string
          due_date?: string
          max_marks?: number
          attachment_url?: string | null
          status?: 'active' | 'archived' | 'draft'
          created_at?: string
          updated_at?: string
        }
      }
      assignment_submissions: {
        Row: {
          id: string
          assignment_id: string
          student_id: string
          submission_url: string | null
          submitted_at: string
          marks: number | null
          feedback: string | null
          status: 'pending' | 'submitted' | 'late' | 'graded'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          assignment_id: string
          student_id: string
          submission_url?: string | null
          submitted_at?: string
          marks?: number | null
          feedback?: string | null
          status?: 'pending' | 'submitted' | 'late' | 'graded'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          assignment_id?: string
          student_id?: string
          submission_url?: string | null
          submitted_at?: string
          marks?: number | null
          feedback?: string | null
          status?: 'pending' | 'submitted' | 'late' | 'graded'
          created_at?: string
          updated_at?: string
        }
      }
      results: {
        Row: {
          id: string
          student_id: string
          subject_id: string
          semester_id: string
          internal_marks: number
          external_marks: number
          total_marks: number
          grade: string
          grade_point: number
          published: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          student_id: string
          subject_id: string
          semester_id: string
          internal_marks?: number
          external_marks?: number
          total_marks?: number
          grade: string
          grade_point: number
          published?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          student_id?: string
          subject_id?: string
          semester_id?: string
          internal_marks?: number
          external_marks?: number
          total_marks?: number
          grade?: string
          grade_point?: number
          published?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      announcements: {
        Row: {
          id: string
          title: string
          description: string
          category: 'academic' | 'examination' | 'placement' | 'events' | 'general' | 'emergency'
          priority: 'low' | 'medium' | 'high' | 'urgent'
          department_id: string | null
          created_by: string | null
          published_at: string
          expiry_date: string | null
          attachment_url: string | null
          is_published: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description: string
          category: 'academic' | 'examination' | 'placement' | 'events' | 'general' | 'emergency'
          priority?: 'low' | 'medium' | 'high' | 'urgent'
          department_id?: string | null
          created_by?: string | null
          published_at?: string
          expiry_date?: string | null
          attachment_url?: string | null
          is_published?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string
          category?: 'academic' | 'examination' | 'placement' | 'events' | 'general' | 'emergency'
          priority?: 'low' | 'medium' | 'high' | 'urgent'
          department_id?: string | null
          created_by?: string | null
          published_at?: string
          expiry_date?: string | null
          attachment_url?: string | null
          is_published?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      announcement_reads: {
        Row: {
          id: string
          announcement_id: string
          user_id: string
          read_at: string
        }
        Insert: {
          id?: string
          announcement_id: string
          user_id: string
          read_at?: string
        }
        Update: {
          id?: string
          announcement_id?: string
          user_id?: string
          read_at?: string
        }
      }
      events: {
        Row: {
          id: string
          title: string
          description: string
          event_date: string
          start_time: string | null
          end_time: string | null
          venue: string
          organizer: string
          category: string
          banner_url: string | null
          registration_deadline: string | null
          capacity: number | null
          status: 'open' | 'closed' | 'cancelled'
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description: string
          event_date: string
          start_time?: string | null
          end_time?: string | null
          venue: string
          organizer: string
          category: string
          banner_url?: string | null
          registration_deadline?: string | null
          capacity?: number | null
          status?: 'open' | 'closed' | 'cancelled'
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string
          event_date?: string
          start_time?: string | null
          end_time?: string | null
          venue?: string
          organizer?: string
          category?: string
          banner_url?: string | null
          registration_deadline?: string | null
          capacity?: number | null
          status?: 'open' | 'closed' | 'cancelled'
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      event_registrations: {
        Row: {
          id: string
          event_id: string
          student_id: string
          registered_at: string
          status: 'registered' | 'attended' | 'cancelled'
        }
        Insert: {
          id?: string
          event_id: string
          student_id: string
          registered_at?: string
          status?: 'registered' | 'attended' | 'cancelled'
        }
        Update: {
          id?: string
          event_id?: string
          student_id?: string
          registered_at?: string
          status?: 'registered' | 'attended' | 'cancelled'
        }
      }
      workshops: {
        Row: {
          id: string
          title: string
          description: string
          speaker: string
          date: string
          start_time: string | null
          end_time: string | null
          venue: string
          capacity: number | null
          registration_deadline: string | null
          banner_url: string | null
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          description: string
          speaker: string
          date: string
          start_time?: string | null
          end_time?: string | null
          venue: string
          capacity?: number | null
          registration_deadline?: string | null
          banner_url?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string
          speaker?: string
          date?: string
          start_time?: string | null
          end_time?: string | null
          venue?: string
          capacity?: number | null
          registration_deadline?: string | null
          banner_url?: string | null
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      workshop_registrations: {
        Row: {
          id: string
          workshop_id: string
          student_id: string
          registered_at: string
          status: 'registered' | 'attended' | 'cancelled'
        }
        Insert: {
          id?: string
          workshop_id: string
          student_id: string
          registered_at?: string
          status?: 'registered' | 'attended' | 'cancelled'
        }
        Update: {
          id?: string
          workshop_id?: string
          student_id?: string
          registered_at?: string
          status?: 'registered' | 'attended' | 'cancelled'
        }
      }
      activities: {
        Row: {
          id: string
          student_id: string
          title: string
          category: 'hackathon' | 'competition' | 'certification' | 'workshop' | 'seminar' | 'sports' | 'club' | 'volunteering' | 'project' | 'other'
          description: string | null
          organizer: string | null
          activity_date: string
          certificate_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          student_id: string
          title: string
          category: 'hackathon' | 'competition' | 'certification' | 'workshop' | 'seminar' | 'sports' | 'club' | 'volunteering' | 'project' | 'other'
          description?: string | null
          organizer?: string | null
          activity_date: string
          certificate_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          student_id?: string
          title?: string
          category?: 'hackathon' | 'competition' | 'certification' | 'workshop' | 'seminar' | 'sports' | 'club' | 'volunteering' | 'project' | 'other'
          description?: string | null
          organizer?: string | null
          activity_date?: string
          certificate_url?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      conversations: {
        Row: {
          id: string
          type: 'direct' | 'group'
          name: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          type?: 'direct' | 'group'
          name?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          type?: 'direct' | 'group'
          name?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      conversation_participants: {
        Row: {
          id: string
          conversation_id: string
          user_id: string
          joined_at: string
        }
        Insert: {
          id?: string
          conversation_id: string
          user_id: string
          joined_at?: string
        }
        Update: {
          id?: string
          conversation_id?: string
          user_id?: string
          joined_at?: string
        }
      }
      messages: {
        Row: {
          id: string
          conversation_id: string
          sender_id: string
          content: string
          attachment_url: string | null
          created_at: string
          read_at: string | null
        }
        Insert: {
          id?: string
          conversation_id: string
          sender_id: string
          content: string
          attachment_url?: string | null
          created_at?: string
          read_at?: string | null
        }
        Update: {
          id?: string
          conversation_id?: string
          sender_id?: string
          content?: string
          attachment_url?: string | null
          created_at?: string
          read_at?: string | null
        }
      }
      companies: {
        Row: {
          id: string
          name: string
          logo_url: string | null
          industry: string
          description: string | null
          website: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          logo_url?: string | null
          industry: string
          description?: string | null
          website?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          logo_url?: string | null
          industry?: string
          description?: string | null
          website?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      placements: {
        Row: {
          id: string
          company_id: string
          title: string
          description: string
          role: string
          package: number
          location: string
          work_mode: 'onsite' | 'remote' | 'hybrid'
          minimum_cgpa: number
          maximum_backlogs: number
          eligible_departments: string[]
          required_skills: string[]
          application_deadline: string
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          company_id: string
          title: string
          description: string
          role: string
          package: number
          location: string
          work_mode: 'onsite' | 'remote' | 'hybrid'
          minimum_cgpa?: number
          maximum_backlogs?: number
          eligible_departments?: string[]
          required_skills?: string[]
          application_deadline: string
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          company_id?: string
          title?: string
          description?: string
          role?: string
          package?: number
          location?: string
          work_mode?: 'onsite' | 'remote' | 'hybrid'
          minimum_cgpa?: number
          maximum_backlogs?: number
          eligible_departments?: string[]
          required_skills?: string[]
          application_deadline?: string
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      placement_applications: {
        Row: {
          id: string
          placement_id: string
          student_id: string
          status: 'applied' | 'shortlisted' | 'interview' | 'selected' | 'rejected' | 'withdrawn'
          applied_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          placement_id: string
          student_id: string
          status?: 'applied' | 'shortlisted' | 'interview' | 'selected' | 'rejected' | 'withdrawn'
          applied_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          placement_id?: string
          student_id?: string
          status?: 'applied' | 'shortlisted' | 'interview' | 'selected' | 'rejected' | 'withdrawn'
          applied_at?: string
          updated_at?: string
        }
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          title: string
          message: string
          type: 'announcement' | 'assignment' | 'attendance' | 'event' | 'workshop' | 'placement' | 'result' | 'message' | 'timetable'
          reference_id: string | null
          is_read: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          message: string
          type: 'announcement' | 'assignment' | 'attendance' | 'event' | 'workshop' | 'placement' | 'result' | 'message' | 'timetable'
          reference_id?: string | null
          is_read?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          message?: string
          type?: 'announcement' | 'assignment' | 'attendance' | 'event' | 'workshop' | 'placement' | 'result' | 'message' | 'timetable'
          reference_id?: string | null
          is_read?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      user_preferences: {
        Row: {
          id: string
          user_id: string
          theme: 'light' | 'dark' | 'system'
          email_notifications: boolean
          push_notifications: boolean
          assignment_notifications: boolean
          attendance_notifications: boolean
          placement_notifications: boolean
          event_notifications: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          theme?: 'light' | 'dark' | 'system'
          email_notifications?: boolean
          push_notifications?: boolean
          assignment_notifications?: boolean
          attendance_notifications?: boolean
          placement_notifications?: boolean
          event_notifications?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          theme?: 'light' | 'dark' | 'system'
          email_notifications?: boolean
          push_notifications?: boolean
          assignment_notifications?: boolean
          attendance_notifications?: boolean
          placement_notifications?: boolean
          event_notifications?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      audit_logs: {
        Row: {
          id: string
          user_id: string | null
          action: string
          entity_type: string
          entity_id: string | null
          metadata: Json
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          action: string
          entity_type: string
          entity_id?: string | null
          metadata?: Json
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          action?: string
          entity_type?: string
          entity_id?: string | null
          metadata?: Json
          created_at?: string
        }
      }
    }
    Functions: {
      get_student_attendance: {
        Args: { p_student_id: string }
        Returns: Json
      }
      calculate_sgpa: {
        Args: { p_student_id: string; p_semester_id: string }
        Returns: number
      }
      calculate_cgpa: {
        Args: { p_student_id: string }
        Returns: number
      }
      register_for_event: {
        Args: { p_event_id: string; p_student_id: string }
        Returns: Json
      }
      register_for_workshop: {
        Args: { p_workshop_id: string; p_student_id: string }
        Returns: Json
      }
    }
  }
}
