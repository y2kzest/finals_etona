<template>
  <div style="max-width:420px;margin:48px auto;padding:16px;border:1px solid #eee;border-radius:8px">
    <h2>Login</h2>
    <form @submit.prevent="loginbtn">
      <div style="margin-bottom:12px">
        <label>Email or Username</label>
        <input v-model="email" placeholder="e.g., admin@example.com" required style="width:100%;padding:8px" />
      </div>
      <div style="margin-bottom:12px">
        <label>Password</label>
        <input v-model="password" type="password" required style="width:100%;padding:8px" />
      </div>
      <v-btn
            color="primary"
            elevation="2"
            class="mb-6 login-btn"
            @click="loginbtn"
          >
            Login
          </v-btn>
    </form>
    <v-snackbar v-model="snackbar" :color="snackbarColor">
      {{ snackbarMessage }}
    </v-snackbar>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
const email = ref('admin') // static default
const password = ref('Admin123') // static default
const router = useRouter();
definePageMeta({
  layout: 'auth'
});

const snackbar = ref(false);
const snackbarMessage = ref('');
const snackbarColor = ref('error');

const loginbtn = async () => {

  // Validate email and password
  if (!email.value || !password.value) {
    snackbarMessage.value = 'Please fill in both email and password fields.';
    snackbarColor.value = 'warning';
    snackbar.value = true;
    return;
  }

  try {
    const response = await fetch('http://localhost:1337/api/auth/local', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        identifier: email.value,
        password: password.value,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || 'Login failed');
    }

    const data = await response.json();
    const token = data.jwt;
    if (!token) {
      throw new Error('No token received');
    }

    console.log('Login successful, token:', token);
    localStorage.setItem('token', token);
    snackbarMessage.value = 'Successfully logged in!';
    snackbarColor.value = 'success';
    snackbar.value = true;

    // Delay for change route
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Redirect to the dashboard
    router.push('/dashboard');
  } catch (error: any) {
    // Handle error (e.g., wrong credentials)
    console.error(error.message);
    snackbarMessage.value = error.message;
    snackbarColor.value = 'error';
    snackbar.value = true;
  }
};
</script>