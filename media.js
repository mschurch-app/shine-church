import { sundayState } from './sunday-clock.mjs';

const digits = document.getElementById('live-countdown');
const label = document.getElementById('live-state');
const date = document.getElementById('live-date');
const formatDate = new Intl.DateTimeFormat('zh-TW', { timeZone: 'Asia/Taipei', month: 'numeric', day: 'numeric', weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const pad = n => String(n).padStart(2, '0');
function renderClock() {
  if (!digits) return;
  const state = sundayState();
  label.textContent = state.inService ? '現在是主日聚會時段' : '距離下次主日聚會';
  date.textContent = formatDate.format(state.startMs) + ' · 台灣時間';
  if (state.inService) {
    digits.textContent = '一起敬拜';
    digits.setAttribute('aria-label', '主日聚會時段，請前往 YouTube 確認直播');
  } else {
    const seconds = state.remainingSeconds;
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor(seconds / 3600) % 24;
    const minutes = Math.floor(seconds / 60) % 60;
    const rest = seconds % 60;
    digits.textContent = `${days}天 ${pad(hours)}:${pad(minutes)}:${pad(rest)}`;
    digits.setAttribute('aria-label', `倒數${days}天${hours}小時${minutes}分${rest}秒`);
  }
}
renderClock();
setInterval(() => { if (!document.hidden) renderClock(); }, 1000);
document.addEventListener('visibilitychange', renderClock);
