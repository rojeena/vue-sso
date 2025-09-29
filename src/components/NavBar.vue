<template>
  <header class="nav">
    <div class="inner">
      <div class="brand">my-app</div>
      <div>
        <span v-if="account" class="user">Hello, {{ displayName }}</span>
        <button v-if="!account" class="btn primary" @click="signIn">Sign in with Microsoft</button>
        <button v-else class="btn" @click="signOut">Sign out</button>
      </div>
    </div>
  </header>
</template>

<script>
import { ensureActiveAccount, msalInstance, loginRequest } from '@/auth/msal';
export default {
  name: 'NavBar',
  data() { return { account: null }; },
  computed: {
    displayName() { return (this.account && (this.account.name || this.account.username)) || ''; }
  },
  methods: {
    async refreshAccount() { this.account = await ensureActiveAccount(); },
    async signIn() {
      try { await msalInstance.loginPopup(loginRequest); await this.refreshAccount(); }
      catch (e) { console.error(e); }
    },
    async signOut() {
      const active = msalInstance.getActiveAccount();
      await msalInstance.logoutPopup({ account: active });
      this.account = null;
    }
  },
  async mounted() { await this.refreshAccount(); }
};
</script>
