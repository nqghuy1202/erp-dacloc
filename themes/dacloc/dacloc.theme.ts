// The dacloc theme. `astryx experimental theme editor` wrote this file once and never changes it again.
// The checked settings live in dacloc.settings.json and the generated dacloc.settings.ts;
// change them with `astryx experimental theme editor set dacloc ...`. Add your own changes below: they win over the settings.
import {defineTheme} from '@astryxdesign/core/theme';
import {daclocSettings} from './dacloc.settings';

// Nhãn trạng thái dạng viên (cùng kiểu sdvico-platform, ADR 0007): nền rất nhạt, viền mảnh cùng sắc, chữ đậm vừa;
// `--nhan-cham` là màu chấm tròn đứng trước chữ (globals.css). Giá trị light-dark(sáng, tối).
const pill = (background: string, text: string, dot: string) => ({
  backgroundColor: background,
  color: text,
  border: `1px solid color-mix(in srgb, ${dot} 30%, transparent)`,
  borderRadius: '9999px',
  fontWeight: '600',
  '--nhan-cham': dot,
});

export const daclocTheme = defineTheme({
  extends: daclocSettings,
  name: 'dacloc',
  components: {
    badge: {
      'variant:neutral': pill('light-dark(#F1F3F5, #22272E)', 'light-dark(#4A5260, #C2C9D3)', '#8A93A0'),
      'variant:yellow': pill('light-dark(#FFF5DC, #33280C)', 'light-dark(#8A5300, #F5C866)', 'light-dark(#D99A06, #E0A81E)'),
      'variant:green': pill('light-dark(#E9F7EF, #16301F)', 'light-dark(#157240, #7FDCA4)', 'light-dark(#1F9D55, #3FBF73)'),
      'variant:red': pill('light-dark(#FDEDED, #3A1A1C)', 'light-dark(#A8222A, #FF9C9C)', 'light-dark(#DC3B3B, #F06060)'),
      'variant:blue': pill('light-dark(#EAF2FD, #16263D)', 'light-dark(#1A55A6, #9CC3FA)', 'light-dark(#2F7BE0, #5B9DF5)'),
      'variant:purple': pill('light-dark(#DCDFE4, #31373F)', 'light-dark(#2B313B, #E6EAEF)', 'light-dark(#5B6472, #9AA3B0)'),
    },
    // Trình soạn chép màu chữ thường đè lên màu mục đang chọn; đặt lại cho đúng.
    'side-nav-item': {'selected:selected': {color: 'light-dark(#0C6C35, #8FE0B0)'}},
  },
});
