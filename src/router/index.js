import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/authStore'

const routes = [
  { path: '/', name: 'landing', component: () => import('../views/public/LandingView.vue'), meta: { public: true, title: 'WLPRO HRM' } },
  { path: '/login', name: 'login', component: () => import('../views/auth/LoginView.vue'), meta: { public: true, title: 'Đăng nhập' } },
  {
    path: '/app',
    component: () => import('../layouts/RoleLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      { path: '', name: 'dashboard', component: () => import('../views/app/DashboardView.vue'), meta: { title: 'Tổng quan' } },
      { path: 'people', name: 'people', component: () => import('../views/app/PeopleView.vue'), meta: { title: 'Quản lý nhân sự', roles: ['Admin', 'HR', 'Manager'] } },
      { path: 'people/:id', name: 'employee-detail', component: () => import('../views/app/EmployeeDetailView.vue'), meta: { title: 'Hồ sơ nhân viên' } },
      { path: 'departments', name: 'departments', component: () => import('../views/app/DepartmentsView.vue'), meta: { title: 'Cơ cấu tổ chức', roles: ['Admin', 'HR'] } },
      { path: 'attendance', name: 'attendance', component: () => import('../views/app/AttendanceView.vue'), meta: { title: 'Chấm công' } },
      { path: 'leave', name: 'leave', component: () => import('../views/app/LeaveView.vue'), meta: { title: 'Nghỉ phép' } },
      { path: 'overtime', name: 'overtime', component: () => import('../views/app/OvertimeView.vue'), meta: { title: 'Tăng ca' } },
      { path: 'meetings', name: 'meetings', component: () => import('../views/app/MeetingsView.vue'), meta: { title: 'Cuộc họp', roles: ['Admin', 'Manager', 'Employee'] } },
      { path: 'payroll', name: 'payroll', component: () => import('../views/app/PayrollView.vue'), meta: { title: 'Tiền lương' } },
      { path: 'policy', name: 'policy', component: () => import('../views/app/PolicyView.vue'), meta: { title: 'Chính sách lương', roles: ['Admin', 'HR'] } },
      { path: 'profile', name: 'profile', component: () => import('../views/app/ProfileView.vue'), meta: { title: 'Hồ sơ của tôi', roles: ['Manager', 'Employee'] } },
    ],
  },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({ history: createWebHistory(), routes, scrollBehavior: () => ({ top: 0 }) })
router.beforeEach((to) => {
  const auth = useAuthStore()
  document.title = `${to.meta.title || 'WLPRO HRM'} · WLPRO`
  if (to.meta.public) {
    if (to.name === 'login' && auth.isAuthenticated) return '/app'
    return true
  }
  if (to.meta.requiresAuth && !auth.isAuthenticated) return { name: 'login', query: { redirect: to.fullPath } }
  const allowed = to.meta.roles
  if (allowed && !allowed.includes(auth.role)) return '/app'
  return true
})
export default router
