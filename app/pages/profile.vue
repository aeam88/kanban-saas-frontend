<script setup lang="ts">
import { useAuthStore } from '~/stores/authStore';
import { useToastStore } from '~/stores/toastStore';
import { User, Mail, Shield, Camera, Loader2, Save, Trash2, FolderKanban, LayoutDashboard } from 'lucide-vue-next';

const auth = useAuthStore();
const toast = useToastStore();

const isUpdating = ref(false);
const form = ref({
  name: auth.user?.name || '',
  email: auth.user?.email || ''
});

const handleUpdateProfile = async () => {
  if (!form.value.name.trim() || !form.value.email.trim()) return;
  
  isUpdating.value = true;
  try {
    await auth.updateProfile(form.value);
    toast.success('Profile updated successfully');
  } catch (error: any) {
    toast.error(error.response?.data?.message || 'Failed to update profile');
  } finally {
    isUpdating.value = false;
  }
};
</script>

<template>
  <div class="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
    <div class="flex flex-col md:flex-row md:items-end gap-6 bg-base-100 p-8 rounded-3xl border border-base-300 shadow-sm relative overflow-hidden">
      <div class="absolute top-0 right-0 p-8 opacity-5">
        <User :size="160" />
      </div>
      
      <div class="relative group">
        <div class="w-32 h-32 rounded-3xl bg-primary text-primary-content flex items-center justify-center font-black text-5xl shadow-2xl shadow-primary/20 overflow-hidden border-4 border-base-100">
          <img v-if="auth.user?.name" :src="`https://api.dicebear.com/7.x/avataaars/svg?seed=${auth.user.name}`" class="w-full h-full object-cover" />
          <span v-else>{{ auth.user?.name?.charAt(0) || 'U' }}</span>
        </div>
        <button class="absolute -bottom-2 -right-2 btn btn-circle btn-sm btn-primary border-4 border-base-100 shadow-xl opacity-0 group-hover:opacity-100 transition-all">
          <Camera :size="14" />
        </button>
      </div>

      <div class="flex-1 space-y-1 relative z-10">
        <div class="badge badge-primary badge-outline font-black uppercase tracking-widest text-[10px] px-3 py-3 mb-2">Member Profile</div>
        <h1 class="text-4xl font-black tracking-tight">{{ auth.user?.name }}</h1>
        <p class="text-base-content/50 font-medium flex items-center gap-2">
          <Mail :size="16" /> {{ auth.user?.email }}
        </p>
      </div>

      <div class="flex items-center gap-2 relative z-10">
        <div class="bg-success/10 text-success px-4 py-2 rounded-xl flex items-center gap-2 text-xs font-black uppercase tracking-widest">
          <Shield :size="14" /> Active
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div class="lg:col-span-2 space-y-6">
        <div class="bg-base-100 rounded-3xl border border-base-300 shadow-sm overflow-hidden">
          <div class="p-8 border-b border-base-300 bg-base-200/30">
            <h2 class="text-xl font-black tracking-tight">Personal Information</h2>
            <p class="text-xs text-base-content/50 font-medium mt-1">Update your personal details and how others see you.</p>
          </div>
          
          <form @submit.prevent="handleUpdateProfile" class="p-8 space-y-6">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="form-control w-full">
                <label class="label">
                  <span class="label-text font-black text-[10px] uppercase tracking-widest text-base-content/40 px-1">Full Name</span>
                </label>
                <div class="relative">
                  <User class="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/30" :size="18" />
                  <input 
                    v-model="form.name"
                    type="text" 
                    placeholder="John Doe" 
                    class="input input-bordered w-full pl-12 bg-base-200/30 border-base-300 focus:border-primary rounded-2xl font-medium"
                    required
                  />
                </div>
              </div>

              <div class="form-control w-full">
                <label class="label">
                  <span class="label-text font-black text-[10px] uppercase tracking-widest text-base-content/40 px-1">Email Address</span>
                </label>
                <div class="relative">
                  <Mail class="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/30" :size="18" />
                  <input 
                    v-model="form.email"
                    type="email" 
                    placeholder="john@example.com" 
                    class="input input-bordered w-full pl-12 bg-base-200/30 border-base-300 focus:border-primary rounded-2xl font-medium"
                    required
                  />
                </div>
              </div>
            </div>

            <div class="flex justify-end pt-4">
              <button 
                type="submit" 
                class="btn btn-primary px-8 rounded-2xl font-black shadow-lg shadow-primary/20 gap-2"
                :disabled="isUpdating"
              >
                <Loader2 v-if="isUpdating" class="animate-spin" :size="18" />
                <Save v-else :size="18" />
                {{ isUpdating ? 'Saving Changes...' : 'Save Changes' }}
              </button>
            </div>
          </form>
        </div>

        <div class="bg-error/5 rounded-3xl border border-error/20 p-8 space-y-4">
          <div class="flex items-start gap-4">
            <div class="bg-error/20 text-error p-3 rounded-2xl">
              <Trash2 :size="24" />
            </div>
            <div>
              <h3 class="text-lg font-black text-error">Danger Zone</h3>
              <p class="text-sm text-error/60 font-medium">Once you delete your account, there is no going back. Please be certain.</p>
            </div>
          </div>
          <div class="flex justify-end">
            <button class="btn btn-error btn-ghost bg-error/10 hover:bg-error hover:text-error-content rounded-2xl font-black text-xs uppercase tracking-widest">
              Delete Account
            </button>
          </div>
        </div>
      </div>
      <div class="space-y-6">
        <div class="bg-base-100 rounded-3xl border border-base-300 p-8 space-y-6 shadow-sm">
          <h3 class="text-[10px] font-black text-base-content/40 uppercase tracking-widest">Account Overview</h3>
          
          <div class="space-y-4">
            <div class="flex items-center justify-between p-4 bg-base-200/50 rounded-2xl">
              <div class="flex items-center gap-3">
                <div class="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                  <FolderKanban :size="16" />
                </div>
                <span class="text-sm font-bold">Workspaces</span>
              </div>
              <span class="text-lg font-black">3</span>
            </div>
            
            <div class="flex items-center justify-between p-4 bg-base-200/50 rounded-2xl">
              <div class="flex items-center gap-3">
                <div class="w-8 h-8 rounded-lg bg-info/10 text-info flex items-center justify-center">
                  <LayoutDashboard :size="16" />
                </div>
                <span class="text-sm font-bold">Tasks Created</span>
              </div>
              <span class="text-lg font-black">124</span>
            </div>
          </div>
        </div>

        <div class="bg-primary p-8 rounded-3xl text-primary-content space-y-4 shadow-xl shadow-primary/20 relative overflow-hidden group">
          <div class="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
            <Shield :size="100" />
          </div>
          <h3 class="text-xl font-black tracking-tight relative z-10">Pro Features</h3>
          <p class="text-sm font-medium text-primary-content/80 relative z-10">You're currently on the Pro plan. Enjoy unlimited workspaces and tasks!</p>
          <button class="btn btn-white btn-sm bg-white border-none text-primary hover:bg-white/90 rounded-xl font-black text-[10px] uppercase tracking-widest relative z-10">
            View Billing
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.btn-white {
  background-color: white !important;
  color: var(--p) !important;
}
</style>
