// Google sign-in and the shared events, in the same Firebase project as the shopping list.
const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join('');

export async function cloudStore(config) {
  const fb = await import('./vendor/firebase.js');
  const app = fb.initializeApp(config);
  const auth = fb.getAuth(app);
  const db = fb.initializeFirestore(app, { localCache: fb.persistentLocalCache({ tabManager: fb.persistentMultipleTabManager() }) });
  const ref = id => fb.doc(db, 'calendar', id);

  async function identify(u) {
    const email = (u.email || '').toLowerCase(), key = 'calendar-name-' + u.uid;
    try {
      const snap = await fb.getDoc(fb.doc(db, 'members', email));
      if (snap.exists() && snap.data().name) {
        const name = String(snap.data().name);
        try { localStorage.setItem(key, name); } catch {}
        return { state: 'in', name, email };
      }
      try { localStorage.removeItem(key); } catch {}
      return { state: 'denied', email };
    } catch (e) {
      if (e.code === 'permission-denied') return { state: 'denied', email };
      let name = null;                       // offline: use the name from last time
      try { name = localStorage.getItem(key); } catch {}
      return name ? { state: 'in', name, email } : { state: 'offline', email };
    }
  }

  return {
    newId,
    start(cb) {
      let turn = 0;
      fb.onAuthStateChanged(auth, async u => {
        const mine = ++turn;
        const result = u ? await identify(u) : { state: 'out' };
        if (mine === turn) cb(result);
      });
    },
    signIn() {
      const google = new fb.GoogleAuthProvider();
      google.setCustomParameters({ prompt: 'select_account' });
      return fb.signInWithPopup(auth, google);
    },
    signOut: () => fb.signOut(auth),
    watch: (cb, fail) => fb.onSnapshot(fb.collection(db, 'calendar'),
      s => cb(s.docs.map(d => ({ id: d.id, ...d.data() }))), fail),
    put: ({ id, ...data }) => fb.setDoc(ref(id), data),
    remove: id => fb.deleteDoc(ref(id)),
    // Shopping list: the same documents as in the family-shopping app.
    watchItems: (cb, fail) => fb.onSnapshot(fb.collection(db, 'items'),
      s => cb(s.docs.map(d => ({ id: d.id, ...d.data() }))), fail),
    putItems(list) {
      const b = fb.writeBatch(db);
      for (const { id, ...data } of list) b.set(fb.doc(db, 'items', id), data);
      return b.commit();
    },
    patchItem: (id, change) => fb.updateDoc(fb.doc(db, 'items', id), change),
    removeItems(ids) {
      const b = fb.writeBatch(db);
      ids.forEach(id => b.delete(fb.doc(db, 'items', id)));
      return b.commit();
    },
    watchVotes: (cb, fail) => fb.onSnapshot(fb.collection(db, 'votes'), s => cb(s.docs.map(d => d.data())), fail),
    vote: v => fb.setDoc(fb.doc(db, 'votes', v.date + '_' + v.name), v),
    removeVote: (date, name) => fb.deleteDoc(fb.doc(db, 'votes', date + '_' + name)),
    async pushKey() {
      const snap = await fb.getDoc(fb.doc(db, 'calendarSettings', 'push'));
      return snap.exists() ? snap.data().publicKey : null;
    },
    saveDevice: ({ id, ...data }) => fb.setDoc(fb.doc(db, 'calendarDevices', id), data),
    removeDevice: id => fb.deleteDoc(fb.doc(db, 'calendarDevices', id)),
  };
}
