/* ============================================================
   session.js  -  shared by login page and dashboard
   Keeps track of who is logged in (stored in the browser).
   ============================================================ */
const Session = {
  KEY: 'ip_session',
  get()        { try { return JSON.parse(localStorage.getItem(this.KEY)); } catch (e) { return null; } },
  set(email, name) { try { localStorage.setItem(this.KEY, JSON.stringify({ email, name, t: Date.now() })); } catch (e) {} },
  clear()      { try { localStorage.removeItem(this.KEY); } catch (e) {} }
};

/* Use on pages that need a login (dashboard) */
function requireLogin() {
  const s = Session.get();
  if (!s || !s.email) location.replace('index.html');
}
