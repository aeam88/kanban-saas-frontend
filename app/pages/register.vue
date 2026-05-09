<script setup lang="ts">
import { useAuthStore } from '~/stores/authStore';
import { Mail, Lock, User, UserPlus, ArrowRight } from 'lucide-vue-next';

const auth = useAuthStore();
const name = ref('');
const email = ref('');
const password = ref('');
const passwordConfirmation = ref('');
const isLoading = ref(false);
const error = ref('');

async function handleRegister() {
  isLoading.value = true;
  error.value = '';
  try {
    await auth.register({ 
      name: name.value, 
      email: email.value, 
      password: password.value,
      password_confirmation: passwordConfirmation.value
    });
    navigateTo('/workspaces');
  } catch (e: any) {
    if (e.response?._data?.message) {
      error.value = e.response._data.message;
    } else {
      error.value = 'Registration failed. Please check your information and try again.';
    }
  } finally {
    isLoading.value = false;
  }
}

definePageMeta({
  layout: false
});
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-base-200 p-4 relative overflow-hidden">
    <div class="card w-full max-w-md bg-base-100 shadow-2xl border border-base-300 relative z-10">
      <div class="card-body p-8 sm:p-12">
        <div class="flex flex-col items-center gap-4 mb-8">
          <div class="bg-primary p-4 rounded-2xl text-primary-content shadow-lg shadow-primary/20 scale-110">
            <UserPlus :size="32" />
          </div>
          <div class="text-center">
            <h1 class="text-3xl font-black tracking-tight">Create Account</h1>
            <p class="text-base-content/60 text-sm mt-1">Join us to start managing your projects</p>
          </div>
        </div>

        <BaseAlert v-if="error" type="error" class="mb-6">
          {{ error }}
        </BaseAlert>

        <form @submit.prevent="handleRegister" class="space-y-6">
          <div class="form-control">
            <label class="label mb-2">
              <span class="label-text font-semibold">Full Name</span>
            </label>
            <div class="relative group">
              <User class="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40 transition-colors group-focus-within:text-primary" :size="18" />
              <input 
                v-model="name"
                type="text" 
                placeholder="John Doe" 
                class="input input-bordered w-full pl-4 bg-base-200 border-base-300 focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all" 
                required 
              />
            </div>
          </div>

          <div class="form-control">
            <label class="label mb-2">
              <span class="label-text font-semibold">Email Address</span>
            </label>
            <div class="relative group">
              <Mail class="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40 transition-colors group-focus-within:text-primary" :size="18" />
              <input 
                v-model="email"
                type="email" 
                placeholder="you@example.com" 
                class="input input-bordered w-full pl-4 bg-base-200 border-base-300 focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all" 
                required 
              />
            </div>
          </div>

          <div class="form-control">
            <label class="label mb-2">
              <span class="label-text font-semibold">Password</span>
            </label>
            <div class="relative group">
              <Lock class="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40 transition-colors group-focus-within:text-primary" :size="18" />
              <input 
                v-model="password"
                type="password" 
                placeholder="••••••••" 
                class="input input-bordered w-full pl-4 bg-base-200 border-base-300 focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all" 
                required 
              />
            </div>
          </div>

          <div class="form-control">
            <label class="label mb-2">
              <span class="label-text font-semibold">Confirm Password</span>
            </label>
            <div class="relative group">
              <Lock class="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40 transition-colors group-focus-within:text-primary" :size="18" />
              <input 
                v-model="passwordConfirmation"
                type="password" 
                placeholder="••••••••" 
                class="input input-bordered w-full pl-4 bg-base-200 border-base-300 focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all" 
                required 
              />
            </div>
          </div>

          <button 
            type="submit" 
            class="btn btn-primary w-full gap-2 shadow-lg shadow-primary/20 h-12"
            :disabled="isLoading"
          >
            <span v-if="isLoading" class="loading loading-spinner"></span>
            <span v-else class="flex items-center gap-2 font-bold">
              Create Account <ArrowRight :size="18" />
            </span>
          </button>
        </form>

        <p class="text-center mt-8 text-sm text-base-content/60">
          Already have an account? 
          <NuxtLink to="/login" class="link link-primary font-bold no-underline hover:underline">Sign in</NuxtLink>
        </p>
      </div>
    </div>
  </div>
</template>
