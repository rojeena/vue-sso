<template>
  <section class="card">
    <h1>Home (Protected)</h1>
    <p>If you can see this, you're signed in to your tenant.</p>

    <div class="row">
      <button class="btn" @click="loadDevices" :disabled="loading">
        {{ loading ? 'Loading…' : 'Load devices' }}
      </button>
      <button class="btn outline" @click="logout">Sign out</button>
    </div>

    <p v-if="error" class="err">⚠️ {{ error }}</p>

    <div v-if="items && items.length" class="list">
      <h3>Devices (showing {{ items.length }}):</h3>
      <ul>
        <li v-for="d in items" :key="d.id || d._id">
          <code>{{ d.id || d._id }}</code>
          <span>— {{ d.name || d.deviceName || '(no name)' }}</span>
        </li>
      </ul>
    </div>

    <div v-if="devices" class="result">
      <div class="meta"><strong>Raw response preview</strong></div>
      <pre class="pre">{{ devices | pretty }}</pre>
    </div>
  </section>
</template>

<script>
import { signOut } from '../auth/msal';

export default {
  name: 'HomeView',
  data() {
    return {
      loading: false,
      error: '',
      devices: null,
      items: [],
    };
  },
  filters: {
    pretty(v) {
      try { return JSON.stringify(v, null, 2); } catch { return String(v); }
    }
  },
  methods: {
    async logout() {
      await signOut();
      this.$router.push({ name: 'SignIn' });
    },

    async loadDevices() {
      this.error = '';
      this.loading = true;
      this.devices = null;
      this.items = [];

      try {
        const token =
          (this.$root?.session && this.$root.session.token) ||
          localStorage.getItem('sessionToken');

        if (!token) throw new Error('No session token found — sign in again.');

        const base = 'https://api.dev-au-v3.n2n.nnnco.io/v3/api/core/devices';
        const params = new URLSearchParams({
          skip: String(0),
          limit: String(50), // show up to 50
          _ts: String(Date.now())
        });

        const resp = await fetch(`${base}?${params.toString()}`, {
          method: 'GET',
          headers: { Authorization: `Bearer ${token}` }
        });

        if (!resp.ok) {
          const text = await resp.text().catch(() => '');
          throw new Error(`API ${resp.status} ${resp.statusText}${text ? ': ' + text : ''}`);
        }

        const json = await resp.json();
        this.devices = json;

        // Console log the full payload for debugging
        /* eslint-disable no-console */
        console.log('[Devices] full response:', json);

        // Try to normalize a list to render
        const arr =
          (Array.isArray(json?.items) && json.items) ||
          (Array.isArray(json) && json) ||
          (Array.isArray(json?.data) && json.data) ||
          [];

        this.items = arr.map(x => ({
          id: x.id ?? x._id ?? x.deviceId ?? x.devEui ?? x.serial ?? Math.random().toString(36).slice(2),
          name: x.name ?? x.deviceName ?? x.description ?? ''
        }));
      } catch (e) {
        this.error = e && e.message ? e.message : String(e);
        console.error('[Devices] load error:', e);
      } finally {
        this.loading = false;
      }
    }
  },
  mounted() {
    // auto-load; comment if you prefer manual
    this.loadDevices();
  }
};
</script>

<style scoped>
.card { background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:20px; }
.row { display:flex; gap:10px; margin-top:12px; }
.btn { display:inline-block; padding:10px 14px; border-radius:10px; border:1px solid #d1d5db; background:#fff; font-weight:600; cursor:pointer; }
.btn.outline { background:#fff; }
.err { margin-top:12px; color:#b91c1c; font-weight:600; }
.list { margin-top:16px; }
.list ul { padding-left: 18px; }
.list li { margin: 4px 0; }
.pre { white-space:pre-wrap; background:#0b1020; color:#e5e7eb; border-radius:10px; padding:12px; overflow:auto; }
.meta { margin: 10px 0; }
</style>
