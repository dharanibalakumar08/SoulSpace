/**
 * Quick diagnostic: tries to load every module the backend needs.
 * Run with: node backend/diagnose.js
 */
const path = require('path');
const backendDir = path.join(__dirname);

const modules = [
  './config/db',
  './config/passport',
  './middleware/auth',
  './models/User',
  './models/Mood',
  './models/Journal',
  './models/Habit',
  './models/FocusSession',
  './models/CommunityPost',
  './models/Message',
  './models/Recommendation',
  './models/WellnessAnalytics',
  './routes/auth',
  './routes/mood',
  './routes/journal',
  './routes/habit',
  './routes/focus',
  './routes/community',
  './routes/chatbot',
  './routes/analytics',
  './routes/report',
  './routes/recommendation',
  './services/huggingfaceService',
  './services/openaiService',
  './socket/socketHandler',
  './utils/errors',
];

require('dotenv').config({ path: path.join(backendDir, '.env') });

let allOk = true;
console.log('\n🔍 SoulSpace Backend Module Diagnostic\n' + '='.repeat(45));

for (const mod of modules) {
  try {
    require(path.join(backendDir, mod));
    console.log(`  ✅  ${mod}`);
  } catch (err) {
    console.error(`  ❌  ${mod}`);
    console.error(`       → ${err.message}`);
    allOk = false;
  }
}

console.log('\n' + '='.repeat(45));
if (allOk) {
  console.log('✅ All modules loaded successfully! Backend should start fine.\n');
} else {
  console.log('❌ Some modules failed. Fix the errors above, then restart.\n');
}
process.exit(allOk ? 0 : 1);
