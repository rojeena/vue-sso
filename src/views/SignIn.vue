<template>
  <section class="card">
    <h1>Sign in</h1>
    <p>Use your Microsoft (Entra ID) work/school account from your org.</p>

    <div style="margin-top:16px;">
      <button class="btn primary" :disabled="loading" @click="go">
        {{ loading ? 'Opening Microsoft…' : 'Sign in with Microsoft' }}
      </button>
      <router-link to="/" class="btn" style="text-decoration:none;">Go to Home</router-link>
    </div>

    <div v-if="error" style="margin-top:16px; padding:12px; border:1px solid #fca5a5; border-radius:8px; background:#fee2e2;">
      <strong>Sign-in error:</strong>
      <pre class="code" style="white-space:pre-wrap; margin:0;">{{ error }}</pre>
    </div>
  </section>
</template>

<script>
import { signIn, isLoggedIn, exchangeIdTokenForSession } from '../auth/msal';
import { getSignedInEmail } from '../auth/msal';

const email = getSignedInEmail();
console.log('Signed-in user email:', email);

export default {
  name: 'SignIn',
  data: () => ({ loading: false, error: '' }),
  methods: {
    async go() {
      this.error = ''; this.loading = true;
      try {
        await signIn();
        if (isLoggedIn()) {
          const sessionToken = await exchangeIdTokenForSession();
          // Save and use session token for all API calls:
          localStorage.setItem('sessionToken', sessionToken);
          this.$router.push({ name: 'Home' });
        }
      } catch (e) {
        this.error = (e && (e.message || e.errorMessage)) || String(e);
      } finally {
        this.loading = false;
      }
    }
  }
};
</script>

<style scoped>
.card { background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:20px; }
.btn { display:inline-block; padding:10px 14px; border-radius:10px; border:1px solid #d1d5db; background:#fff; font-weight:600; cursor:pointer; }
.btn.primary { background:#2563eb; border-color:#2563eb; color:#fff; }
.btn + .btn { margin-left:10px; }
.code { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
</style>
