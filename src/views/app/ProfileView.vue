<template>
  <div class="page-stack">
    <PageTitle eyebrow="Personal profile" title="Hồ sơ của tôi" description="Thông tin cá nhân, công việc, hợp đồng và danh tính Face ID được bảo vệ trong một nơi.">
      <template #actions>
        <a-button @click="passwordOpen = true"><LockOutlined /> Đổi mật khẩu</a-button>
        <a-button type="primary" @click="openEdit"><EditOutlined /> Cập nhật hồ sơ</a-button>
      </template>
    </PageTitle>

    <a-skeleton v-if="loading" active avatar :paragraph="{ rows: 12 }" />

    <template v-else-if="data">
      <section class="profile-cover premium-profile-cover">
        <div class="profile-cover-pattern"></div>
        <div class="profile-avatar-wrap">
          <EmployeeAvatar :name="employee.fullName" :src="employee.avatarUrl" :size="104" />
          <button class="avatar-camera" type="button" title="Cập nhật ảnh đại diện" @click="openEdit"><CameraOutlined /></button>
        </div>
        <div>
          <span>{{ employee.employeeCode }}</span>
          <h1>{{ employee.fullName }}</h1>
          <p>{{ employee.position?.name }} · {{ employee.department?.name }}</p>
        </div>
        <StatusTag :status="employee.status" />
      </section>

      <section class="profile-layout">
        <div class="profile-main">
          <article class="panel-card profile-info-card">
            <div class="panel-heading">
              <div><span class="eyebrow">About me</span><h2>Thông tin cá nhân</h2></div>
              <a-button type="text" @click="openEdit"><EditOutlined /> Chỉnh sửa</a-button>
            </div>
            <dl class="info-list">
              <div><dt>Email</dt><dd>{{ employee.email }}</dd></div>
              <div><dt>Số điện thoại</dt><dd>{{ employee.phoneNumber }}</dd></div>
              <div><dt>Ngày sinh</dt><dd>{{ shortDate(employee.dateOfBirth) }}</dd></div>
              <div><dt>Giới tính</dt><dd>{{ employee.gender }}</dd></div>
              <div class="wide"><dt>Địa chỉ</dt><dd>{{ employee.address }}</dd></div>
            </dl>
          </article>

          <article class="panel-card">
            <div class="panel-heading"><div><span class="eyebrow">Employment</span><h2>Công việc & hợp đồng</h2></div></div>
            <div class="profile-job-grid">
              <div><span><ApartmentOutlined /></span><small>Phòng ban</small><strong>{{ employee.department?.name }}</strong></div>
              <div><span><SafetyCertificateOutlined /></span><small>Chức vụ</small><strong>{{ employee.position?.name }}</strong></div>
              <div><span><CalendarOutlined /></span><small>Ngày vào làm</small><strong>{{ shortDate(employee.hireDate) }}</strong></div>
              <div><span><FileDoneOutlined /></span><small>Hợp đồng</small><strong>{{ currentContract?.contractType?.name }}</strong></div>
            </div>
          </article>
        </div>

        <aside class="profile-side">
          <article class="face-self-card" :class="{ enrolled: employee.faceEnrolledAt }">
            <div class="face-self-visual"><ScanOutlined /><span></span></div>
            <span class="eyebrow">Face identity</span>
            <h2>{{ employee.faceEnrolledAt ? 'Face ID đã kích hoạt' : 'Đăng ký khuôn mặt lần đầu' }}</h2>
            <p v-if="employee.faceEnrolledAt">Khuôn mặt đã được khóa bảo vệ. Chỉ HR/Admin mới có thể đặt lại khi có lý do hợp lệ.</p>
            <p v-else>Đăng ký một lần để sử dụng chấm công Face ID. Hệ thống sẽ kiểm tra trùng khuôn mặt.</p>
            <a-button v-if="!employee.faceEnrolledAt" type="primary" size="large" block @click="faceOpen = true"><ScanOutlined /> Bắt đầu đăng ký</a-button>
            <div v-else class="face-enrolled-info"><CheckCircleFilled /><span><strong>Đã đăng ký</strong><small>{{ dateTime(employee.faceEnrolledAt) }}</small></span></div>
          </article>

          <article class="panel-card account-profile">
            <span class="eyebrow">Login account</span>
            <h2>{{ data.account?.userName }}</h2>
            <p>{{ data.account?.email }}</p>
            <div class="account-profile-row">
              <StatusTag :status="data.account?.isActive ? 'Active' : 'Former'" />
              <a-button type="link" @click="passwordOpen = true">Đổi mật khẩu</a-button>
            </div>
          </article>
        </aside>
      </section>
    </template>

    <FaceCaptureModal v-model:open="faceOpen" title="Đăng ký Face ID lần đầu" @captured="enrollFace" />

    <a-modal v-model:open="editOpen" title="Cập nhật hồ sơ cá nhân" :confirm-loading="saving" ok-text="Lưu thay đổi" cancel-text="Hủy" width="640px" @ok="saveProfile">
      <div class="profile-editor">
        <div class="avatar-editor">
          <EmployeeAvatar :name="employee.fullName" :src="avatarPreview || employee.avatarUrl" :size="92" />
          <div>
            <strong>Ảnh đại diện</strong>
            <p>JPG, PNG hoặc WEBP · tối đa 5 MB</p>
            <label class="upload-avatar-btn"><CameraOutlined /> Chọn ảnh mới<input type="file" accept="image/jpeg,image/png,image/webp" @change="chooseAvatar" /></label>
          </div>
        </div>
        <a-form layout="vertical">
          <div class="form-grid two">
            <a-form-item label="Email"><a-input v-model:value="editForm.email" type="email"><template #prefix><MailOutlined /></template></a-input></a-form-item>
            <a-form-item label="Số điện thoại"><a-input v-model:value="editForm.phoneNumber"><template #prefix><PhoneOutlined /></template></a-input></a-form-item>
          </div>
          <a-form-item label="Địa chỉ"><a-textarea v-model:value="editForm.address" :rows="3" /></a-form-item>
          <a-alert type="info" show-icon message="Họ tên, ngày sinh, chức vụ và phòng ban do HR quản lý để bảo đảm dữ liệu nhân sự nhất quán." />
        </a-form>
      </div>
    </a-modal>

    <a-modal v-model:open="passwordOpen" title="Đổi mật khẩu" :confirm-loading="changingPassword" ok-text="Đổi mật khẩu" cancel-text="Hủy" @ok="changePassword">
      <a-form layout="vertical">
        <a-form-item label="Mật khẩu hiện tại"><a-input-password v-model:value="passwordForm.currentPassword" /></a-form-item>
        <a-form-item label="Mật khẩu mới"><a-input-password v-model:value="passwordForm.newPassword" /></a-form-item>
        <a-form-item label="Nhập lại mật khẩu mới"><a-input-password v-model:value="passwordForm.confirmPassword" /></a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import {
  ApartmentOutlined, CalendarOutlined, CameraOutlined, CheckCircleFilled, EditOutlined,
  FileDoneOutlined, LockOutlined, MailOutlined, PhoneOutlined, SafetyCertificateOutlined, ScanOutlined,
} from '@ant-design/icons-vue'
import PageTitle from '../../components/PageTitle.vue'
import EmployeeAvatar from '../../components/EmployeeAvatar.vue'
import StatusTag from '../../components/StatusTag.vue'
import FaceCaptureModal from '../../components/FaceCaptureModal.vue'
import { useAuthStore } from '../../stores/authStore'
import { hrService } from '../../services/api'
import { dateTime, errorMessage, shortDate } from '../../utils/helpers'

const auth = useAuthStore()
const router = useRouter()
const loading = ref(true)
const saving = ref(false)
const changingPassword = ref(false)
const data = ref(null)
const faceOpen = ref(false)
const editOpen = ref(false)
const passwordOpen = ref(false)
const avatarFile = ref(null)
const avatarPreview = ref('')
const editForm = reactive({ email: '', phoneNumber: '', address: '' })
const passwordForm = reactive({ currentPassword: '', newPassword: '', confirmPassword: '' })

const employee = computed(() => data.value?.employee || {})
const currentContract = computed(() => employee.value.contracts?.find((item) => item.isCurrent))

async function load() {
  loading.value = true
  try { data.value = await hrService.employee(auth.employeeId) } catch (error) { message.error(errorMessage(error)) } finally { loading.value = false }
}

function openEdit() {
  Object.assign(editForm, {
    email: employee.value.email || '',
    phoneNumber: employee.value.phoneNumber || '',
    address: employee.value.address || '',
  })
  avatarFile.value = null
  avatarPreview.value = ''
  editOpen.value = true
}

function chooseAvatar(event) {
  const file = event.target.files?.[0]
  if (!file) return
  if (file.size > 5 * 1024 * 1024) { message.warning('Ảnh không được vượt quá 5 MB.'); return }
  avatarFile.value = file
  avatarPreview.value = URL.createObjectURL(file)
}

async function saveProfile() {
  if (!editForm.email || !editForm.phoneNumber || !editForm.address) {
    message.warning('Vui lòng nhập đầy đủ email, số điện thoại và địa chỉ.')
    return
  }
  saving.value = true
  try {
    await hrService.updateMyProfile({ ...editForm })
    if (avatarFile.value) await hrService.uploadMyAvatar(avatarFile.value)
    message.success('Đã cập nhật hồ sơ cá nhân.')
    editOpen.value = false
    await load()
    window.dispatchEvent(new CustomEvent('wlpro:profile-updated'))
  } catch (error) {
    message.error(errorMessage(error))
  } finally {
    saving.value = false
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
    auth.logout()
    router.replace('/login')
  } catch (error) {
    message.error(errorMessage(error))
  } finally {
    changingPassword.value = false
  }
}

async function enrollFace(payload) {
  faceOpen.value = false
  try {
    await hrService.enrollFace({ descriptor: payload.descriptor, modelVersion: payload.modelVersion })
    message.success('Đăng ký Face ID thành công.')
    await load()
  } catch (error) { message.error(errorMessage(error)) }
}

onMounted(load)
</script>
