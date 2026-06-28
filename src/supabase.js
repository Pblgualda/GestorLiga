import { createClient } from '@supabase/supabase-js'

const supabaseUrl = "https://vannoaewlwdfgveajukg.supabase.co"
const supabaseAnonKey = "sb_publishable_riS5Q6VuYJb9fIua2XOCfw_ARiwu4VK"

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase env vars: VITE_SUPABASE_URL and VITE_SUPABASE_KEY')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

