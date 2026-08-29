import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://qvjpyxaeytluakeyyyey.supabase.co';
const supabaseKey = 'sb_publishable_hulgzfJUri9CjWwrcHHAaw_-1_oQghb';

export const supabase = createClient(supabaseUrl, supabaseKey);
