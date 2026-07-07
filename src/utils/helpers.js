export const money = (value) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(Number(value || 0))
export const number = (value) => new Intl.NumberFormat('vi-VN').format(Number(value || 0))
export const shortDate = (value) => value ? new Intl.DateTimeFormat('vi-VN').format(new Date(`${value}`.length === 10 ? `${value}T00:00:00` : value)) : '—'
export const dateTime = (value) => value ? new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value)) : '—'
export const monthNow = () => new Date().toISOString().slice(0, 7)
export const todayIso = () => new Date().toISOString().slice(0, 10)
export const firstOfMonth = () => `${monthNow()}-01`
export const lastOfMonth = () => {
  const d = new Date(); return new Date(d.getFullYear(), d.getMonth() + 1, 0).toISOString().slice(0, 10)
}
export function errorMessage(error, fallback = 'Không thể hoàn tất thao tác.') {
  const data = error?.response?.data
  if (typeof data === 'string') return data
  if (data?.message) return data.message
  // ValidationProblemDetails của ASP.NET Core: { title, errors: { Field: [msg, ...] } }
  // Hiển thị chi tiết từng trường thay vì title chung chung "One or more validation errors occurred."
  if (data?.errors && typeof data.errors === 'object') {
    const details = Object.entries(data.errors)
      .flatMap(([field, messages]) => (Array.isArray(messages) ? messages : [messages]).map((m) => fieldLabel(field, m)))
      .filter(Boolean)
    if (details.length) return details.join(' ')
  }
  if (data?.title) return data.title
  if (Array.isArray(data)) return data.map((x) => x.description || x.code || String(x)).join(', ')
  return error?.message || fallback
}
function fieldLabel(field, raw) {
  const names = { Code: 'Mã', Name: 'Tên', Kind: 'Loại', Email: 'Email', PhoneNumber: 'Số điện thoại', FullName: 'Họ tên', Reason: 'Lý do', NewPassword: 'Mật khẩu mới', Password: 'Mật khẩu' }
  const label = names[field] || field
  const msg = String(raw)
  if (/maximum length of '?(\d+)/i.test(msg)) return `${label} vượt quá ${msg.match(/'?(\d+)/)[1]} ký tự.`
  if (/required|is required|must not be empty/i.test(msg)) return `${label} không được để trống.`
  if (/could not be converted|is not valid|invalid/i.test(msg)) return `${label} không hợp lệ.`
  return field && field !== '$' ? `${label}: ${msg}` : msg
}
export const statusLabel = (status) => ({
  Active: 'Đang làm việc', Former: 'Cựu nhân viên', Pending: 'Chờ duyệt', ManagerApproved: 'Chờ Admin', Approved: 'Đã duyệt', Rejected: 'Từ chối',
  Open: 'Đang mở', Preview: 'Tạm tính', Closed: 'Đã chốt', Reopened: 'Đã mở lại', Draft: 'Bản nháp', Submitted: 'Chờ chốt', Finalized: 'Đã chốt',
  Present: 'Có mặt', Absent: 'Vắng mặt', PaidLeave: 'Nghỉ phép', EventLeave: 'Nghỉ sự kiện', MissingCheckoutPending: 'Thiếu check-out', MissingCheckoutApproved: 'Đã xác nhận', MissingCheckoutRejected: 'Bị từ chối',
  Accepted: 'Tham gia', Declined: 'Từ chối', Regular: 'Ca thường', Overtime: 'Tăng ca', Weekend: 'Cuối tuần', NightShift: 'Ca tối', Hourly: 'Theo giờ',
}[status] || status || '—')
export const statusColor = (status) => ({
  Active: 'green', Former: 'default', Pending: 'gold', ManagerApproved: 'orange', Approved: 'green', Rejected: 'red',
  Open: 'blue', Preview: 'cyan', Closed: 'green', Reopened: 'purple', Draft: 'default', Submitted: 'gold', Finalized: 'green',
  Present: 'green', PaidLeave: 'blue', EventLeave: 'cyan', MissingCheckoutPending: 'orange', MissingCheckoutApproved: 'green', MissingCheckoutRejected: 'red',
  Accepted: 'green', Declined: 'red', Regular: 'blue', Overtime: 'purple', Weekend: 'magenta',
}[status] || 'default')
export const initials = (name = '') => name.trim().split(/\s+/).slice(-2).map(x => x[0]).join('').toUpperCase() || 'WL'
