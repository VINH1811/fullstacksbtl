import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'

const root = process.cwd()
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8')
const exists = (file) => fs.existsSync(path.join(root, file))
const checks = []
const check = (label, condition) => checks.push({ label, condition: Boolean(condition) })

const router = read('src/router/index.js')
const api = read('src/services/api.js')
const http = read('src/api/http.js')
const layout = read('src/layouts/RoleLayout.vue')
const landing = read('src/views/public/LandingView.vue')
const login = read('src/views/auth/LoginView.vue')
const people = read('src/views/app/PeopleView.vue')
const attendance = read('src/views/app/AttendanceView.vue')
const payroll = read('src/views/app/PayrollView.vue')

check('Trang giới thiệu công khai là route gốc', router.includes("path: '/'"))
check('Có trang đăng nhập riêng', router.includes("path: '/login'"))
check('Đăng xuất quay lại trang giới thiệu', layout.includes("router.replace('/')"))
check('Có phân quyền 4 vai trò', ['Admin', 'HR', 'Manager', 'Employee'].every((role) => router.includes(role) || layout.includes(role)))
check('Có shell điều hướng thích ứng desktop/mobile', layout.includes('mobile-bottom-nav') && layout.includes('desktop-sidebar'))
check('Landing có hero, tính năng, vai trò và CTA', ['hero-section', 'feature-bento', 'role-cards', 'cta-section'].every((token) => landing.includes(token)))
check('Login có tài khoản demo và form xác thực', login.includes('demo-accounts') && login.includes('auth.login'))
check('Quản lý nhân sự có quy trình onboarding', people.includes('hrService.onboard') && people.includes('onboardOpen'))
check('Chấm công có Face ID check-in/check-out', attendance.includes('FaceCaptureModal') && attendance.includes('checkIn') && attendance.includes('checkOut'))
check('Tiền lương có tạm tính, gửi duyệt và chốt', ['syncPreview', 'submit', 'finalize', 'reopen'].every((token) => payroll.includes(token)))
check('API dùng đúng ba service backend', http.includes('datan1-addeckcgh9dbd3hz') && http.includes('datan2-cucnfrd6azgwdjdu') && http.includes('datan3-b4hxczaucrfbh2g8'))
check('JWT được gắn cho cả ba service', http.includes('Authorization = `Bearer ${token}`'))
check('API nhân sự, chấm công và lương đã khai báo', api.includes('export const hrService') && api.includes('export const attendanceService') && api.includes('export const payrollService'))
check('Có model Face ID trong public', exists('public/models/tiny_face_detector_model.bin') && exists('public/models/face_recognition_model.bin'))
check('Có production build', exists('dist/index.html'))

const failed = checks.filter((item) => !item.condition)
for (const item of checks) console.log(`${item.condition ? '✓' : '✗'} ${item.label}`)
console.log(`\n${checks.length - failed.length}/${checks.length} kiểm tra đạt.`)
if (failed.length) process.exit(1)
