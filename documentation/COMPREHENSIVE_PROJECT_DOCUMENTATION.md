# 📋 **توثيق شامل لمشروع نظام الميكانيكيين**

## 🎯 **نظرة عامة على المشروع**

نظام شامل لإدارة خدمات الميكانيكيين والعملاء، يتيح للعملاء البحث عن ميكانيكيين، حجز مواعيد، شراء قطع غيار، وإدارة الخدمات. النظام يدعم ثلاثة أنواع من المستخدمين: العملاء، الميكانيكيين، ومراكز الصيانة.

## 🏗️ **البنية التقنية**

### **الباك إند (Backend)**
- **الإطار التقني**: Node.js + Express.js
- **قاعدة البيانات**: MongoDB مع Mongoose ODM
- **النمط المعماري**: MVC (Model-View-Controller)
- **المصادقة**: JWT (JSON Web Tokens)
- **التشفير**: bcrypt لكلمات المرور

### **الفرونت إند (Frontend)**
- **الإطار التقني**: React 18 مع TypeScript
- **أداة البناء**: Vite
- **إدارة الحالة**: React Context + Redux Toolkit
- **التصميم**: Tailwind CSS + Shadcn/ui
- **التوجيه**: React Router DOM

## 📦 **المكتبات والحزم المستخدمة**

### **باك إند (Backend Dependencies)**

#### **النواة الأساسية:**
- `express`: إطار عمل Node.js لإنشاء APIs
- `mongoose`: ODM للتفاعل مع MongoDB
- `cors`: التعامل مع طلبات الـ Cross-Origin
- `dotenv`: إدارة متغيرات البيئة

#### **المصادقة والأمان:**
- `jsonwebtoken`: إنشاء وتحقق من JWT tokens
- `bcrypt`: تشفير كلمات المرور
- `express-validator`: التحقق من صحة البيانات المدخلة

#### **الملفات والرفع:**
- `multer`: رفع الملفات (صور المستخدمين والمنتجات)

#### **إنشاء المستندات:**
- `pdfkit`: إنشاء ملفات PDF (الفواتير)

#### **التطوير:**
- `morgan`: تسجيل طلبات HTTP
- `nodemon`: إعادة تشغيل السيرفر تلقائياً أثناء التطوير

### **فرونت إند (Frontend Dependencies)**

#### **React وإدارة الحالة:**
- `react`: المكتبة الأساسية
- `react-dom`: DOM manipulation
- `@reduxjs/toolkit`: إدارة الحالة المعقدة
- `react-redux`: ربط Redux مع React

#### **التوجيه والملاحة:**
- `react-router-dom`: إدارة التوجيه في التطبيق

#### **إدارة النماذج:**
- `react-hook-form`: إدارة نماذج React
- `@hookform/resolvers`: دمج مع Zod للتحقق
- `zod`: التحقق من صحة البيانات

#### **واجهة المستخدم (UI Components):**
- `@radix-ui/*`: مكونات UI أساسية (Dialog, Select, Toast, etc.)
- `lucide-react`: أيقونات SVG
- `class-variance-authority`: إدارة variants للمكونات
- `clsx`: دمج classes CSS
- `tailwind-merge`: دمج Tailwind classes

#### **الطلبات والـ API:**
- `axios`: إرسال طلبات HTTP
- `@tanstack/react-query`: إدارة البيانات من API

#### **الخرائط والموقع:**
- `leaflet`: مكتبة الخرائط
- `react-leaflet`: تكامل Leaflet مع React

#### **التنسيق والتاريخ:**
- `date-fns`: معالجة التواريخ
- `react-day-picker`: اختيار التواريخ

#### **الإشعارات:**
- `sonner`: نظام الإشعارات (Toast notifications)

#### **السمات والتفاعل:**
- `next-themes`: إدارة السمات (فاتح/داكن)
- `embla-carousel-react`: مكونات Carousel
- `input-otp`: حقول OTP
- `react-resizable-panels`: لوحات قابلة للتصغير

#### **أدوات التطوير:**
- `@vitejs/plugin-react-swc`: إضافة React لـ Vite
- `typescript`: دعم TypeScript
- `eslint`: فحص الكود
- `autoprefixer`: إضافات CSS تلقائية
- `tailwindcss`: إطار عمل CSS

## 🗂️ **هيكل المشروع**

```
project-root/
├── back-end/
│   ├── controllers/          # منطق الأعمال
│   │   ├── userController.js
│   │   ├── productController.js
│   │   ├── bookingController.js
│   │   ├── adminController.js
│   │   └── carController.js
│   ├── models/              # نماذج قاعدة البيانات
│   │   ├── User.js
│   │   ├── Product.js
│   │   ├── Booking.js
│   │   └── Car.js
│   ├── routes/              # تعريف المسارات
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── productRoutes.js
│   │   ├── bookingRoutes.js
│   │   └── carRoutes.js
│   ├── middlewares/         # الوسائط المتوسطة
│   │   ├── auth.js
│   │   ├── errorHandler.js
│   │   └── upload.js
│   ├── uploads/             # الملفات المرفوعة
│   ├── server.js            # نقطة دخول السيرفر
│   └── package.json
├── front-end/
│   ├── src/
│   │   ├── components/      # المكونات المشتركة
│   │   │   ├── ui/         # مكونات UI الأساسية
│   │   │   └── Navigation.tsx
│   │   ├── contexts/       # سياقات React
│   │   │   ├── AuthContext.tsx
│   │   │   └── SocketContext.tsx
│   │   ├── pages/          # صفحات التطبيق
│   │   │   ├── Auth.tsx
│   │   │   ├── Cart.tsx
│   │   │   ├── Store.tsx
│   │   │   └── ...
│   │   ├── hooks/          # React Hooks مخصصة
│   │   │   └── useAuth.ts
│   │   ├── lib/            # المكتبات المساعدة
│   │   │   ├── api.ts
│   │   │   └── utils.ts
│   │   ├── types/          # تعريفات TypeScript
│   │   │   ├── auth.ts
│   │   │   └── api.ts
│   │   └── App.tsx         # المكون الرئيسي
│   ├── public/             # الملفات الثابتة
│   └── package.json
└── documentation/          # التوثيق
```

## 🔐 **نظام المصادقة والأمان**

### **JWT Authentication:**
- **تسجيل الدخول**: إنشاء token صالح لمدة 24 ساعة
- **التحقق من الهوية**: middleware للتحقق من صحة الـ token
- **تجديد الجلسة**: GET `/auth/me` للحصول على بيانات المستخدم الحالي
- **انتهاء الصلاحية**: مسح الـ token من localStorage تلقائياً

### **أنواع المستخدمين:**
1. **Client (عميل)**: يمكنه البحث عن ميكانيكيين، حجز مواعيد، شراء منتجات
2. **Mechanic (ميكانيكي)**: يمكنه إدارة مواعيده، تحديث ملفه الشخصي، قبول/رفض الحجوزات
3. **Workshop (مركز صيانة)**: إدارة المنتجات، المخزون، والطلبات
4. **Admin (مدير)**: إدارة شاملة للنظام

## 🎨 **واجهة المستخدم**

### **التصميم:**
- **الإطار**: Tailwind CSS للتصميم المتجاوب
- **المكونات**: Shadcn/ui للمكونات الجاهزة
- **الألوان**: نظام ألوان متدرج مع دعم الوضع المظلم
- **الخطوط**: خطوط عربية واضحة للنصوص

### **المكونات الرئيسية:**
- **Navigation**: شريط التنقل مع سلة التسوق
- **Forms**: نماذج تفاعلية مع التحقق من الصحة
- **Cards**: عرض المعلومات بتنسيق منظم
- **Modals**: نوافذ منبثقة للتأكيد والتفاصيل
- **Toast Notifications**: إشعارات فورية للنجاح/الفشل

## 📊 **قاعدة البيانات**

### **المجموعات الرئيسية:**

#### **Users Collection:**
```javascript
{
  _id: ObjectId,
  name: String,
  email: String,
  password: String (hashed),
  role: String (client/mechanic/workshop/admin),
  phone: String,
  location: String,
  // Client fields
  carBrand: String,
  carModel: String,
  carYear: String,
  plateNumber: String,
  // Mechanic fields
  skills: [String],
  experienceYears: Number,
  rating: Number,
  availabilityStatus: String,
  // Workshop fields
  workshopName: String,
  workshopAddress: String,
  createdAt: Date,
  updatedAt: Date
}
```

#### **Bookings Collection:**
```javascript
{
  _id: ObjectId,
  clientId: ObjectId,
  mechanicId: ObjectId,
  serviceType: String,
  description: String,
  appointmentDate: Date,
  appointmentTime: String,
  location: String,
  status: String (pending/accepted/completed/cancelled),
  carInfo: String,
  licensePlate: String,
  totalCost: Number,
  createdAt: Date,
  updatedAt: Date
}
```

#### **Products Collection:**
```javascript
{
  _id: ObjectId,
  name: String,
  description: String,
  price: Number,
  category: String,
  carType: String,
  stock: Number,
  image: String,
  workshopId: ObjectId,
  createdAt: Date,
  updatedAt: Date
}
```

#### **Orders Collection:**
```javascript
{
  _id: ObjectId,
  workshopId: ObjectId,
  clientId: ObjectId,
  products: [{
    productId: ObjectId,
    quantity: Number,
    price: Number
  }],
  customerInfo: {
    name: String,
    phone: String,
    email: String,
    address: String
  },
  paymentMethod: String,
  totalAmount: Number,
  status: String,
  createdAt: Date,
  updatedAt: Date
}
```

## 🚀 **الميزات الرئيسية**

### **للعملاء:**
- ✅ البحث عن ميكانيكيين قريبين
- ✅ حجز مواعيد مع إمكانية اختيار خدمات متعددة
- ✅ تصفح وشراء قطع غيار
- ✅ تتبع موقع الميكانيكي
- ✅ إدارة ملف شخصي وتاريخ الحجوزات
- ✅ تلقي إشعارات حول حالة الطلبات

### **للميكانيكيين:**
- ✅ إدارة الملف الشخصي والمهارات
- ✅ قبول/رفض طلبات الحجز
- ✅ تحديث حالة التوفر
- ✅ إدارة المواعيد والخدمات
- ✅ إنشاء فواتير للخدمات المكتملة

### **لمراكز الصيانة:**
- ✅ إدارة المخزون والمنتجات
- ✅ معالجة طلبات الشراء
- ✅ إدارة الطلبات والفواتير
- ✅ تحليلات المبيعات

### **للمدراء:**
- ✅ إدارة شاملة للمستخدمين
- ✅ مراجعة واعتماد تحديثات الميكانيكيين
- ✅ مراقبة النظام والإحصائيات

## 🔄 **تدفق العمل الرئيسي**

### **تدفق تسجيل الدخول:**
1. المستخدم يدخل بيانات الدخول
2. السيرفر يتحقق من صحة البيانات
3. إنشاء JWT token وإرساله للعميل
4. تخزين الـ token في localStorage
5. إعادة توجيه للصفحة الرئيسية

### **تدفق الحجز:**
1. العميل يختار ميكانيكي
2. يحدد الخدمات المطلوبة (متعددة)
3. يختار التاريخ والوقت
4. يدخل بيانات السيارة
5. إرسال طلب الحجز
6. الميكانيكي يتلقى إشعار
7. الميكانيكي يقبل/يرفض الطلب

### **تدفق الشراء:**
1. العميل يتصفح المنتجات
2. إضافة المنتجات للسلة
3. مراجعة الطلب وإدخال البيانات
4. اختيار طريقة الدفع
5. تأكيد الطلب
6. تلقي إشعار بالنجاح
7. تحميل الفاتورة تلقائياً

## 🛠️ **التشغيل والتطوير**

### **متطلبات النظام:**
- Node.js v16+
- MongoDB v4.4+
- npm أو yarn

### **تشغيل الباك إند:**
```bash
cd back-end
npm install
npm run dev
```

### **تشغيل الفرونت إند:**
```bash
cd front-end
npm install
npm run dev
```

### **متغيرات البيئة:**
```env
# Backend
PORT=5000
MONGO_URI=mongodb://localhost:27017/mechanic-system
JWT_SECRET=your-secret-key

# Frontend
VITE_API_URL=http://localhost:5000
```

## 📈 **الأداء والأمان**

### **تحسينات الأداء:**
- **React Query**: للتخزين المؤقت للبيانات
- **Lazy Loading**: تحميل المكونات عند الحاجة
- **Code Splitting**: تقسيم الكود لتحسين التحميل

### **الأمان:**
- **JWT Tokens**: للمصادقة الآمنة
- **Password Hashing**: تشفير كلمات المرور
- **Input Validation**: التحقق من صحة البيانات
- **CORS**: حماية من الطلبات الخارجية
- **Rate Limiting**: منع الإفراط في الطلبات

### **إمكانية التوسع:**
- **Microservices Ready**: بنية قابلة للتوسع
- **Database Indexing**: فهارس محسنة للأداء
- **Caching**: نظام تخزين مؤقت للبيانات

## 🎯 **الخلاصة**

هذا النظام يوفر حلول شاملة لإدارة خدمات الميكانيكيين مع تجربة مستخدم ممتازة. البنية التقنية الحديثة والمكتبات المختارة تضمن الأداء العالي والأمان والقابلية للتوسع. الكود منظم ومُعَلَّق بشكل جيد، مما يسهل الصيانة والتطوير المستقبلي.

---

