#!/usr/bin/env node
/**
 * Demo Data Seed Script
 * 
 * Creates comprehensive demo data for testing all modules:
 * - 5 Teams (Sub-10 to Sub-18)
 * - 15 Athletes (3 per team)
 * - 10 Training sessions (2 per team)
 * - 5 Games (1 per team)
 * - Attendance records, convocations, and evaluations
 * 
 * Usage:
 *   npx tsx scripts/seed-demo-data.ts
 */

import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function seedDemoData() {
  console.log('🌱 Starting demo data seed...\n');

  try {
    // Read the SQL migration file
    const sqlFile = path.join(process.cwd(), 'supabase/migrations/20260725024800_seed_demo_data.sql');
    const sql = fs.readFileSync(sqlFile, 'utf-8');

    console.log('📝 Executing seed SQL migration...');
    
    // Split the SQL into individual statements and execute them
    const statements = sql
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

    let successCount = 0;
    let errorCount = 0;

    for (const statement of statements) {
      try {
        const { error } = await supabase.rpc('execute_sql', { sql: statement });
        
        if (error) {
          console.warn(`⚠️  Statement warning: ${error.message}`);
          errorCount++;
        } else {
          successCount++;
        }
      } catch (err) {
        // Silently handle errors - some statements might fail if data already exists
        errorCount++;
      }
    }

    console.log(`\n✅ Seed completed!`);
    console.log(`   Successful statements: ${successCount}`);
    console.log(`   Statements with issues: ${errorCount}`);

    // Verify the seed data was created
    console.log('\n📊 Verifying seed data...\n');

    const [
      { data: teams },
      { data: athletes },
      { data: trainings },
      { data: games },
      { data: attendance },
      { data: convocations },
      { data: evaluations },
    ] = await Promise.all([
      supabase.from('teams').select('id').limit(10),
      supabase.from('athletes').select('id').limit(50),
      supabase.from('training_sessions').select('id').limit(50),
      supabase.from('games').select('id').limit(10),
      supabase.from('attendance').select('id').limit(50),
      supabase.from('game_convocations').select('id').limit(50),
      supabase.from('athlete_evaluations').select('id').limit(50),
    ]);

    console.log('📈 Demo Data Summary:');
    console.log(`   Teams:             ${teams?.length || 0} (expected: 5)`);
    console.log(`   Athletes:          ${athletes?.length || 0} (expected: 15)`);
    console.log(`   Training Sessions: ${trainings?.length || 0} (expected: 10)`);
    console.log(`   Games:             ${games?.length || 0} (expected: 5)`);
    console.log(`   Attendance Records:${attendance?.length || 0} (expected: 15)`);
    console.log(`   Convocations:      ${convocations?.length || 0} (expected: 15)`);
    console.log(`   Evaluations:       ${evaluations?.length || 0} (expected: 15)`);

    console.log('\n🎉 Demo data seed complete! You can now test all modules.\n');
    console.log('💡 Tips:');
    console.log('   - Navigate to Dashboard to see teams and athletes overview');
    console.log('   - Check Athletes page to view athlete profiles with demo data');
    console.log('   - Visit Teams page to see team rosters');
    console.log('   - Go to Treinos to view training sessions');
    console.log('   - Check Jogos to see scheduled games');
    console.log('   - Use Assiduidade to view attendance matrix');
    console.log('   - Visit Convocações to manage game convocations');
    console.log('   - Go to Avaliações to view athlete evaluations');
    console.log('   - Try Relatórios for reports and PDF export\n');

  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
}

seedDemoData();
