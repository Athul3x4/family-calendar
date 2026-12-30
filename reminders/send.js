import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import * as webpush from 'web-push';
import { run } from './job.js';

let account;
try { account = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT); }
catch { console.error('The secret FIREBASE_SERVICE_ACCOUNT is missing or is not the full .json file (see README).'); process.exit(1); }
try {
  initializeApp({ credential: cert(account) });
  await run({ db: getFirestore(), push: webpush, manual: process.env.MANUAL === 'true' });
} catch (e) {
  console.error('The job failed:', e.code ?? e.name, e.message?.startsWith('Some notifications') ? e.message : '');
  process.exit(1);
}
