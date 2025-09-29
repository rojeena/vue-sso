<template>
  <section class="card">
    <h1>Home (Protected)</h1>
    <p>If you can see this, you're signed in to your tenant.</p>
    <div style="margin-top:12px;">
      <button class="btn" @click="logout">Sign out</button>
    </div>
  </section>
</template>

<script>
import { signOut } from '../auth/msal';
export default {
  name: 'HomeView',
  methods: {
    async logout() { await signOut(); this.$router.push({ name: 'SignIn' }); }
  }
};
</script>

<style scoped>
.card { background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:20px; }
.btn { display:inline-block; padding:10px 14px; border-radius:10px; border:1px solid #d1d5db; background:#fff; font-weight:600; cursor:pointer; }
</style>
