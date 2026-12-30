// Sends tomorrow's events to every phone that turned notifications on.
// The logs of a public repository are public: never log a title, name or address, only counts.
const berlin = now => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit' }).formatToParts(now).map(x => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) };
};
const dayAfter = date => new Date(Date.parse(date + 'T00:00:00Z') + 864e5).toISOString().slice(0, 10);

export async function run({ db, push, manual, now = new Date(), log = console.log }) {
  const keyRef = db.collection('calendarPrivate').doc('vapid');
  let keys = (await keyRef.get()).data();
  if (!keys) {
    keys = push.generateVAPIDKeys();
    await keyRef.set(keys);
  }
  await db.collection('calendarSettings').doc('push').set({ publicKey: keys.publicKey });

  const { date, hour } = berlin(now), tomorrow = dayAfter(date);
  const sentRef = db.collection('calendarSettings').doc('sent');
  if (!manual && (hour < 18 || (await sentRef.get()).data()?.date === date)) return log('Nothing to do in this run.');

  const events = (await db.collection('calendar').where('date', '==', tomorrow).get()).docs.map(d => d.data())
    .sort((a, b) => a.time.localeCompare(b.time));
  if (!events.length && !manual) { await sentRef.set({ date }); return log('No events tomorrow.'); }
  const lines = events.slice(0, 6).map(e => (e.time ? e.time + ' ' : '') + e.title);
  if (events.length > 6) lines.push(`and ${events.length - 6} more`);
  const message = JSON.stringify(events.length
    ? { title: 'Tomorrow', body: lines.join('\n'), tag: tomorrow }
    : { title: 'Family Calendar', body: 'Notifications work. Nothing planned for tomorrow.', tag: 'test' });

  const vapidDetails = { subject: 'https://athul3x4.github.io/family-calendar-/', ...keys };
  let sent = 0, gone = 0, failed = 0;
  for (const d of (await db.collection('calendarDevices').get()).docs) {
    const { endpoint, p256dh, auth } = d.data();
    try {
      await push.sendNotification({ endpoint, keys: { p256dh, auth } }, message, { vapidDetails, TTL: 6 * 3600 });
      sent++;
    } catch (e) {
      if (e.statusCode === 404 || e.statusCode === 410) { await d.ref.delete(); gone++; }
      else failed++;
    }
  }
  if (!manual && (sent || !failed)) await sentRef.set({ date });
  log(`Phones reached: ${sent}, no longer registered: ${gone}, failed: ${failed}.`);
  if (failed) throw new Error('Some notifications could not be sent.');
}
