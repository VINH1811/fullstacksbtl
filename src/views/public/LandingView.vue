<template>
  <div class="landing-page landing-v7 landing-v9 landing-v10" :style="{ '--landing-scroll': scrollProgress }">
    <div class="landing-scroll-progress" :style="{ transform: `scaleX(${scrollProgress})` }"></div>
    <header class="landing-nav" :class="{ scrolled }">
      <AppLogo />
      <nav class="landing-nav-links">
        <a href="#platform" :class="{ active: activeSection === 'platform' }">Nền tảng</a>
        <a href="#experience" :class="{ active: activeSection === 'experience' }">Trải nghiệm</a>
        <a href="#roles" :class="{ active: activeSection === 'roles' }">Vai trò</a>
        <a href="#architecture" :class="{ active: activeSection === 'architecture' }">Kiến trúc</a>
      </nav>
      <router-link to="/login" class="landing-login">Đăng nhập <ArrowRightOutlined /></router-link>
      <button class="landing-menu-toggle" type="button" aria-label="Mở menu" @click="mobileNavOpen = !mobileNavOpen">
        <CloseOutlined v-if="mobileNavOpen" />
        <MenuOutlined v-else />
      </button>
    </header>

    <transition name="mobile-menu-sheet">
      <div v-if="mobileNavOpen" class="landing-mobile-menu">
        <div class="mobile-menu-light"></div>
        <span>WLPRO NAVIGATION</span>
        <a href="#platform" @click="mobileNavOpen = false">Nền tảng <ArrowRightOutlined /></a>
        <a href="#experience" @click="mobileNavOpen = false">Trải nghiệm <ArrowRightOutlined /></a>
        <a href="#roles" @click="mobileNavOpen = false">Vai trò <ArrowRightOutlined /></a>
        <a href="#architecture" @click="mobileNavOpen = false">Kiến trúc <ArrowRightOutlined /></a>
        <router-link to="/login" class="mobile-menu-login" @click="mobileNavOpen = false">Đăng nhập hệ thống <ArrowRightOutlined /></router-link>
      </div>
    </transition>

    <main>
      <section class="hero-section hero-v7" @mousemove="onHeroMove" @mouseleave="resetHero">
        <div class="hero-grid"></div>
        <VisualField class="hero-constellation" :density="58" :connection-distance="145" />
        <div class="hero-noise"></div>
        <div class="hero-v8-sparks"><i></i><i></i><i></i><i></i></div>
        <div class="hero-rings"><i></i><i></i><i></i><i></i></div>
        <div class="hero-aurora hero-aurora-one"></div>
        <div class="hero-aurora hero-aurora-two"></div>
        <div class="hero-orbit orbit-one"></div>
        <div class="hero-orbit orbit-two"></div>

        <div class="hero-copy">
          <div class="hero-badge"><span></span> Workforce operating system · 2026</div>
          <h1>Quản trị con người<br><em>đẹp hơn. thông minh hơn.</em></h1>
          <p class="hero-lead">WLPRO kết nối nhân sự, chấm công, tăng ca, cuộc họp và tiền lương trong một trải nghiệm thống nhất — mạnh mẽ cho quản trị, sống động cho nhân viên, và đủ đẳng cấp để trở thành mặt tiền chuyên nghiệp cho toàn bộ hệ thống của bạn.</p>
          <div class="hero-feature-strip">
            <article><small>Experience</small><strong>Human-first UI</strong><p>Typography cân đối, hiệu ứng tinh tế và bố cục hiện đại.</p></article>
            <article><small>Automation</small><strong>Decision-ready</strong><p>Công, nghỉ, tăng ca và lương được trình bày thành các lớp rõ ràng.</p></article>
            <article><small>Identity</small><strong>Premium motion</strong><p>Ánh sáng, aurora, parallax nhẹ và các lớp kính tạo chiều sâu.</p></article>
          </div>
          <div class="hero-actions">
            <router-link to="/login" class="primary-cta">Bắt đầu trải nghiệm <ArrowRightOutlined /></router-link>
            <a href="#platform" class="secondary-cta"><PlayCircleOutlined /> Khám phá nền tảng</a>
          </div>
          <div class="hero-trust">
            <div><strong>425+</strong><span>nhân sự mẫu</span></div>
            <div><strong>25</strong><span>phòng ban</span></div>
            <div><strong>3</strong><span>microservices</span></div>
            <div><strong>4</strong><span>vai trò</span></div>
          </div>
        </div>

        <div class="hero-visual hero-command-stage" :style="heroStyle">
          <div class="visual-halo"></div>
          <div class="glass-dashboard fx-tilt">
            <div class="dashboard-topline">
              <div><span class="mini-brand"><i></i> WLPRO COMMAND</span><small>LIVE</small></div>
              <span class="dashboard-date">02 JUL · 09:41</span>
            </div>
            <div class="dashboard-greeting"><div><small>GOOD MORNING, ADMIN</small><h3>Workforce Pulse</h3></div><span class="pulse-status"><i></i> All systems healthy</span></div>
            <div class="dashboard-stat-grid">
              <article><span><TeamOutlined /></span><div><small>Nhân sự hoạt động</small><strong>425</strong><b>+4.2%</b></div></article>
              <article><span class="violet"><ScanOutlined /></span><div><small>Đúng giờ hôm nay</small><strong>96.8%</strong><b>Live</b></div></article>
              <article><span class="orange"><DollarOutlined /></span><div><small>Quỹ lương dự kiến</small><strong>4.82B</strong><b>06/2026</b></div></article>
            </div>
            <div class="dashboard-analytics">
              <div class="analytics-card">
                <div class="analytics-head"><span><strong>Attendance intelligence</strong><small>7 ngày gần nhất</small></span><b>+12.4%</b></div>
                <div class="analytics-chart"><i v-for="(height, index) in [45, 68, 58, 82, 63, 92, 76, 88, 72, 96]" :key="index" :style="{ height: `${height}%` }"></i></div>
              </div>
              <div class="analytics-side">
                <span class="ring"><b>95%</b><small>Công chuẩn</small></span>
                <div><strong>312</strong><small>nhân viên đủ phụ cấp</small></div>
              </div>
            </div>
            <div class="dashboard-feed">
              <span><CheckCircleFilled /></span><div><strong>Kỳ lương tháng 06 sẵn sàng kiểm tra</strong><small>Không còn yêu cầu chờ duyệt · 2 phút trước</small></div><ArrowRightOutlined />
            </div>
          </div>

          <div class="floating-glass face-float"><ScanOutlined /><span><small>FACE ID</small><strong>Verified 07:54</strong></span><CheckCircleFilled /></div>
          <div class="floating-glass payroll-float"><DollarOutlined /><span><small>PAYROLL</small><strong>12 kỳ đã chốt</strong></span></div>
          <div class="floating-glass people-float"><EmployeeAvatar name="Minh Anh" :size="38" /><span><small>SELF SERVICE</small><strong>Good morning, Minh Anh</strong></span></div>
        </div>

        <a href="#platform" class="scroll-cue"><span></span> Cuộn để khám phá</a>
      </section>

      <section class="logo-marquee" aria-label="Điểm nổi bật">
        <div class="marquee-track">
          <span v-for="item in marqueeItems" :key="item"><CheckCircleFilled /> {{ item }}</span>
          <span v-for="item in marqueeItems" :key="`copy-${item}`"><CheckCircleFilled /> {{ item }}</span>
        </div>
      </section>

      <section class="motion-story reveal-section" data-reveal>
        <div class="motion-story-copy">
          <span class="eyebrow">A SYSTEM IN MOTION</span>
          <h2>Mỗi thao tác tạo ra một luồng dữ liệu có thể nhìn thấy.</h2>
          <p>Từ hồ sơ nhân viên đến ca làm, tăng ca và bảng lương — WLPRO biến quy trình phức tạp thành một hành trình trực quan, có nhịp điệu và dễ hiểu.</p>
        </div>
        <div class="motion-river" aria-hidden="true">
          <svg viewBox="0 0 1200 230" preserveAspectRatio="none">
            <defs>
              <linearGradient id="riverGradient" x1="0" x2="1"><stop stop-color="#246bfe"/><stop offset=".5" stop-color="#7c4dff"/><stop offset="1" stop-color="#0bb993"/></linearGradient>
            </defs>
            <path class="river-path river-path-soft" d="M0 150 C180 20, 320 220, 520 110 S850 20, 1200 135" />
            <path class="river-path" d="M0 150 C180 20, 320 220, 520 110 S850 20, 1200 135" />
          </svg>
          <i class="river-dot dot-a"></i><i class="river-dot dot-b"></i><i class="river-dot dot-c"></i>
        </div>
        <div class="motion-steps">
          <article><span>01</span><strong>People Core</strong><p>Tiếp nhận nhân sự, hợp đồng và cấu trúc tổ chức.</p></article>
          <article><span>02</span><strong>Attendance</strong><p>Ca làm, Face ID, nghỉ phép và tăng ca.</p></article>
          <article><span>03</span><strong>Manager Flow</strong><p>Phê duyệt, cuộc họp và xử lý ngoại lệ.</p></article>
          <article><span>04</span><strong>Payroll</strong><p>Tạm tính, kiểm tra, chốt và lưu phiên bản.</p></article>
        </div>
      </section>

      <section class="visual-lab-section reveal-section" data-reveal>
        <VisualField class="visual-lab-field" :density="36" :connection-distance="118" accent="143, 118, 255" />
        <div class="visual-lab-copy">
          <span class="eyebrow light">IMMERSIVE VISUAL SYSTEM</span>
          <h2>Ánh sáng dẫn đường.<br>Chuyển động kể câu chuyện.</h2>
          <p>Mỗi lớp hiệu ứng đều có mục đích: nhấn mạnh dữ liệu quan trọng, tạo chiều sâu và giúp người xem cảm nhận một hệ thống đang thực sự vận hành.</p>
          <div class="visual-lab-points">
            <span><i></i> GPU-friendly motion</span>
            <span><i></i> Adaptive on mobile</span>
            <span><i></i> Reduced-motion ready</span>
          </div>
        </div>
        <div class="visual-lab-stage">
          <article class="holo-card holo-face fx-tilt">
            <div class="holo-card-head"><span><ScanOutlined /></span><small>IDENTITY SIGNAL</small><b>LIVE</b></div>
            <div class="face-wave"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
            <strong>Face ID verified</strong><p>Một khuôn mặt · một danh tính · một lịch sử minh bạch.</p>
          </article>
          <article class="holo-card holo-network fx-tilt">
            <div class="holo-card-head"><span><ApiOutlined /></span><small>EVENT NETWORK</small><b>SYNC</b></div>
            <div class="network-orbit"><span class="network-core">WL</span><i></i><i></i><i></i><em>HR</em><em>AT</em><em>PR</em></div>
            <strong>3 services in motion</strong><p>REST API và RabbitMQ kết nối toàn bộ luồng nghiệp vụ.</p>
          </article>
          <article class="holo-card holo-payroll fx-tilt">
            <div class="holo-card-head"><span><DollarOutlined /></span><small>PAYROLL PULSE</small><b>95%</b></div>
            <div class="payroll-spectrum"><i v-for="height in [32,46,68,54,82,72,94,63,78,48,88,70]" :key="height" :style="{ height: `${height}%` }"></i></div>
            <strong>Transparent calculation</strong><p>Công, phụ cấp, tăng ca và phạt được thể hiện thành từng lớp.</p>
          </article>
        </div>
      </section>

      <section id="platform" class="section platform-section reveal-section" data-reveal>
        <div class="section-heading centered">
          <span class="eyebrow">ONE CONNECTED PLATFORM</span>
          <h2>Một hệ thống. Toàn bộ vòng đời nhân sự.</h2>
          <p>Từ ngày đầu tiên gia nhập đến từng lần chấm công và bảng lương cuối tháng — mọi dữ liệu được kết nối theo đúng nghiệp vụ.</p>
        </div>

        <div class="feature-bento">
          <article class="bento-card bento-wide bento-people fx-tilt">
            <div><span class="bento-icon"><TeamOutlined /></span><small>PEOPLE CORE</small><h3>Quản lý nhân sự theo cấu trúc thật</h3><p>Khối, phòng ban, chức vụ, tài khoản và hợp đồng trong một quy trình tiếp nhận thống nhất.</p><ul><li><CheckOutlined /> 1 Trưởng phòng · tối đa 2 Phó phòng</li><li><CheckOutlined /> Lịch sử thăng chức và điều chuyển</li></ul></div>
            <div class="mini-org-chart"><div class="org-root"><ApartmentOutlined /> Khối Công nghệ</div><span></span><div class="org-leaves"><i>Phát triển</i><i>Kiểm thử</i><i>Hạ tầng</i></div></div>
          </article>

          <article class="bento-card bento-face fx-tilt"><span class="bento-icon"><ScanOutlined /></span><small>SMART ATTENDANCE</small><h3>Face ID có kiểm soát</h3><p>Đăng ký một lần, kiểm tra trùng khuôn mặt và xử lý thiếu check-out minh bạch.</p><div class="scan-demo"><span><UserOutlined /></span><i></i><i></i><i></i><i></i><b><CheckCircleFilled /> Identity matched</b></div></article>

          <article class="bento-card bento-pay fx-tilt"><span class="bento-icon"><DollarOutlined /></span><small>TRANSPARENT PAYROLL</small><h3>Lương dễ hiểu, dễ kiểm tra</h3><p>Hệ số chức vụ, hợp đồng, tăng ca, phụ cấp và phạt hiển thị thành từng lớp rõ ràng.</p><div class="salary-mini"><span>Lương chức vụ</span><strong>14.400.000đ</strong><i></i><small>+ Tăng ca · + Phụ cấp · − Phạt</small></div></article>

          <article class="bento-card bento-meeting fx-tilt"><span class="bento-icon"><VideoCameraOutlined /></span><small>TEAM COLLABORATION</small><h3>Cuộc họp có ngữ cảnh</h3><p>Kiểm tra nghỉ phép, nhận phản hồi và xử lý lý do từ chối ngay trong luồng quản lý.</p><div class="meeting-avatars"><EmployeeAvatar v-for="name in ['An','Bình','Chi','Dũng']" :key="name" :name="name" :size="36" /><b>+12</b></div></article>
        </div>
      </section>

      <section id="experience" class="section experience-section experience-v7 reveal-section" data-reveal>
        <div class="experience-copy">
          <span class="eyebrow">EMPLOYEE EXPERIENCE</span>
          <h2>Không phải một bảng dữ liệu.<br>Mà là một ngày làm việc sống động.</h2>
          <p>Nhân viên mở hệ thống để biết hôm nay cần làm gì, chấm công trong vài giây, phản hồi cuộc họp, xem tiến độ công và hiểu rõ thu nhập của mình.</p>
          <ul><li><CheckCircleFilled /> Quick actions theo ngữ cảnh hôm nay</li><li><CheckCircleFilled /> Tiến độ 95% công chuẩn trực quan</li><li><CheckCircleFilled /> Lương, tăng ca và phạt minh bạch</li></ul>
          <router-link to="/login" class="text-link">Trải nghiệm Employee workspace <ArrowRightOutlined /></router-link>
        </div>

        <div class="employee-showcase showcase-v7">
          <div class="phone-glow"></div>
          <div class="phone-shell">
            <div class="phone-notch"></div>
            <div class="phone-top"><span>9:41</span><i></i></div>
            <div class="phone-greet"><small>Thứ Hai, 02 tháng 07</small><h3>Chào buổi sáng, Minh Anh</h3><p>Sẵn sàng cho một ngày hiệu quả.</p></div>
            <div class="phone-status"><span><CheckCircleFilled /></span><div><small>Ca sáng · 08:00–12:00</small><strong>Đã check-in lúc 07:54</strong></div></div>
            <div class="phone-actions"><button><ScanOutlined /><span>Chấm công</span></button><button><CalendarOutlined /><span>Xin nghỉ</span></button><button><ClockCircleOutlined /><span>Tăng ca</span></button><button><DollarOutlined /><span>Lương</span></button></div>
            <div class="phone-progress"><div><strong>Tiến độ công tháng</strong><b>95%</b></div><span><i></i></span><small>42/44 ca được công nhận · Đủ điều kiện phụ cấp</small></div>
            <div class="phone-meeting"><span><VideoCameraOutlined /></span><div><small>14:00 hôm nay</small><strong>Họp Sprint tháng 7</strong><p>Innovation Hub</p></div><b>Chi tiết</b></div>
          </div>
          <div class="showcase-note note-one"><span>01</span><p><strong>Today-first</strong>Ưu tiên việc cần làm hôm nay</p></div>
          <div class="showcase-note note-two"><span>02</span><p><strong>Human-centered</strong>Thân thiện với mọi nhân viên</p></div>
          <div class="showcase-note note-three"><span>03</span><p><strong>Transparent</strong>Hiểu rõ từng khoản thu nhập</p></div>
        </div>
      </section>

      <section id="roles" class="section roles-section reveal-section" data-reveal>
        <div class="section-heading centered"><span class="eyebrow">ROLE-BASED BY DESIGN</span><h2>Mỗi người một không gian.<br>Cùng vận hành trên một nguồn dữ liệu.</h2></div>
        <div class="role-cards"><article class="fx-tilt" v-for="role in roles" :key="role.name" :style="{ '--role': role.color }"><span><component :is="role.icon" /></span><small>{{ role.code }}</small><h3>{{ role.name }}</h3><p>{{ role.description }}</p><ul><li v-for="item in role.items" :key="item"><CheckOutlined /> {{ item }}</li></ul></article></div>
      </section>

      <section id="architecture" class="section architecture-section reveal-section" data-reveal>
        <div class="architecture-card architecture-v7">
          <div><span class="eyebrow light">MICROSERVICES ARCHITECTURE</span><h2>Độc lập để mạnh mẽ.<br>Kết nối để liền mạch.</h2><p>Ba dịch vụ backend vận hành riêng biệt, cùng xác thực JWT và đồng bộ nghiệp vụ bằng REST API cùng RabbitMQ.</p><router-link to="/login" class="light-cta">Truy cập hệ thống <ArrowRightOutlined /></router-link></div>
          <div class="service-map"><div class="service-node gateway"><ApiOutlined /><strong>Frontend Gateway</strong><small>Vue · JWT · Role UX</small></div><span class="map-line"></span><div class="service-row"><div class="service-node"><TeamOutlined /><strong>HR Core</strong><small>Nhom1DB</small></div><div class="service-node"><ScanOutlined /><strong>Attendance</strong><small>Nhom2DB</small></div><div class="service-node"><DollarOutlined /><strong>Payroll</strong><small>Nhom3DB</small></div></div></div>
        </div>
      </section>

      <section class="cta-section cta-v7 reveal-section" data-reveal>
        <div class="cta-orb one"></div><div class="cta-orb two"></div><div class="cta-grid"></div>
        <span class="eyebrow light">READY TO ENTER?</span><h2>Đưa vận hành nhân sự<br>lên một tầm cao mới.</h2><p>Đăng nhập vào WLPRO và khám phá không gian làm việc được thiết kế riêng cho vai trò của bạn.</p><router-link to="/login" class="primary-cta white">Đăng nhập ngay <ArrowRightOutlined /></router-link>
      </section>
    </main>

    <footer class="landing-footer footer-v9 reveal-section" data-reveal>
      <div class="footer-v9-orb orb-a"></div><div class="footer-v9-orb orb-b"></div>
      <div class="footer-v9-grid"></div>
      <div class="footer-v9-cta">
        <span class="footer-v9-kicker"><i></i> WLPRO HRM EXPERIENCE</span>
        <h2>Một điểm vào đẹp.<br>Một hệ thống vận hành mạnh.</h2>
        <p>Đăng nhập để tiếp tục vào không gian làm việc được cá nhân hóa cho Admin, HR, Manager và Employee.</p>
        <div class="footer-v9-actions">
          <router-link to="/login" class="primary-cta white">Đăng nhập ngay <ArrowRightOutlined /></router-link>
          <a href="#platform" class="footer-ghost-link">Xem lại nền tảng</a>
        </div>
      </div>
      <div class="footer-v9-main">
        <div class="footer-v9-brand">
          <AppLogo />
          <p>Human Resource Management được xây dựng theo kiến trúc microservices, tập trung vào trải nghiệm người dùng, tính minh bạch và khả năng vận hành thực tế.</p>
        </div>
        <div class="footer-v9-links">
          <div><strong>Nền tảng</strong><a href="#platform">People Core</a><a href="#experience">Employee Experience</a><a href="#architecture">Microservices</a></div>
          <div><strong>Vai trò</strong><a href="#roles">Admin & HR</a><a href="#roles">Manager</a><a href="#roles">Employee</a></div>
          <div><strong>Truy cập</strong><router-link to="/login">Đăng nhập</router-link><span>JWT secured</span><span>3 services connected</span></div>
        </div>
      </div>
      <div class="footer-v9-bottom"><small>© 2026 WLPRO HRM · Modern workforce operating experience</small><span>Designed with clarity, motion and depth.</span></div>
    </footer>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  ApiOutlined, ApartmentOutlined, ArrowRightOutlined, CalendarOutlined, CheckCircleFilled,
  CheckOutlined, ClockCircleOutlined, CrownOutlined, DollarOutlined, PlayCircleOutlined,
  SafetyCertificateOutlined, ScanOutlined, TeamOutlined, UserOutlined, VideoCameraOutlined,
  CloseOutlined, MenuOutlined,
} from '@ant-design/icons-vue'
import AppLogo from '../../components/AppLogo.vue'
import EmployeeAvatar from '../../components/EmployeeAvatar.vue'
import VisualField from '../../components/VisualField.vue'

const scrolled = ref(false)
const mobileNavOpen = ref(false)
const activeSection = ref('platform')
const scrollProgress = ref(0)
const heroX = ref(0)
const heroY = ref(0)
let revealObserver
let sectionObserver
let tiltNodes = []
let reducedMotion = false
let finePointer = false

const heroStyle = computed(() => ({
  transform: `translate3d(${heroX.value}px, ${heroY.value}px, 0)`,
}))

function onHeroMove(event) {
  if (!finePointer || reducedMotion) return
  const rect = event.currentTarget.getBoundingClientRect()
  heroX.value = ((event.clientX - rect.left) / rect.width - 0.5) * 12
  heroY.value = ((event.clientY - rect.top) / rect.height - 0.5) * 10
}

function handleTiltMove(event) {
  if (!finePointer || reducedMotion) return
  const node = event.currentTarget
  const rect = node.getBoundingClientRect()
  const x = (event.clientX - rect.left) / rect.width
  const y = (event.clientY - rect.top) / rect.height
  node.style.setProperty('--tilt-x', `${(0.5 - y) * 5.5}deg`)
  node.style.setProperty('--tilt-y', `${(x - 0.5) * 6.5}deg`)
  node.style.setProperty('--spot-x', `${x * 100}%`)
  node.style.setProperty('--spot-y', `${y * 100}%`)
}

function handleTiltLeave(event) {
  const node = event.currentTarget
  node.style.setProperty('--tilt-x', '0deg')
  node.style.setProperty('--tilt-y', '0deg')
  node.style.setProperty('--spot-x', '50%')
  node.style.setProperty('--spot-y', '50%')
}

function setupTilt() {
  tiltNodes = [...document.querySelectorAll('.fx-tilt')]
  tiltNodes.forEach((node) => {
    node.addEventListener('pointermove', handleTiltMove, { passive: true })
    node.addEventListener('pointerleave', handleTiltLeave)
  })
}

function resetHero() {
  heroX.value = 0
  heroY.value = 0
}

const onScroll = () => {
  scrolled.value = window.scrollY > 24
  const max = document.documentElement.scrollHeight - window.innerHeight
  scrollProgress.value = max > 0 ? Math.min(1, window.scrollY / max) : 0
}

onMounted(() => {
  reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  finePointer = window.matchMedia('(pointer: fine)').matches
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()

  revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add('is-visible')
    })
  }, { threshold: 0.14 })
  document.querySelectorAll('[data-reveal]').forEach((node) => revealObserver.observe(node))

  sectionObserver = new IntersectionObserver((entries) => {
    const current = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
    if (current?.target?.id) activeSection.value = current.target.id
  }, { rootMargin: '-25% 0px -60% 0px', threshold: [0.1, 0.35, 0.7] })
  document.querySelectorAll('#platform,#experience,#roles,#architecture').forEach((node) => sectionObserver.observe(node))
  setupTilt()
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  revealObserver?.disconnect()
  sectionObserver?.disconnect()
  tiltNodes.forEach((node) => {
    node.removeEventListener('pointermove', handleTiltMove)
    node.removeEventListener('pointerleave', handleTiltLeave)
  })
  document.body.style.overflow = ''
})

watch(mobileNavOpen, (open) => {
  document.body.style.overflow = open ? 'hidden' : ''
})

const marqueeItems = ['HR Core', 'Face ID Attendance', 'Payroll Automation', 'Employee Self Service', 'Role-based Security', 'RabbitMQ Events']
const roles = [
  { name: 'Admin', code: 'FULL CONTROL', color: '#246bfe', icon: CrownOutlined, description: 'Trung tâm điều hành toàn hệ thống với quyền kiểm soát chính sách và kỳ lương.', items: ['Toàn quyền nghiệp vụ', 'Chốt và mở lại kỳ lương', 'Cấu hình chính sách'] },
  { name: 'HR', code: 'PEOPLE OPERATIONS', color: '#7c3aed', icon: SafetyCertificateOutlined, description: 'Không gian quản trị vòng đời nhân viên từ tiếp nhận đến nghỉ việc.', items: ['Tiếp nhận nhân sự', 'Hợp đồng & tài khoản', 'Vận hành tiền lương'] },
  { name: 'Manager', code: 'TEAM LEADERSHIP', color: '#00a88f', icon: TeamOutlined, description: 'Theo dõi đội nhóm, duyệt yêu cầu và tổ chức công việc phòng ban.', items: ['Duyệt nghỉ & tăng ca', 'Cuộc họp phòng ban', 'Theo dõi công và lương'] },
  { name: 'Employee', code: 'SELF SERVICE', color: '#f97316', icon: UserOutlined, description: 'Trải nghiệm cá nhân sống động cho lịch làm, chấm công và tiền lương.', items: ['Chấm công Face ID', 'Đăng ký nghỉ & tăng ca', 'Xem phiếu lương cá nhân'] },
]
</script>
