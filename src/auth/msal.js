import { PublicClientApplication, InteractionRequiredAuthError } from '@azure/msal-browser';

const {
  VUE_APP_AZURE_CLIENT_ID,
  VUE_APP_AZURE_TENANT_ID,
  VUE_APP_REDIRECT_URI,
  VUE_APP_POST_LOGOUT_REDIRECT_URI,
} = process.env;

export const msalInstance = new PublicClientApplication({
  auth: {
    clientId: VUE_APP_AZURE_CLIENT_ID,
    // authority: `https://login.microsoftonline.com/${VUE_APP_AZURE_TENANT_ID}`, 
    authority: `https://korudevau01.ciamlogin.com/d29a57ab-2ff2-4082-ac1a-9b78088efda9`,
    knownAuthorities: [`korudevau01.b2clogin.com`], 
    redirectUri: VUE_APP_REDIRECT_URI || window.location.origin,
    postLogoutRedirectUri: VUE_APP_POST_LOGOUT_REDIRECT_URI || window.location.origin,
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

export async function signOut() {
  await msalInstance.initialize();
  const acc = msalInstance.getActiveAccount() || msalInstance.getAllAccounts()[0];
  if (acc) await msalInstance.logoutPopup({ account: acc });
}
