/* Firebase web config for the one fiveinnolabs account (ai-badge-2026). Public by design, kept out of git because the
   secret scanner flags the key; recreate from GET https://aireckon.ing/api/auth/config if missing (Parents Ask's pattern). */
var firebaseConfig = {"apiKey": "AIzaSyB2KopG32ymOjNXtk6G0zwtJikPcvt_0fU", "authDomain": "ai-badge-2026.firebaseapp.com", "projectId": "ai-badge-2026", "appId": "1:835112059960:web:1c30e27f6daff9f55292cd"};
function initFirebase() { if (!firebase.apps.length) firebase.initializeApp(firebaseConfig); }
initFirebase();
