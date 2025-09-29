<template>
  <div id="app">
    <main class="container">
      <router-view />
    </main>
  </div>
</template>

<script>
export default {};
</script>

<style>
:root { --bg:#f7f7fb; --fg:#222; }
html, body, #app { height:100%; margin:0; }
body { background:var(--bg); color:var(--fg); font-family:-apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif; }
.container { width:min(960px,92%); margin:24px auto; }
</style>
