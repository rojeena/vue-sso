import { PublicClientApplication, InteractionRequiredAuthError } from '@azure/msal-browser';

const {
  VUE_APP_AZURE_CLIENT_ID,
  VUE_APP_AZURE_TENANT_ID,
  VUE_APP_REDIRECT_URI,
  VUE_APP_POST_LOGOUT_REDIRECT_URI,
} = process.env;

const tenant = 'korudevau01';
const policy = 'B2C-Sign-in';
const domain = 'korudevau01.ciamlogin.com';

// export const msalInstance = new PublicClientApplication({
//   auth: {
//     clientId: VUE_APP_AZURE_CLIENT_ID,
//     //authority: `https://login.microsoftonline.com/d29a57ab-2ff2-4082-ac1a-9b78088efda9`, 
//     // authority: `https://korudevau01.ciamlogin.com/d29a57ab-2ff2-4082-ac1a-9b78088efda9`,
//     // knownAuthorities: [`korudevau01.b2clogin.com`], 
//     authority: `https://${domain}/${tenant}.onmicrosoft.com/${policy}`,
//     knownAuthorities: [domain],
//     redirectUri: VUE_APP_REDIRECT_URI || window.location.origin,
//     postLogoutRedirectUri: VUE_APP_POST_LOGOUT_REDIRECT_URI || window.location.origin,
//   },
//   cache: { cacheLocation: 'localStorage', storeAuthStateInCookie: false },
// });

const tenantId = 'd29a57ab-2ff2-4082-ac1a-9b78088efda9'; // your GUID
const host     = 'korudevau01.ciamlogin.com';            // your branded CIAM host

export const msalInstance = new PublicClientApplication({
  auth: {
    clientId:  'ee26c054-ffac-4cbe-b90d-25c5aaedcb37',
    authority: `https://${host}/${tenantId}`,            // ✅ no policy segment
    knownAuthorities: [host],                            // must match the host above
    redirectUri: process.env.VUE_APP_REDIRECT_URI || window.location.origin,
    postLogoutRedirectUri: process.env.VUE_APP_POST_LOGOUT_REDIRECT_URI || window.location.origin,
  },
  cache: { cacheLocation: 'localStorage', storeAuthStateInCookie: false },
});

export const loginRequest = { scopes: ['openid', 'profile'], prompt: 'select_account' };

export async function signIn() {
  await msalInstance.initialize();
  const res = await msalInstance.loginPopup(loginRequest);
  if (res?.account) msalInstance.setActiveAccount(res.account);
}

export function isLoggedIn() {
  return !!(msalInstance.getActiveAccount() || msalInstance.getAllAccounts()[0]);
}

export async function getToken() {
  await msalInstance.initialize();
  try {
    const s = await msalInstance.acquireTokenSilent(loginRequest);
    return s.accessToken;
  } catch (e) {
    if (e instanceof InteractionRequiredAuthError) {
      const p = await msalInstance.acquireTokenPopup(loginRequest);
      return p.accessToken;
    }
    throw e;
  }
}

export function getSignedInEmail() {
  const acc = msalInstance.getActiveAccount() || msalInstance.getAllAccounts()[0];
  if (!acc) return null;
  const c = acc.idTokenClaims || {};
  // prefer 'email' or first of 'emails[]', then fallbacks
  return c.email || (Array.isArray(c.emails) && c.emails[0]) || c.preferred_username || acc.username || null;
}

export async function signOut() {
  await msalInstance.initialize();
  const acc = msalInstance.getActiveAccount() || msalInstance.getAllAccounts()[0];
  if (acc) await msalInstance.logoutPopup({ account: acc });
}

export async function exchangeIdTokenForSession() {
  await msalInstance.initialize();

  // Make sure there is a signed-in account
  const account = msalInstance.getActiveAccount() || msalInstance.getAllAccounts()[0];
  if (!account) throw new Error('No signed-in account');

  // Acquire silently to ensure we have a fresh AuthenticationResult with idToken
  const result = await msalInstance.acquireTokenSilent(loginRequest);

  const idToken = result.idToken; // <-- send this to your backend
  if (!idToken) throw new Error('No id_token on MSAL result');

  // POST to your backend to get your session token
  const resp = await fetch('https://api.dev-au-v3.n2n.nnnco.io/v3/api/core/login/azure', { 
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id_token: idToken })
  });

  if (!resp.ok) {
    const txt = await resp.text();
    throw new Error(`Azure exchange failed: ${txt}`);
  }

  const { token } = await resp.json(); // <-- backend’s session token
  return token;
}

