# ShiftDrive — Custom Car Launcher Dashboard

เว็บแอปหน้าจอ **Car Launcher Dashboard** สำหรับจอรถยนต์แนวนอนสัดส่วน 16:9 / 10.1 นิ้ว (รองรับการนำไป Build เป็นไฟล์ `.apk` ผ่าน **Capacitor** เพื่อรันบนกล่อง **Android 13 AI Box / CarlinKit TBox Ambient**)

## ฟีเจอร์หลัก
- **UI/UX สำหรับคนขับรถ (High Contrast Dark Mode)** ปุ่มขนาดใหญ่ กดง่าย ลดสิ่งรบกวนสายตา
- **3 ฉาก (Theme) สลับได้ทันที** พร้อมกราฟิกพื้นหลัง `<canvas>` ตอบสนองตามความเร็วจริง:
  1. **Sky Blue (ฟ้า)** — คลื่นและเส้นเลนถนนวิ่งตามความเร็ว
  2. **City Red (แดง)** — เส้นขอบฟ้าเมืองยามค่ำคืนและเส้นไฟท้ายรถ
  3. **Mountain Mint (มิ้นต์)** — ทิวเขาและเส้นชั้นความสูงโปร่งสบายตา
- **สลับภาษา ไทย / อังกฤษ (TH / EN)** ได้ทันที
- **GPS Telemetry** แสดงเวลา วันที่ ความเร็ว (km/h) เข็มทิศหมุนจริง 360° ระยะทางและเวลาทริปปัจจุบัน
- **Weather & PM2.5** ดึงข้อมูลสดจาก **Open-Meteo API** ฟรี (Forecast + Air Quality) พร้อม Fallback อัตโนมัติเมื่อออฟไลน์
- **นัดหมายถัดไป (Mock Google Calendar)** พร้อมเวลานับถอยหลัง และปุ่มใหญ่ **นำทางไปเลย**
- **One-Tap Saved Places** (ออฟฟิศ, ไซต์งาน A, บ้าน) และปุ่มเปิด **YouTube / Google Maps / Spotify / แบ่ง 2 หน้าจอ (Split Screen)** ผ่านโครงสร้าง `src/services/capacitorBridge.ts`
- **Auto Mileage Log** บันทึกทริปอัตโนมัติลง `localStorage` พร้อม Modal สรุปผลและปุ่ม **Export CSV** (UTF-8 สำหรับ Excel)
- **Voice Note** ปุ่มบันทึกงานด่วนด้วยเสียง รองรับ Web Speech API พร้อมโหมดจำลองการอัดเสียงอัตโนมัติหากเบราว์เซอร์ไม่รองรับ
- **Break Mode (โหมดจอดรอ)** หน้าจอพักผ่อนปรับความสว่างได้ พร้อมนาฬิกาและนับถอยหลังถึงนัดหมายถัดไป
- **Interactive Web Simulator** แถบเครื่องมือพับเก็บได้ด้านขวา สำหรับปรับความเร็ว ทิศทางเข็มทิศ อากาศ จำลองจบ 1 ทริป และเปิดจำลองหน้าจอ Split Screen (Google Maps + YouTube)

## โครงสร้างโปรเจกต์
```
src/
  components/         # UI Components (Speedometer, Weather, Split Screen, Simulator, Modals)
  data/               # Mock appointments, saved places, weather presets, initial trips
  hooks/              # useClock, useTelemetry, useWeather, useMileageLog, useVoiceNotes, useToast
  i18n/               # Thai / English translations & helpers
  services/           # capacitorBridge.ts (Android Intent layer), weatherService.ts (Open-Meteo)
  types/              # TypeScript interfaces
capacitor.config.ts   # Ready-to-use Capacitor config for Android APK build
```

## การรันในโหมดพัฒนา (Web)
```bash
npm install
npm run dev
```

## การนำไป Build เป็นไฟล์ `.apk` ด้วย Capacitor
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/app-launcher
npm run build
npx cap add android
npx cap sync android
npx cap open android
```
> บน Android Studio ให้กำหนด `android:screenOrientation="sensorLandscape"` ใน `AndroidManifest.xml` และเพิ่ม Native Plugin `ShiftDriveLauncher` หากต้องการสั่งเปิด Multi-Window Split Screen ระดับระบบบน CarlinKit TBox Ambient
