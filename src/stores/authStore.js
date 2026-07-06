import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { hrApi } from '../api/http'
import { claim, decodeJwt } from '../utils/jwt'

const ROLE_CLAIM = 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role'
const NAME_CLAIM = 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('wlpro_token') || '')
  const saved = localStorage.getItem('wlpro_user')
  const user = ref(saved ? JSON.parse(saved) : null)
  const payload = computed(() => decodeJwt(token.value))
  const rawRole = computed(() => claim(payload.value, [ROLE_CLAIM, 'role', 'roles']) || user.value?.roles?.[0] || '')
  const role = computed(() => Array.isArray(rawRole.value) ? rawRole.value[0] : rawRole.value)
  const username = computed(() => claim(payload.value, [NAME_CLAIM, 'unique_name', 'name']) || user.value?.userName || 'Người dùng')
  const employeeId = computed(() => claim(payload.value, ['EmployeeId', 'employeeId']) || user.value?.employeeId || null)
  const departmentId = computed(() => claim(payload.value, ['DepartmentId', 'departmentId']) || null)
  const positionCode = computed(() => claim(payload.value, ['PositionCode', 'positionCode']) || null)
  const isAuthenticated = computed(() => Boolean(token.value))
  const isAdmin = computed(() => role.value === 'Admin')
  const isHR = computed(() => role.value === 'HR')
  const isManager = computed(() => role.value === 'Manager')
  const isEmployee = computed(() => role.value === 'Employee')

  async function login(credentials) {
    const result = await hrApi.post('/api/auth/login', credentials)
    token.value = result.token
    user.value = result.user
    localStorage.setItem('wlpro_token', result.token)
    localStorage.setItem('wlpro_user', JSON.stringify(result.user))
    return result
  }
  function logout() {
    token.value = ''
    user.value = null
    localStorage.removeItem('wlpro_token')
    localStorage.removeItem('wlpro_user')
  }
  return { token, user, payload, role, username, employeeId, departmentId, positionCode, isAuthenticated, isAdmin, isHR, isManager, isEmployee, login, logout }
})
