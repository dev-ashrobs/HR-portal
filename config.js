// Public settings for the browser. The anon key is safe to publish: the database rules protect the data.
// Find the URL and key in Supabase: Project Settings > API.
window.EKH_CONFIG = {
  supabaseUrl: 'https://YOUR-PROJECT.supabase.co',
  supabaseAnonKey: 'YOUR-ANON-KEY',

  // Ask people to confirm their mobile number with an SMS code (needs an SMS provider in Supabase Auth > Providers > Phone).
  verifyPhone: false,

  // Demo video rules. Supabase's free plan accepts files up to 50 MB; on the Pro plan raise
  // the project upload limit (Storage > Settings) and this number together, e.g. 500.
  demoMinMinutes: 8,
  demoMaxMinutes: 12,
  maxVideoMB: 50
};
