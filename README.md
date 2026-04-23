# دَرْب AI — Road Intelligence Platform

## 🚀 رفع على Netlify

### الطريقة الأولى — رفع مباشر (أسرع):
1. افتح [netlify.com](https://netlify.com) وسجل دخول
2. اسحب مجلد `build/` مباشرةً إلى صفحة Netlify
3. انتهى ✅ — الموقع يشتغل فوراً

### الطريقة الثانية — ربط Git:
```bash
npm install
npm run build
```
ثم رفع المشروع على GitHub وربطه بـ Netlify.

## 🛠 تشغيل محلياً
```bash
npm install
npm start
```

## 📁 هيكل المشروع
```
src/
├── App.jsx                          # المكوّن الرئيسي
├── hooks/useAppState.js             # إدارة الحالة
├── data/mockData.js                 # البيانات والخوارزميات
├── components/
│   ├── landing/Landing.jsx          # صفحة الترحيب
│   ├── layout/Navbar.jsx            # شريط التنقل
│   ├── map/MapCanvas.jsx            # الخريطة التفاعلية
│   ├── sidebar/LeftSidebar.jsx      # الشريط الجانبي الأيمن
│   ├── sidebar/RightSidebar.jsx     # الشريط الجانبي الأيسر
│   ├── modals/Modals.jsx            # النوافذ المنبثقة
│   ├── fleet/FleetPanel.jsx         # إدارة الأسطول
│   ├── parking/ParkingPanel.jsx     # المواقف الذكية
│   ├── gamification/               # نظام المكافآت
│   ├── voice/VoiceAssistant.jsx     # المساعد الصوتي
│   ├── decision/DecisionEngine.jsx  # محرك القرار
│   └── signals/SignalOverlay.jsx    # الإشارات الذكية
```

## 🔌 ربط API (مستقبلاً)
جميع البيانات موجودة في `src/data/mockData.js` — استبدل الدوال بـ API calls حقيقية.
