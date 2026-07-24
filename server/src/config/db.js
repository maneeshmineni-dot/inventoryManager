const { createClient } = require('@supabase/supabase-js');
const path = require('path');
const fs = require('fs');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_KEY;

let supabase = null;
let isSupabaseConfigured = false;

if (supabaseUrl && supabaseKey && supabaseUrl.includes('supabase.co')) {
  try {
    supabase = createClient(supabaseUrl, supabaseKey);
    isSupabaseConfigured = true;
    console.log('✅ Supabase Client initialized successfully.');
  } catch (err) {
    console.warn('⚠️ Could not initialize Supabase client:', err.message);
  }
}

// Local JSON File Database Fallback for seamless offline development
const dbFilePath = path.join(__dirname, '../../local_store.json');

const initialStore = {
  users: [],
  products: [],
  stock_movements: [],
  forecasts: [],
  replenishment_proposals: [],
  scenarios: [],
  decision_audit_logs: []
};

let localStore = { ...initialStore };

if (!isSupabaseConfigured) {
  console.log('ℹ️ SUPABASE_URL not provided or pending. Initializing Pure-JS Local Store Fallback...');
  try {
    if (fs.existsSync(dbFilePath)) {
      const content = fs.readFileSync(dbFilePath, 'utf8');
      localStore = { ...initialStore, ...JSON.parse(content) };
    } else {
      fs.writeFileSync(dbFilePath, JSON.stringify(localStore, null, 2), 'utf8');
    }
  } catch (e) {
    console.warn('⚠️ Error reading local store file, starting fresh store:', e.message);
  }
}

function saveLocalStore() {
  if (!isSupabaseConfigured) {
    try {
      fs.writeFileSync(dbFilePath, JSON.stringify(localStore, null, 2), 'utf8');
    } catch (e) {
      console.error('Failed to write local store:', e);
    }
  }
}

module.exports = {
  supabase,
  isSupabaseConfigured,
  localStore,
  saveLocalStore
};
