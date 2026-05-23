import { supabase } from './supabase'

const BUCKET = 'entry-photos'

export async function uploadPhoto(
  userId: string,
  entryId: string,
  file: File,
): Promise<string> {
  const ext = file.name.split('.').pop()
  const path = `${userId}/${entryId}/${crypto.randomUUID()}.${ext}`
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  })
  if (error) throw error
  return path
}

export function getPhotoUrl(storagePath: string): string {
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(storagePath)
  return data.publicUrl
}

export async function deletePhoto(storagePath: string): Promise<void> {
  const { error } = await supabase.storage.from(BUCKET).remove([storagePath])
  if (error) throw error
}
