<template>
  <div class="login-focus-page">
    <div class="login-focus-grid"></div>
    <div class="login-focus-glow glow-a"></div>
    <div class="login-focus-glow glow-b"></div>
    <div class="login-focus-glow glow-c"></div>
    <div class="login-focus-beams" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="login-focus-orbits" aria-hidden="true"><span></span><span></span><span></span></div>
    <div class="login-focus-particles" aria-hidden="true">
      <i v-for="n in 20" :key="n" :style="particleStyle(n)"></i>
    </div>

    <router-link to="/" class="login-back-link"><ArrowLeftOutlined /> Trang giới thiệu</router-link>

    <main class="login-focus-stage">
      <section class="login-focus-card">
        <div class="login-focus-brand"><AppLogo /></div>
        <span class="login-focus-kicker"><i></i> SECURE WORKSPACE</span>
        <h1>Đăng nhập</h1>
        <p class="login-focus-subtitle">Tiếp tục vào không gian làm việc WLPRO của bạn.</p>

        <a-alert v-if="error" class="login-error" type="error" show-icon :message="error" closable @close="error = ''" />

        <a-form :model="form" layout="vertical" class="login-focus-form" @finish="submit" @finishFailed="onFinishFailed">
          <a-form-item label="Tên đăng nhập hoặc email" name="userNameOrEmail" :rules="[{ required: true, message: 'Vui lòng nhập tên đăng nhập' }]">
            <a-input v-model:value="form.userNameOrEmail" size="large" autocomplete="username" placeholder="Ví dụ: admin">
              <template #prefix><UserOutlined /></template>
            </a-input>
          </a-form-item>

          <a-form-item label="Mật khẩu" name="password" :rules="[{ required: true, message: 'Vui lòng nhập mật khẩu' }]">
            <a-input-password v-model:value="form.password" size="large" autocomplete="current-password" placeholder="Nhập mật khẩu">
              <template #prefix><LockOutlined /></template>
            </a-input-password>
          </a-form-item>

          <div class="login-focus-options">
            <a-checkbox v-model:checked="remember">Ghi nhớ đăng nhập</a-checkbox>
            <button type="button" class="forgot-link" @click="openForgot">Quên mật khẩu?</button>
          </div>

          <a-button type="primary" html-type="submit" size="large" block :loading="loading" class="login-focus-submit">
            <span>Đăng nhập</span><ArrowRightOutlined />
          </a-button>
        </a-form>

        <div class="login-demo-divider"><span>Tài khoản dùng thử</span></div>
        <div class="login-demo-chips demo-accounts">
          <button @click="fill('admin', 'Admin@123')"><CrownOutlined /><span>Admin</span></button>
          <button @click="fill('hr01', 'Hr@123456')"><SafetyCertificateOutlined /><span>HR</span></button>
          <button @click="fill('nv000001', 'Employee@123')"><TeamOutlined /><span>Manager</span></button>
          <button @click="fill('nv000004', 'Employee@123')"><UserOutlined /><span>Employee</span></button>
        </div>

        <div class="login-focus-foot"><SafetyOutlined /> JWT · Role-based access · Internal system</div>
      </section>
    </main>

    <a-modal v-model:open="forgotOpen" :footer="null" width="520px" class="forgot-modal" destroy-on-close>
      <div class="forgot-head">
        <span><KeyOutlined /></span>
        <small>ACCOUNT RECOVERY</small>
        <h2>Khôi phục mật khẩu</h2>
        <p>{{ forgotStep === 1 ? 'Nhập tài khoản hoặc email để tạo mã khôi phục.' : 'Nhập mã 6 số và đặt mật khẩu mới.' }}</p>
      </div>

      <a-steps :current="forgotStep - 1" size="small" :items="[{ title: 'Nhận mã' }, { title: 'Đặt lại mật khẩu' }]" />

      <a-form v-if="forgotStep === 1" layout="vertical" class="forgot-form" @finish="requestReset">
        <a-form-item label="Tên đăng nhập hoặc email">
          <a-input v-model:value="forgotForm.userNameOrEmail" size="large" placeholder="admin hoặc email@wlpro.local"><template #prefix><MailOutlined /></template></a-input>
        </a-form-item>
        <a-button type="primary" html-type="submit" block size="large" :loading="forgotLoading">Tạo mã khôi phục <ArrowRightOutlined /></a-button>
      </a-form>

      <a-form v-else layout="vertical" class="forgot-form" @finish="resetPassword">
        <a-alert v-if="developmentCode" class="dev-code-alert" type="success" show-icon :message="`Mã dùng thử trong môi trường Development: ${developmentCode}`" />
        <a-form-item label="Mã khôi phục 6 số"><a-input v-model:value="forgotForm.code" maxlength="6" size="large" class="otp-input" placeholder="000000" /></a-form-item>
        <a-form-item label="Mật khẩu mới"><a-input-password v-model:value="forgotForm.newPassword" size="large" /></a-form-item>
        <a-form-item label="Nhập lại mật khẩu mới"><a-input-password v-model:value="forgotForm.confirmPassword" size="large" /></a-form-item>
        <div class="forgot-actions"><a-button @click="forgotStep = 1">Quay lại</a-button><a-button type="primary" html-type="submit" :loading="forgotLoading">Đặt lại mật khẩu</a-button></div>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import {
  ArrowLeftOutlined, ArrowRightOutlined, CrownOutlined, KeyOutlined, LockOutlined,
  MailOutlined, SafetyCertificateOutlined, SafetyOutlined, TeamOutlined, UserOutlined,
} from '@ant-design/icons-vue'
import AppLogo from '../../components/AppLogo.vue'
import { useAuthStore } from '../../stores/authStore'
import { hrService } from '../../services/api'
import { errorMessage } from '../../utils/helpers'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()
const loading = ref(false)
const error = ref('')
const remember = ref(true)
const forgotOpen = ref(false)
const forgotStep = ref(1)
const forgotLoading = ref(false)
const developmentCode = ref('')
const form = reactive({ userNameOrEmail: 'admin', password: 'Admin@123' })
const forgotForm = reactive({ userNameOrEmail: '', code: '', newPassword: '', confirmPassword: '' })

const fill = (userNameOrEmail, password) => {
  form.userNameOrEmail = userNameOrEmail
  form.password = password
}

const onFinishFailed = () => {
  error.value = 'Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.'
}

function particleStyle(index) {
  return {
    left: `${(index * 41) % 100}%`,
    top: `${(index * 67) % 100}%`,
    animationDelay: `${(index % 8) * -0.75}s`,
    animationDuration: `${8 + (index % 6)}s`,
  }
}

async function submit() {
  if (loading.value) return
  loading.value = true
  error.value = ''
  try {
    await auth.login({ userNameOrEmail: form.userNameOrEmail.trim(), password: form.password })
    await router.replace(typeof route.query.redirect === 'string' ? route.query.redirect : '/app')
  } catch (requestError) {
    error.value = errorMessage(requestError, 'Đăng nhập không thành công. Vui lòng kiểm tra backend Nhom1Service.')
  } finally {
    loading.value = false
  }
}

function openForgot() {
  forgotStep.value = 1
  developmentCode.value = ''
  Object.assign(forgotForm, {
    userNameOrEmail: form.userNameOrEmail || '',
    code: '',
    newPassword: '',
    confirmPassword: '',
  })
  forgotOpen.value = true
}

async function requestReset() {
  if (!forgotForm.userNameOrEmail.trim()) {
    message.warning('Vui lòng nhập tài khoản hoặc email.')
    return
  }
  forgotLoading.value = true
  try {
    const result = await hrService.forgotPassword({ userNameOrEmail: forgotForm.userNameOrEmail.trim() })
    developmentCode.value = result.developmentCode || ''
    forgotStep.value = 2
    message.success(result.message || 'Đã tạo mã khôi phục.')
  } catch (requestError) {
    message.error(errorMessage(requestError))
  } finally {
    forgotLoading.value = false
  }
}

async function resetPassword() {
  if (forgotForm.code.length !== 6) {
    message.warning('Mã khôi phục phải gồm 6 số.')
    return
  }
  if (forgotForm.newPassword.length < 6) {
    message.warning('Mật khẩu mới phải có ít nhất 6 ký tự.')
    return
  }
  if (forgotForm.newPassword !== forgotForm.confirmPassword) {
    message.warning('Hai lần nhập mật khẩu mới chưa khớp.')
    return
  }
  forgotLoading.value = true
  try {
    await hrService.resetForgottenPassword({
      userNameOrEmail: forgotForm.userNameOrEmail.trim(),
      code: forgotForm.code.trim(),
      newPassword: forgotForm.newPassword,
    })
    form.userNameOrEmail = forgotForm.userNameOrEmail.trim()
    form.password = forgotForm.newPassword
    forgotOpen.value = false
    message.success('Đặt lại mật khẩu thành công. Bạn có thể đăng nhập ngay.')
  } catch (requestError) {
    message.error(errorMessage(requestError))
  } finally {
    forgotLoading.value = false
  }
}
</script>
