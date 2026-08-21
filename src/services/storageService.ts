import { supabase, isSupabaseConfigured } from '@/lib/supabase'

export type StorageBucket =
  | 'avatars'
  | 'assignment-submissions'
  | 'certificates'
  | 'announcement-attachments'
  | 'event-banners'
  | 'workshop-banners'
  | 'placement-documents'

export const storageService = {
  /**
   * Uploads a file to a Supabase Storage bucket.
   */
  async uploadFile(bucket: StorageBucket, path: string, file: File | Blob): Promise<string | null> {
    if (!isSupabaseConfigured()) {
      return URL.createObjectURL(file)
    }

    try {
      const { data, error } = await supabase.storage.from(bucket).upload(path, file, {
        upsert: true,
      })

      if (error || !data) return null
      return storageService.getPublicUrl(bucket, data.path)
    } catch {
      return null
    }
  },

  /**
   * Generates a public or signed URL for a stored asset.
   */
  getPublicUrl(bucket: StorageBucket, path: string): string {
    if (!isSupabaseConfigured()) return path

    const { data } = supabase.storage.from(bucket).getPublicUrl(path)
    return data.publicUrl
  },

  /**
   * Deletes a file from storage.
   */
  async deleteFile(bucket: StorageBucket, path: string): Promise<boolean> {
    if (!isSupabaseConfigured()) return true

    try {
      const { error } = await supabase.storage.from(bucket).remove([path])
      return !error
    } catch {
      return false
    }
  },
}
