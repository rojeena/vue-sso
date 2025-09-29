import Vue from 'vue';
import App from './App.vue';
import router from './router';

Vue.config.productionTip = false;

// Popup flow only (no redirect handler needed)
new Vue({ router, render: h => h(App) }).$mount('#app');
