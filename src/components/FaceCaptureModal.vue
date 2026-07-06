<template>
  <a-modal
    v-model:open="visible"
    :title="title"
    :footer="null"
    width="760px"
    destroy-on-close
    class="face-modal"
    @after-open-change="handleOpenChange"
  >
    <div class="face-shell">
      <div class="camera-stage" :class="{ scanning, success: status === 'success' }">
        <video ref="videoRef" autoplay muted playsinline></video>
        <canvas ref="overlayRef"></canvas>
        <div class="scan-frame" aria-hidden="true">
          <span></span><span></span><span></span><span></span>
          <i></i>
        </div>
        <div v-if="!cameraReady" class="camera-placeholder">
          <LoadingOutlined v-if="loadingModels || startingCamera" />
          <CameraOutlined v-else />
          <strong>{{ cameraMessage }}</strong>
          <small>Cho phép trình duyệt sử dụng camera để tiếp tục.</small>
        </div>
      </div>

      <div class="face-status glass-panel">
        <div class="status-icon" :class="status">
          <CheckCircleFilled v-if="status === 'success'" />
          <CloseCircleFilled v-else-if="status === 'error'" />
          <ScanOutlined v-else />
        </div>
        <div>
          <strong>{{ statusTitle }}</strong>
          <p>{{ statusMessage }}</p>
        </div>
      </div>

      <div class="face-guide">
        <div><span>1</span><p>Giữ khuôn mặt trong khung</p></div>
        <div><span>2</span><p>Nhìn thẳng, đủ ánh sáng</p></div>
        <div><span>3</span><p>Không đeo khẩu trang hoặc che mặt</p></div>
      </div>

      <div class="face-actions">
        <a-button @click="close">Hủy</a-button>
        <a-button v-if="!cameraReady" type="primary" :loading="startingCamera" @click="startCamera">
          <template #icon><CameraOutlined /></template>
          Mở camera
        </a-button>
        <a-button
          v-else
          type="primary"
          size="large"
          :loading="scanning"
          :disabled="status === 'success'"
          @click="captureDescriptor"
        >
          <template #icon><ScanOutlined /></template>
          Quét khuôn mặt
        </a-button>
      </div>
    </div>
  </a-modal>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import * as faceapi from '@vladmandic/face-api'
import {
  CameraOutlined,
  CheckCircleFilled,
  CloseCircleFilled,
  LoadingOutlined,
  ScanOutlined,
} from '@ant-design/icons-vue'

const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: 'Xác minh khuôn mặt' },
})

const emit = defineEmits(['update:open', 'captured', 'error'])

const videoRef = ref(null)
const overlayRef = ref(null)
const stream = ref(null)
const loadingModels = ref(false)
const modelsReady = ref(false)
const startingCamera = ref(false)
const cameraReady = ref(false)
const scanning = ref(false)
const status = ref('idle')
const statusMessage = ref('Camera sẽ phân tích khuôn mặt trực tiếp trên thiết bị của bạn.')
const modelUrl = import.meta.env.VITE_FACE_MODEL_URL || '/models'

const visible = computed({
  get: () => props.open,
  set: (value) => emit('update:open', value),
})

const cameraMessage = computed(() => {
  if (loadingModels.value) return 'Đang tải mô hình nhận diện…'
  if (startingCamera.value) return 'Đang khởi động camera…'
  return 'Camera chưa được bật'
})

const statusTitle = computed(() => {
  if (status.value === 'success') return 'Đã nhận diện khuôn mặt'
  if (status.value === 'error') return 'Chưa thể nhận diện'
  if (scanning.value) return 'Đang phân tích khuôn mặt…'
  return 'Sẵn sàng quét'
})

async function loadModels() {
  if (modelsReady.value) return
  loadingModels.value = true
  try {
    await faceapi.tf.ready()
    await Promise.all([
      faceapi.nets.tinyFaceDetector.load(modelUrl),
      faceapi.nets.faceLandmark68TinyNet.load(modelUrl),
      faceapi.nets.faceRecognitionNet.load(modelUrl),
    ])
    modelsReady.value = true
  } finally {
    loadingModels.value = false
  }
}

async function startCamera() {
  status.value = 'idle'
  statusMessage.value = 'Đang chuẩn bị camera và mô hình nhận diện.'
  startingCamera.value = true
  try {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Trình duyệt không hỗ trợ camera. Hãy dùng Chrome, Edge hoặc Safari mới.')
    }
    await loadModels()
    stream.value = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        facingMode: 'user',
        width: { ideal: 960 },
        height: { ideal: 720 },
      },
    })
    await nextTick()
    videoRef.value.srcObject = stream.value
    await videoRef.value.play()
    cameraReady.value = true
    statusMessage.value = 'Đặt khuôn mặt ở chính giữa khung rồi bấm Quét khuôn mặt.'
    drawPreviewLoop()
  } catch (error) {
    status.value = 'error'
    statusMessage.value = error?.message || 'Không thể mở camera.'
    emit('error', error)
  } finally {
    startingCamera.value = false
  }
}

let previewFrame = 0
async function drawPreviewLoop() {
  cancelAnimationFrame(previewFrame)
  const video = videoRef.value
  const canvas = overlayRef.value
  if (!cameraReady.value || !video || !canvas) return
  canvas.width = video.videoWidth || 960
  canvas.height = video.videoHeight || 720
  try {
    const detection = await faceapi.detectSingleFace(
      video,
      new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.5 }),
    )
    const context = canvas.getContext('2d')
    context.clearRect(0, 0, canvas.width, canvas.height)
    if (detection) {
      const resized = faceapi.resizeResults(detection, {
        width: canvas.width,
        height: canvas.height,
      })
      context.strokeStyle = '#38bdf8'
      context.lineWidth = 4
      context.shadowColor = '#38bdf8'
      context.shadowBlur = 18
      const { x, y, width, height } = resized.box
      context.strokeRect(x, y, width, height)
    }
  } catch {
    // Bỏ qua lỗi tạm thời khi camera vừa khởi động.
  }
  previewFrame = requestAnimationFrame(drawPreviewLoop)
}

async function captureDescriptor() {
  if (!videoRef.value || !modelsReady.value) return
  scanning.value = true
  status.value = 'idle'
  statusMessage.value = 'Giữ yên trong giây lát…'
  try {
    const result = await faceapi
      .detectSingleFace(
        videoRef.value,
        new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.55 }),
      )
      .withFaceLandmarks(true)
      .withFaceDescriptor()

    if (!result?.descriptor) {
      throw new Error('Không tìm thấy khuôn mặt rõ ràng. Hãy nhìn thẳng và tăng ánh sáng.')
    }

    const descriptor = Array.from(result.descriptor, (value) => Number(value.toFixed(8)))
    if (descriptor.length !== 128) {
      throw new Error(`Descriptor không hợp lệ: nhận được ${descriptor.length} phần tử.`)
    }

    status.value = 'success'
    statusMessage.value = 'Đã nhận diện khuôn mặt. Đang hoàn tất xác minh.'
    emit('captured', {
      descriptor,
      modelVersion: 'face-api-vladmandic-128',
      capturedAt: new Date().toISOString(),
    })
  } catch (error) {
    status.value = 'error'
    statusMessage.value = error?.message || 'Quét khuôn mặt thất bại.'
    emit('error', error)
  } finally {
    scanning.value = false
  }
}

function stopCamera() {
  cancelAnimationFrame(previewFrame)
  stream.value?.getTracks?.().forEach((track) => track.stop())
  stream.value = null
  cameraReady.value = false
  if (videoRef.value) videoRef.value.srcObject = null
}

function close() {
  stopCamera()
  visible.value = false
}

async function handleOpenChange(open) {
  if (open) {
    status.value = 'idle'
    statusMessage.value = 'Camera sẽ phân tích khuôn mặt trực tiếp trên thiết bị của bạn.'
    await startCamera()
  } else {
    stopCamera()
  }
}

watch(() => props.open, (open) => {
  if (!open) stopCamera()
})

onBeforeUnmount(stopCamera)
</script>

<style scoped>
.face-shell { display: grid; gap: 18px; }
.camera-stage { position: relative; aspect-ratio: 16/10; border-radius: 28px; overflow: hidden; background: #020617; box-shadow: inset 0 0 0 1px rgba(255,255,255,.08), 0 24px 60px rgba(2,6,23,.28); }
.camera-stage video, .camera-stage canvas { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transform: scaleX(-1); }
.camera-stage canvas { pointer-events: none; }
.camera-placeholder { position: absolute; inset: 0; display: grid; place-content: center; justify-items: center; gap: 10px; color: #e2e8f0; text-align: center; background: radial-gradient(circle, rgba(59,130,246,.18), transparent 50%); }
.camera-placeholder :deep(svg) { width: 42px; height: 42px; }
.camera-placeholder small { color: #94a3b8; }
.scan-frame { position: absolute; inset: 14% 25%; border: 1px solid rgba(255,255,255,.28); border-radius: 46% 46% 42% 42%; pointer-events: none; }
.scan-frame span { position: absolute; width: 34px; height: 34px; border-color: #38bdf8; border-style: solid; filter: drop-shadow(0 0 9px #38bdf8); }
.scan-frame span:nth-child(1) { top: -2px; left: -2px; border-width: 4px 0 0 4px; border-radius: 14px 0 0 0; }
.scan-frame span:nth-child(2) { top: -2px; right: -2px; border-width: 4px 4px 0 0; border-radius: 0 14px 0 0; }
.scan-frame span:nth-child(3) { bottom: -2px; left: -2px; border-width: 0 0 4px 4px; border-radius: 0 0 0 14px; }
.scan-frame span:nth-child(4) { right: -2px; bottom: -2px; border-width: 0 4px 4px 0; border-radius: 0 0 14px 0; }
.scan-frame i { position: absolute; left: 5%; right: 5%; height: 2px; top: 10%; background: linear-gradient(90deg, transparent, #38bdf8, transparent); box-shadow: 0 0 20px #38bdf8; opacity: 0; }
.scanning .scan-frame i { opacity: 1; animation: face-scan 1.7s ease-in-out infinite; }
.success .scan-frame { border-color: rgba(34,197,94,.7); box-shadow: 0 0 0 999px rgba(2,6,23,.18), 0 0 35px rgba(34,197,94,.35); }
.face-status { display: flex; align-items: center; gap: 14px; padding: 16px; border-radius: 20px; }
.face-status p { margin: 3px 0 0; color: var(--text-muted); }
.status-icon { display: grid; place-items: center; width: 46px; height: 46px; flex: 0 0 46px; border-radius: 15px; color: #2563eb; background: rgba(37,99,235,.12); font-size: 22px; }
.status-icon.success { color: #16a34a; background: rgba(22,163,74,.12); }
.status-icon.error { color: #dc2626; background: rgba(220,38,38,.12); }
.face-guide { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.face-guide > div { display: flex; align-items: center; gap: 9px; padding: 11px; border: 1px solid var(--border); border-radius: 15px; background: var(--surface-muted); }
.face-guide span { display: grid; place-items: center; width: 27px; height: 27px; border-radius: 999px; color: #fff; background: #2563eb; font-weight: 800; }
.face-guide p { margin: 0; font-size: 12px; color: var(--text-muted); }
.face-actions { display: flex; justify-content: flex-end; gap: 10px; }
@keyframes face-scan { 0%,100% { top: 10%; opacity: .4; } 50% { top: 88%; opacity: 1; } }
@media (max-width: 640px) { .camera-stage { aspect-ratio: 4/5; } .scan-frame { inset: 17% 17%; } .face-guide { grid-template-columns: 1fr; } .face-actions { flex-direction: column-reverse; } .face-actions :deep(.ant-btn) { width: 100%; } }
</style>
