import Vue from 'vue';
import Router from 'vue-router';
import SignIn from '../views/SignIn.vue';
import HomeView from '../views/HomeView.vue';
import { msalInstance } from '../auth/msal';

Vue.use(Router);

const router = new Router({
  mode: 'history',
  routes: [
    { path: '/signin', name: 'SignIn', component: SignIn },
    { path: '/', name: 'Home', component: HomeView, meta: { requiresAuth: true } },
    { path: '*', redirect: '/' },
  ],
});

router.beforeEach((to, from, next) => {
  if (to.matched.some(r => r.meta.requiresAuth)) {
    const acc = msalInstance.getActiveAccount() || msalInstance.getAllAccounts()[0];
    if (!acc) return next({ name: 'SignIn' });
  }
  next();
});

export default router;
