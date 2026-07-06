<template>
  <div class="app-shell" :class="{ 'sidebar-collapsed': collapsed }">
    <aside class="sidebar desktop-sidebar">
      <div class="sidebar-brand"><AppLogo :compact="collapsed" /></div>

      <nav class="sidebar-nav">
        <router-link
          v-for="item in menu"
          :key="item.to"
          :to="item.to"
          class="nav-item"
          :title="collapsed ? item.label : ''"
        >
          <span class="nav-icon"><component :is="item.icon" /></span>
          <span class="nav-label">{{ item.label }}</span>
          <b v-if="item.badge">{{ item.badge }}</b>
        </router-link>
      </nav>

      <div class="sidebar-foot">
        <button class="collapse-btn" @click="collapsed = !collapsed">
          <MenuFoldOutlined v-if="!collapsed" />
          <MenuUnfoldOutlined v-else />
          <span>Thu gọn</span>
        </button>
        <button class="sidebar-user" type="button" @click="profileMenuOpen = true">
          <EmployeeAvatar :name="displayName" :src="avatarUrl" :size="38" />
          <span class="sidebar-user-copy">
            <strong>{{ displayName }}</strong>
            <small>{{ roleName }}</small>
          </span>
        </button>
      </div>
    </aside>

    <a-drawer v-model:open="mobileOpen" placement="left" :closable="false" width="286" class="mobile-nav-drawer">
      <div class="mobile-drawer-head">
        <AppLogo />
        <a-button type="text" shape="circle" @click="mobileOpen = false"><CloseOutlined /></a-button>
      </div>
      <nav class="mobile-nav">
        <router-link v-for="item in menu" :key="item.to" :to="item.to" @click="mobileOpen = false">
          <component :is="item.icon" /><span>{{ item.label }}</span>
        </router-link>
      </nav>
      <button class="mobile-logout" @click="doLogout"><LogoutOutlined /> Đăng xuất</button>
    </a-drawer>

    <section class="app-stage">
      <header class="topbar glass-topbar">
        <div class="topbar-left">
          <a-button class="mobile-menu-btn" type="text" shape="circle" @click="mobileOpen = true"><MenuOutlined /></a-button>
          <div>
            <span class="topbar-kicker">{{ roleName }} workspace</span>
            <strong>{{ route.meta.title || 'Tổng quan' }}</strong>
          </div>
        </div>

        <div class="topbar-actions">
          <a-badge :count="unreadCount" :overflow-count="99">
            <a-button shape="circle" class="icon-btn" @click="notificationsOpen = true"><BellOutlined /></a-button>
          </a-badge>

          <a-dropdown v-model:open="profileMenuOpen" placement="bottomRight" trigger="click">
            <button class="user-menu">
              <EmployeeAvatar :name="displayName" :src="avatarUrl" :size="42" />
              <span class="user-copy"><strong>{{ displayName }}</strong><small>{{ roleName }}</small></span>
              <DownOutlined class="user-chevron" />
            </button>
            <template #overlay>
              <a-menu class="premium-user-menu">
                <a-menu-item disabled>
                  <div class="menu-account-head">
                    <EmployeeAvatar :name="displayName" :src="avatarUrl" :size="46" />
                    <span><strong>{{ displayName }}</strong><small>{{ accountEmail || auth.username }}</small></span>
                  </div>
                </a-menu-item>
                <a-menu-divider />
                <a-menu-item v-if="auth.employeeId" @click="router.push('/app/profile')"><UserOutlined /> Hồ sơ của tôi</a-menu-item>
                <a-menu-item @click="passwordOpen = true"><LockOutlined /> Đổi mật khẩu</a-menu-item>
                <a-menu-divider />
                <a-menu-item danger @click="doLogout"><LogoutOutlined /> Đăng xuất</a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
        </div>
      </header>

      <main class="app-content"><router-view /></main>

      <nav class="mobile-bottom-nav">
        <router-link v-for="item in mobileMenu" :key="item.to" :to="item.to">
          <component :is="item.icon" /><span>{{ item.short || item.label }}</span>
        </router-link>
      </nav>
    </section>

    <a-drawer v-model:open="notificationsOpen" title="Trung tâm thông báo" width="420">
      <template #extra><a-button type="link" :loading="loadingNotifs" @click="loadNotifications">Làm mới</a-button></template>
      <div class="notification-list">
        <button v-for="item in notifications" :key="item.id" class="notification-card" :class="{ unread: !item.isRead }" @click="markRead(item)">
          <span class="notif-icon"><BellOutlined /></span>
          <span><strong>{{ item.title }}</strong><p>{{ item.message }}</p><small>{{ dateTime(item.createdAt) }}</small></span>
        </button>
        <a-empty v-if="!loadingNotifs && !notifications.length" description="Bạn chưa có thông báo" />
        <a-skeleton v-if="loadingNotifs" active :paragraph="{ rows: 6 }" />
      </div>
    </a-drawer>

    <a-modal v-model:open="passwordOpen" title="Đổi mật khẩu đăng nhập" :confirm-loading="changingPassword" ok-text="Đổi mật khẩu" cancel-text="Hủy" @ok="changePassword">
      <a-alert class="password-note" type="info" show-icon message="Sau khi đổi mật khẩu, tất cả phiên đăng nhập cũ sẽ hết hiệu lực." />
      <a-form layout="vertical">
        <a-form-item label="Mật khẩu hiện tại"><a-input-password v-model:value="passwordForm.currentPassword" autocomplete="current-password" /></a-form-item>
        <a-form-item label="Mật khẩu mới"><a-input-password v-model:value="passwordForm.newPassword" autocomplete="new-password" /></a-form-item>
        <a-form-item label="Nhập lại mật khẩu mới"><a-input-password v-model:value="passwordForm.confirmPassword" autocomplete="new-password" /></a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import {
  AppstoreOutlined, ApartmentOutlined, BellOutlined, CalendarOutlined, ClockCircleOutlined,
  CloseOutlined, DollarOutlined, DownOutlined, IdcardOutlined, LockOutlined, LogoutOutlined,
  MenuFoldOutlined, MenuOutlined, MenuUnfoldOutlined, SettingOutlined, TeamOutlined,
  UserOutlined, VideoCameraOutlined,
} from '@ant-design/icons-vue'
import AppLogo from '../components/AppLogo.vue'
import EmployeeAvatar from '../components/EmployeeAvatar.vue'
import { useAuthStore } from '../stores/authStore'
import { attendanceService, hrService } from '../services/api'
import { dateTime, errorMessage } from '../utils/helpers'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()
const collapsed = ref(localStorage.getItem('wlpro_sidebar') === '1')
const mobileOpen = ref(false)
const notificationsOpen = ref(false)
const profileMenuOpen = ref(false)
const passwordOpen = ref(false)
const changingPassword = ref(false)
const notifications = ref([])
const loadingNotifs = ref(false)
const profile = ref(null)
const passwordForm = reactive({ currentPassword: '', newPassword: '', confirmPassword: '' })

watch(collapsed, (value) => localStorage.setItem('wlpro_sidebar', value ? '1' : '0'))

const roleName = computed(() => ({ Admin: 'Quản trị viên', HR: 'Nhân sự', Manager: 'Quản lý', Employee: 'Nhân viên' }[auth.role] || auth.role))
const displayName = computed(() => profile.value?.employee?.fullName || auth.username)
const avatarUrl = computed(() => profile.value?.employee?.avatarUrl || '')
const accountEmail = computed(() => profile.value?.account?.email || auth.user?.email || '')

const allItems = {
  dashboard: { label: 'Tổng quan', short: 'Trang chủ', to: '/app', icon: AppstoreOutlined },
  people: { label: 'Nhân sự', to: '/app/people', icon: TeamOutlined },
  departments: { label: 'Cơ cấu tổ chức', to: '/app/departments', icon: ApartmentOutlined },
  attendance: { label: 'Chấm công', to: '/app/attendance', icon: IdcardOutlined },
  leave: { label: 'Nghỉ phép', to: '/app/leave', icon: CalendarOutlined },
  overtime: { label: 'Tăng ca', to: '/app/overtime', icon: ClockCircleOutlined },
  meetings: { label: 'Cuộc họp', to: '/app/meetings', icon: VideoCameraOutlined },
  payroll: { label: 'Tiền lương', to: '/app/payroll', icon: DollarOutlined },
  policy: { label: 'Chính sách lương', to: '/app/policy', icon: SettingOutlined },
  profile: { label: 'Hồ sơ của tôi', short: 'Hồ sơ', to: '/app/profile', icon: UserOutlined },
}

const menu = computed(() => ({
  Admin: ['dashboard', 'people', 'departments', 'attendance', 'leave', 'overtime', 'meetings', 'payroll', 'policy'],
  HR: ['dashboard', 'people', 'departments', 'attendance', 'leave', 'overtime', 'payroll', 'policy'],
  Manager: ['dashboard', 'people', 'attendance', 'leave', 'overtime', 'meetings', 'payroll', 'profile'],
  Employee: ['dashboard', 'attendance', 'leave', 'overtime', 'meetings', 'payroll', 'profile'],
}[auth.role] || ['dashboard']).map((key) => allItems[key]))

const mobileMenu = computed(() => {
  const keys = auth.role === 'Employee'
    ? ['dashboard', 'attendance', 'leave', 'payroll', 'profile']
    : auth.role === 'Manager'
      ? ['dashboard', 'people', 'leave', 'meetings', 'payroll']
      : ['dashboard', 'people', 'attendance', 'payroll', 'policy']
  return keys.map((key) => allItems[key])
})

const unreadCount = computed(() => notifications.value.filter((item) => !item.isRead).length)

async function loadProfile() {
  if (!auth.employeeId) {
    profile.value = null
    return
  }
  try { profile.value = await hrService.employee(auth.employeeId) } catch { profile.value = null }
}

async function loadNotifications() {
  if (!auth.employeeId) { notifications.value = []; return }
  loadingNotifs.value = true
  try { notifications.value = await attendanceService.notifications(false, 50) } catch { notifications.value = [] } finally { loadingNotifs.value = false }
}

async function markRead(item) {
  if (!item.isRead) {
    try { await attendanceService.readNotification(item.id); item.isRead = true } catch { /* làm mới ở lần sau */ }
  }
}

async function changePassword() {
  if (!passwordForm.currentPassword || passwordForm.newPassword.length < 6) {
    message.warning('Mật khẩu mới phải có ít nhất 6 ký tự.')
    return
  }
  if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    message.warning('Hai lần nhập mật khẩu mới chưa khớp.')
    return
  }
  changingPassword.value = true
  try {
    await hrService.changePassword({ currentPassword: passwordForm.currentPassword, newPassword: passwordForm.newPassword })
    message.success('Đổi mật khẩu thành công. Vui lòng đăng nhập lại.')
    passwordOpen.value = false
    setTimeout(doLogout, 500)
  } catch (error) {
    message.error(errorMessage(error))
  } finally {
    changingPassword.value = false
  }
}

function doLogout() {
  auth.logout()
  router.replace('/')
}

function profileUpdated() { loadProfile() }

onMounted(() => {
  loadNotifications()
  loadProfile()
  window.addEventListener('wlpro:profile-updated', profileUpdated)
})
onBeforeUnmount(() => window.removeEventListener('wlpro:profile-updated', profileUpdated))
</script>
