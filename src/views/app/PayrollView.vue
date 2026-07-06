<template>
  <div class="page-stack">
    <PageTitle
      eyebrow="Payroll intelligence"
      :title="
        auth.isEmployee
          ? 'Lương của tôi'
          : auth.isManager
            ? 'Tiền lương phòng ban'
            : 'Trung tâm tiền lương'
      "
      :description="
        auth.isEmployee
          ? 'Theo dõi lương tạm tính tháng hiện tại và lịch sử phiếu lương đã chốt.'
          : 'Tạm tính, kiểm tra, gửi duyệt và chốt lương theo từng tháng với lịch sử phiên bản rõ ràng.'
      "
    >
      <template #actions
        ><a-button @click="load"><ReloadOutlined /> Làm mới</a-button
        ><a-button v-if="auth.isAdmin || auth.isHR" type="primary" @click="syncPreview"
          ><SyncOutlined /> Đồng bộ & tạm tính</a-button
        ></template
      >
    </PageTitle>
    <template v-if="auth.isEmployee">
      <section v-if="latest" class="salary-hero">
        <div>
          <span class="eyebrow light">{{
            latest.period?.status === 'Finalized' ? 'Phiếu lương chính thức' : 'Lương tạm tính'
          }}</span>
          <h2>{{ money(latest.netSalary) }}</h2>
          <p>
            Kỳ {{ latest.period?.monthYear }} · {{ latest.positionName }} ·
            {{ latest.contractTypeName }}
          </p>
          <StatusTag :status="latest.period?.status" />
        </div>
        <div class="salary-hero-ring">
          <span
            ><strong>{{ Math.round(latest.attendancePercent || 0) }}%</strong
            ><small>công chuẩn</small></span
          >
        </div>
      </section>
      <section v-if="latest" class="salary-detail-grid">
        <article>
          <span class="salary-detail-icon blue"><WalletOutlined /></span><small>Lương chức vụ</small
          ><strong>{{ money(latest.positionSalary) }}</strong>
          <p>{{ money(latest.contractBaseSalary) }} × {{ latest.positionCoefficient }}</p>
        </article>
        <article>
          <span class="salary-detail-icon green"><GiftOutlined /></span><small>Phụ cấp</small
          ><strong>+{{ money(latest.allowanceAmount) }}</strong>
          <p>
            {{ latest.attendancePercent >= 95 ? 'Đủ điều kiện 95% công' : 'Chưa đủ điều kiện' }}
          </p>
        </article>
        <article>
          <span class="salary-detail-icon violet"><ThunderboltOutlined /></span
          ><small>Tiền tăng ca</small><strong>+{{ money(latest.overtimeAmount) }}</strong>
          <p>{{ latest.overtimeHours }} giờ · {{ latest.overtimeNightShifts }} ca tối</p>
        </article>
        <article>
          <span class="salary-detail-icon red"><MinusCircleOutlined /></span
          ><small>Tổng hình phạt</small><strong>-{{ money(latest.totalPenalty) }}</strong>
          <p>
            {{ latest.lateOccurrences }} lần muộn · {{ latest.earlyLeaveOccurrences }} lần về sớm
          </p>
        </article>
      </section>
      <section class="employee-pay-year">
        <div class="employee-pay-year-head">
          <div>
            <span class="eyebrow">Yearly payroll</span>
            <h2>Tổng quan thu nhập {{ historyYear }}</h2>
            <p>Chỉ tổng hợp các phiếu lương chính thức và kỳ hiện tại bạn được phép xem.</p>
          </div>
          <a-select
            v-model:value="historyYear"
            :options="historyYearOptions"
            class="salary-year-select"
            @change="loadHistory"
          />
        </div>
        <div class="employee-pay-year-grid">
          <article>
            <small>Tổng thực nhận</small
            ><strong>{{ money(historySummary.totalNetSalary || 0) }}</strong
            ><span>{{ historyTotal }} kỳ lương</span>
          </article>
          <article>
            <small>Thu nhập trung bình</small
            ><strong>{{ money(historySummary.averageNetSalary || 0) }}</strong
            ><span>Theo các kỳ được hiển thị</span>
          </article>
          <article>
            <small>Tổng tăng ca</small
            ><strong class="positive">+{{ money(historySummary.totalOvertime || 0) }}</strong
            ><span>Thu nhập bổ sung</span>
          </article>
          <article>
            <small>Tổng hình phạt</small
            ><strong class="negative">-{{ money(historySummary.totalPenalty || 0) }}</strong
            ><span>Đi muộn, check-out, cuộc họp</span>
          </article>
        </div>
      </section>
      <section class="panel-card">
        <div class="panel-heading">
          <div>
            <span class="eyebrow">Pay history</span>
            <h2>Lịch sử phiếu lương</h2>
            <p>Nhấn vào từng tháng để xem công, tăng ca, phụ cấp và toàn bộ khoản trừ.</p>
          </div>
        </div>
        <div class="payslip-history">
          <article
            v-for="item in historyItems"
            :key="item.id"
            :class="{ active: selectedPayslip?.id === item.id }"
            @click="selectedPayslip = item"
          >
            <span class="history-month"><CalendarOutlined /></span>
            <div>
              <small
                >Kỳ lương {{ item.period?.monthYear }} · phiên bản {{ item.period?.version }}</small
              ><strong>{{ money(item.netSalary) }}</strong
              ><span
                >{{ item.positionName }} · {{ Math.round(item.attendancePercent || 0) }}% công
                chuẩn</span
              >
            </div>
            <StatusTag :status="item.period?.status" /><ArrowRightOutlined />
          </article>
          <a-empty
            v-if="!historyItems.length && !loading"
            description="Chưa có phiếu lương trong năm đã chọn"
          />
        </div>
      </section>
      <a-drawer
        :open="Boolean(selectedPayslip)"
        @close="selectedPayslip = null"
        title="Chi tiết phiếu lương"
        width="520"
        ><template v-if="selectedPayslip"
          ><div class="payslip-drawer-head">
            <small>THỰC NHẬN {{ selectedPayslip.period?.monthYear }}</small>
            <h2>{{ money(selectedPayslip.netSalary) }}</h2>
            <StatusTag :status="selectedPayslip.period?.status" />
          </div>
          <a-button block style="margin: 12px 0" @click="downloadMyPdf"
            ><FilePdfOutlined /> Tải phiếu lương PDF</a-button
          >
          <dl class="payroll-breakdown">
            <div>
              <dt>Lương theo chức vụ</dt>
              <dd>{{ money(selectedPayslip.positionSalary) }}</dd>
            </div>
            <div>
              <dt>Lương sau xử lý nghỉ</dt>
              <dd>{{ money(selectedPayslip.salaryAfterAbsence) }}</dd>
            </div>
            <div>
              <dt>Phụ cấp đủ công</dt>
              <dd class="positive">+{{ money(selectedPayslip.allowanceAmount) }}</dd>
            </div>
            <div>
              <dt>Tiền tăng ca</dt>
              <dd class="positive">+{{ money(selectedPayslip.overtimeAmount) }}</dd>
            </div>
            <div>
              <dt>Phạt đi muộn</dt>
              <dd class="negative">-{{ money(selectedPayslip.latePenaltyAmount) }}</dd>
            </div>
            <div>
              <dt>Phạt về sớm</dt>
              <dd class="negative">-{{ money(selectedPayslip.earlyLeavePenaltyAmount) }}</dd>
            </div>
            <div>
              <dt>Phạt thiếu check-out</dt>
              <dd class="negative">-{{ money(selectedPayslip.missingCheckoutPenaltyAmount) }}</dd>
            </div>
            <div>
              <dt>Phạt cuộc họp</dt>
              <dd class="negative">-{{ money(selectedPayslip.meetingPenaltyAmount) }}</dd>
            </div>
            <div class="total">
              <dt>Thực nhận</dt>
              <dd>{{ money(selectedPayslip.netSalary) }}</dd>
            </div>
          </dl></template
        ></a-drawer
      >
    </template>
    <template v-else>
      <section class="payroll-toolbar">
        <div>
          <label>Tháng lương</label
          ><a-input v-model:value="month" type="month" @change="loadRolePayroll" />
        </div>
        <div v-if="auth.isAdmin || auth.isHR">
          <label>Phiên bản kỳ lương</label
          ><a-select
            v-model:value="selectedPeriodId"
            :options="periodOptions"
            @change="loadPeriodRecords"
          />
        </div>
        <div>
          <label>Phòng ban</label
          ><a-select
            v-model:value="selectedDepartment"
            allow-clear
            show-search
            option-filter-prop="label"
            :options="leafOptions"
            @change="applyDepartmentFilter"
          />
        </div>
        <a-button v-if="selectedPeriodId" @click="downloadCsv"><DownloadOutlined /> CSV</a-button
        ><a-button v-if="selectedPeriodId" @click="downloadPdf"><FilePdfOutlined /> PDF</a-button
        ><a-button v-if="selectedPeriodId" @click="downloadXlsx"
          ><FileExcelOutlined /> Excel</a-button
        ><a-button
          v-if="selectedPeriodId && (auth.isAdmin || auth.isHR)"
          type="primary"
          ghost
          @click="openSendEmail"
          ><MailOutlined /> Gửi phiếu lương</a-button
        >
      </section>
      <section class="metric-grid four">
        <MetricCard
          label="Số phiếu lương"
          :value="summary.employeeCount || records.length"
          :icon="FileDoneOutlined"
        /><MetricCard
          label="Tổng thực nhận"
          :value="summary.totalNetSalary || dashboard?.totalPayroll"
          currency
          accent="#16a66a"
          :icon="DollarOutlined"
        /><MetricCard
          label="Tiền tăng ca"
          :value="summary.totalOvertime || dashboard?.totalOvertime"
          currency
          accent="#7c3aed"
          :icon="ThunderboltOutlined"
        /><MetricCard
          label="Tổng hình phạt"
          :value="summary.totalPenalty || dashboard?.totalPenalty"
          currency
          accent="#e54f5f"
          :icon="WarningOutlined"
        />
      </section>
      <section v-if="auth.isAdmin || auth.isHR" class="panel-card dept-pay-panel">
        <div class="panel-heading">
          <div>
            <span class="eyebrow">Department payroll</span>
            <h2>Thực nhận theo phòng ban · {{ month }}</h2>
            <p>Bấm vào một phòng ban để lọc bảng lương chi tiết bên dưới.</p>
          </div>
          <span v-if="departmentBreakdown.length" class="dept-pay-total"
            ><small>Tổng thực nhận kỳ này</small><strong>{{ money(deptTotalNet) }}</strong></span
          >
        </div>
        <div class="dept-pay-list">
          <button
            v-for="item in departmentBreakdown"
            :key="item.id"
            type="button"
            :class="{ active: selectedDepartment === item.id }"
            @click="pickDepartment(item.id)"
          >
            <span class="dept-pay-name"
              ><strong>{{ item.name }}</strong
              ><small>{{ item.count }} nhân viên · bình quân {{ money(item.average) }}</small></span
            >
            <span class="dept-pay-bar"><i :style="{ width: item.percent + '%' }"></i></span>
            <span class="dept-pay-extras"
              ><b class="positive">+{{ money(item.overtime) }} tăng ca</b
              ><b class="negative">-{{ money(item.penalty) }} phạt</b></span
            >
            <span class="dept-pay-net"
              ><strong>{{ money(item.net) }}</strong
              ><small>{{ item.share }}% quỹ lương</small></span
            >
          </button>
        </div>
        <a-empty
          v-if="!departmentBreakdown.length && !loading"
          description="Chưa có dữ liệu lương cho kỳ đã chọn"
        />
      </section>
      <section v-if="auth.isAdmin || auth.isHR" class="payroll-workflow">
        <div
          v-for="(stepItem, index) in workflow"
          :key="stepItem.status"
          :class="{ active: workflowIndex >= index, current: workflowIndex === index }"
        >
          <span><component :is="stepItem.icon" /></span>
          <div>
            <small>BƯỚC {{ index + 1 }}</small
            ><strong>{{ stepItem.title }}</strong>
            <p>{{ stepItem.description }}</p>
          </div>
          <i></i>
        </div>
      </section>
      <section class="panel-card payroll-table-panel">
        <div class="panel-heading">
          <div>
            <span class="eyebrow">Payroll register</span>
            <h2>Bảng lương {{ month }}</h2>
          </div>
          <div class="period-actions">
            <StatusTag :status="currentPeriod?.status || dashboard?.period?.status" /><a-button
              v-if="canRecalculate"
              @click="recalculate"
              ><ReloadOutlined /> Tính lại</a-button
            ><a-button v-if="canSubmit" type="primary" @click="submitPeriod"
              ><SendOutlined /> Gửi chốt</a-button
            ><a-button v-if="canFinalize" type="primary" @click="finalizePeriod"
              ><LockOutlined /> Chốt lương</a-button
            ><a-button v-if="canReopen" danger @click="reopenPeriod"
              ><UnlockOutlined /> Mở lại</a-button
            >
          </div>
        </div>
        <a-table
          :data-source="records"
          row-key="id"
          :pagination="{ pageSize: 15, showSizeChanger: true }"
          :scroll="{ x: 1600 }"
          ><a-table-column title="Nhân viên" key="employee" fixed="left" :width="240"
            ><template #default="{ record }"
              ><div class="employee-cell static">
                <EmployeeAvatar :name="record.employeeName" /><span
                  ><strong>{{ record.employeeName }}</strong
                  ><small>{{ record.employeeCode }} · {{ record.departmentName }}</small></span
                >
              </div></template
            ></a-table-column
          ><a-table-column title="Chức vụ" data-index="positionName" :width="140" /><a-table-column
            title="Hợp đồng"
            data-index="contractTypeName"
            :width="150"
          /><a-table-column title="Công" key="attendance" :width="115"
            ><template #default="{ record }"
              ><strong>{{ record.recognizedShifts }}/{{ record.standardShifts }}</strong
              ><small class="cell-sub">{{ Math.round(record.attendancePercent) }}%</small></template
            ></a-table-column
          ><a-table-column title="Lương chức vụ" data-index="positionSalary" :width="150"
            ><template #default="{ text }">{{ money(text) }}</template></a-table-column
          ><a-table-column title="Phụ cấp" data-index="allowanceAmount" :width="130"
            ><template #default="{ text }"
              ><span class="positive">+{{ money(text) }}</span></template
            ></a-table-column
          ><a-table-column title="Tăng ca" data-index="overtimeAmount" :width="130"
            ><template #default="{ text }"
              ><span class="positive">+{{ money(text) }}</span></template
            ></a-table-column
          ><a-table-column title="Tổng phạt" data-index="totalPenalty" :width="130"
            ><template #default="{ text }"
              ><span class="negative">-{{ money(text) }}</span></template
            ></a-table-column
          ><a-table-column title="Thực nhận" data-index="netSalary" fixed="right" :width="160"
            ><template #default="{ text }"
              ><strong class="net-salary">{{ money(text) }}</strong></template
            ></a-table-column
          ></a-table
        ><a-empty
          v-if="!records.length && !loading"
          description="Chưa có phiếu lương cho kỳ đã chọn"
        />
      </section>
    </template>

    <a-modal
      v-model:open="emailOpen"
      title="Gửi phiếu lương qua email"
      :confirm-loading="sendingEmail"
      ok-text="Gửi email"
      cancel-text="Hủy"
      @ok="submitSendEmail"
    >
      <div class="leave-form-intro">
        <MailOutlined /><span
          ><strong>Gửi phiếu lương kèm PDF cho kỳ {{ month }}</strong
          ><small
            >Mỗi nhân viên nhận một email có phiếu lương PDF đính kèm. Giới hạn 20 email/lần để
            tránh gửi nhầm hàng loạt.</small
          ></span
        >
      </div>
      <a-form layout="vertical">
        <a-form-item label="Phạm vi gửi"
          ><a-select
            v-model:value="emailForm.departmentId"
            allow-clear
            show-search
            option-filter-prop="label"
            :options="leafOptions"
            placeholder="Toàn bộ kỳ lương (mọi phòng ban)"
        /></a-form-item>
        <a-form-item label="Gửi thử về một hộp thư (tùy chọn)" extra=""
          ><a-input
            v-model:value="emailForm.overrideEmail"
            type="email"
            placeholder="vidu@gmail.com"
        /></a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>
<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { Modal, message } from 'ant-design-vue'
import {
  ArrowRightOutlined,
  CalendarOutlined,
  DollarOutlined,
  DownloadOutlined,
  FileDoneOutlined,
  FileExcelOutlined,
  FilePdfOutlined,
  GiftOutlined,
  LockOutlined,
  MailOutlined,
  MinusCircleOutlined,
  ReloadOutlined,
  SendOutlined,
  SyncOutlined,
  ThunderboltOutlined,
  UnlockOutlined,
  WalletOutlined,
  WarningOutlined,
} from '@ant-design/icons-vue'
import PageTitle from '../../components/PageTitle.vue'
import MetricCard from '../../components/MetricCard.vue'
import StatusTag from '../../components/StatusTag.vue'
import EmployeeAvatar from '../../components/EmployeeAvatar.vue'
import { useAuthStore } from '../../stores/authStore'
import { hrService, payrollService } from '../../services/api'
import { errorMessage, money, monthNow } from '../../utils/helpers'
const auth = useAuthStore()
const loading = ref(false),
  month = ref(monthNow()),
  periods = ref([]),
  selectedPeriodId = ref(null),
  selectedDepartment = ref(auth.departmentId || null),
  departments = ref([]),
  records = ref([]),
  allRecords = ref([]),
  summary = ref({}),
  dashboard = ref(null),
  payslips = ref([]),
  historyItems = ref([]),
  historySummary = ref({}),
  historyTotal = ref(0),
  historyYear = ref(new Date().getFullYear()),
  selectedPayslip = ref(null),
  emailOpen = ref(false),
  sendingEmail = ref(false)
const emailForm = reactive({ departmentId: null, overrideEmail: '' })
const latest = computed(() => payslips.value[0])
const historyYearOptions = computed(() =>
  Array.from({ length: 6 }, (_, index) => {
    const year = new Date().getFullYear() - index
    return { value: year, label: `Năm ${year}` }
  }),
)
const currentPeriod = computed(() => periods.value.find((x) => x.id === selectedPeriodId.value))
const periodOptions = computed(() =>
  periods.value
    .filter((x) => x.monthYear === month.value)
    .map((x) => ({ value: x.id, label: `Phiên bản ${x.version} · ${x.status}` })),
)
const leafOptions = computed(() =>
  departments.value.flatMap((p) =>
    (p.children || []).map((c) => ({ value: c.id, label: `${p.name} / ${c.name}` })),
  ),
)
const workflow = [
  {
    status: 'Preview',
    title: 'Tạm tính',
    description: 'Đồng bộ công và tính lương',
    icon: SyncOutlined,
  },
  { status: 'Submitted', title: 'Kiểm tra', description: 'HR gửi Admin chốt', icon: SendOutlined },
  {
    status: 'Finalized',
    title: 'Đã chốt',
    description: 'Khóa kỳ lương chính thức',
    icon: LockOutlined,
  },
]
const workflowIndex = computed(
  () =>
    ({ Draft: -1, Reopened: 0, Preview: 0, Submitted: 1, Finalized: 2 })[
      currentPeriod.value?.status
    ] ?? -1,
)
const canRecalculate = computed(() =>
  ['Preview', 'Reopened', 'Draft'].includes(currentPeriod.value?.status),
)
const canSubmit = computed(() => currentPeriod.value?.status === 'Preview')
const canFinalize = computed(
  () => auth.isAdmin && ['Submitted', 'Preview'].includes(currentPeriod.value?.status),
)
const canReopen = computed(() => auth.isAdmin && currentPeriod.value?.status === 'Finalized')
const departmentBreakdown = computed(() => {
  const groups = new Map()
  for (const r of allRecords.value) {
    const g = groups.get(r.departmentId) || {
      id: r.departmentId,
      name: r.departmentName,
      count: 0,
      net: 0,
      overtime: 0,
      penalty: 0,
    }
    g.count += 1
    g.net += r.netSalary || 0
    g.overtime += r.overtimeAmount || 0
    g.penalty += r.totalPenalty || 0
    groups.set(r.departmentId, g)
  }
  const list = [...groups.values()].sort((a, b) => b.net - a.net)
  const max = Math.max(...list.map((x) => x.net), 1)
  const total = list.reduce((s, x) => s + x.net, 0) || 1
  return list.map((x) => ({
    ...x,
    average: x.count ? x.net / x.count : 0,
    percent: Math.max(2, Math.round((x.net / max) * 100)),
    share: ((x.net / total) * 100).toFixed(1),
  }))
})
const deptTotalNet = computed(() => allRecords.value.reduce((s, x) => s + (x.netSalary || 0), 0))
function applyDepartmentFilter() {
  records.value = selectedDepartment.value
    ? allRecords.value.filter((x) => x.departmentId === selectedDepartment.value)
    : allRecords.value
}
function pickDepartment(id) {
  selectedDepartment.value = selectedDepartment.value === id ? null : id
  applyDepartmentFilter()
}
async function load() {
  loading.value = true
  try {
    if (auth.isEmployee) {
      const [allPayslips] = await Promise.all([payrollService.myPayslips(), loadHistory()])
      payslips.value = allPayslips
    } else {
      const d = await hrService.departments()
      departments.value = d
      if (auth.isAdmin || auth.isHR) {
        periods.value = await payrollService.periods()
        selectLatestPeriod()
      }
      await loadRolePayroll()
    }
  } catch (e) {
    message.error(errorMessage(e))
  } finally {
    loading.value = false
  }
}
async function loadHistory() {
  try {
    const result = await payrollService.myPayslipHistory(historyYear.value, 1, 12)
    historyItems.value = result.items || []
    historySummary.value = result.summary || {}
    historyTotal.value = result.total || 0
  } catch (e) {
    historyItems.value = []
    historySummary.value = {}
    historyTotal.value = 0
    message.warning(errorMessage(e, 'Không tải được lịch sử lương.'))
  }
}
function selectLatestPeriod() {
  const list = periods.value.filter((x) => x.monthYear === month.value)
  selectedPeriodId.value = list[0]?.id || null
}
async function loadRolePayroll() {
  loading.value = true
  try {
    if (auth.isManager) {
      dashboard.value = await payrollService.dashboard(month.value)
      selectedPeriodId.value = dashboard.value.period.id
      allRecords.value = await payrollService.periodRecords(selectedPeriodId.value)
      applyDepartmentFilter()
      summary.value = {
        employeeCount: records.value.length,
        totalNetSalary: records.value.reduce((s, x) => s + x.netSalary, 0),
        totalOvertime: records.value.reduce((s, x) => s + x.overtimeAmount, 0),
        totalPenalty: records.value.reduce((s, x) => s + x.totalPenalty, 0),
      }
    } else {
      selectLatestPeriod()
      await loadPeriodRecords()
    }
  } catch (e) {
    records.value = []
    message.warning(errorMessage(e, 'Chưa có kỳ lương được phép xem.'))
  } finally {
    loading.value = false
  }
}
async function loadPeriodRecords() {
  if (!selectedPeriodId.value) {
    allRecords.value = []
    records.value = []
    summary.value = {}
    return
  }
  loading.value = true
  try {
    allRecords.value = await payrollService.periodRecords(selectedPeriodId.value)
    applyDepartmentFilter()
    try {
      summary.value = await payrollService.summary(selectedPeriodId.value)
    } catch {
      summary.value = {
        employeeCount: records.value.length,
        totalNetSalary: records.value.reduce((s, x) => s + x.netSalary, 0),
        totalOvertime: records.value.reduce((s, x) => s + x.overtimeAmount, 0),
        totalPenalty: records.value.reduce((s, x) => s + x.totalPenalty, 0),
      }
    }
  } catch (e) {
    message.error(errorMessage(e))
  } finally {
    loading.value = false
  }
}
async function syncPreview() {
  loading.value = true
  try {
    await payrollService.syncPreview(month.value)
    message.success('Đã đồng bộ dữ liệu công và tạo bảng lương tạm tính.')
    periods.value = await payrollService.periods()
    selectLatestPeriod()
    await loadPeriodRecords()
  } catch (e) {
    message.error(errorMessage(e))
  } finally {
    loading.value = false
  }
}
async function recalculate() {
  try {
    await payrollService.recalculate(month.value)
    message.success('Đã tính lại bảng lương.')
    await load()
  } catch (e) {
    message.error(errorMessage(e))
  }
}
function submitPeriod() {
  Modal.confirm({
    title: 'Gửi kỳ lương chờ Admin chốt?',
    content: 'HR vẫn có thể kiểm tra dữ liệu, nhưng bước tiếp theo cần Admin phê duyệt.',
    async onOk() {
      try {
        await payrollService.submit(selectedPeriodId.value)
        message.success('Đã gửi kỳ lương.')
        await load()
      } catch (e) {
        message.error(errorMessage(e))
      }
    },
  })
}
function finalizePeriod() {
  Modal.confirm({
    title: `Chốt lương tháng ${month.value}?`,
    content: 'Sau khi chốt, phiếu lương chính thức sẽ được hiển thị cho nhân viên.',
    async onOk() {
      try {
        await payrollService.finalize(selectedPeriodId.value)
        message.success('Đã chốt kỳ lương.')
        await load()
      } catch (e) {
        message.error(errorMessage(e))
      }
    },
  })
}
function reopenPeriod() {
  const reason = prompt('Lý do mở lại kỳ lương:')
  if (reason)
    payrollService
      .reopen(selectedPeriodId.value, reason)
      .then(() => {
        message.success('Đã tạo phiên bản kỳ lương mới.')
        load()
      })
      .catch((e) => message.error(errorMessage(e)))
}
function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
async function downloadCsv() {
  try {
    saveBlob(
      await payrollService.downloadCsv(selectedPeriodId.value),
      `Bang-luong-${month.value}.csv`,
    )
  } catch (e) {
    message.error(errorMessage(e))
  }
}
async function downloadPdf() {
  try {
    saveBlob(
      await payrollService.downloadPdf(selectedPeriodId.value, selectedDepartment.value),
      `Bang-luong-${month.value}.pdf`,
    )
  } catch (e) {
    message.error(errorMessage(e))
  }
}
async function downloadXlsx() {
  try {
    saveBlob(
      await payrollService.downloadXlsx(selectedPeriodId.value, selectedDepartment.value),
      `Bang-luong-${month.value}.xlsx`,
    )
  } catch (e) {
    message.error(errorMessage(e))
  }
}
async function downloadMyPdf() {
  if (!selectedPayslip.value?.period?.monthYear) return
  try {
    saveBlob(
      await payrollService.myPayslipPdf(selectedPayslip.value.period.monthYear),
      `Phieu-luong-${selectedPayslip.value.period.monthYear}.pdf`,
    )
  } catch (e) {
    message.error(errorMessage(e))
  }
}
function openSendEmail() {
  emailForm.departmentId = selectedDepartment.value || null
  emailForm.overrideEmail = ''
  emailOpen.value = true
}
async function submitSendEmail() {
  sendingEmail.value = true
  try {
    const r = await payrollService.sendPayslips(selectedPeriodId.value, {
      departmentId: emailForm.departmentId || null,
      overrideEmail: emailForm.overrideEmail?.trim() || null,
    })
    message.success(
      `Đã gửi ${r.sent} email${r.failed ? `, ${r.failed} lỗi` : ''}${r.skipped ? `, ${r.skipped} bỏ qua (thiếu email)` : ''}.`,
    )
    if (r.errors?.length) message.warning(r.errors[0])
    emailOpen.value = false
  } catch (e) {
    message.error(errorMessage(e))
  } finally {
    sendingEmail.value = false
  }
}
onMounted(load)
</script>
