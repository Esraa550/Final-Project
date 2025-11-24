# دليل قاعدة البيانات - مشروع صيانة السيارات

## نظرة عامة
يوضح هذا الدليل هيكل قاعدة البيانات المستخدمة في مشروع صيانة السيارات مع تفاصيل كل مجموعة (Collection) والعلاقات بينها.

## 📋 جدول المحتويات
- [المجموعات الرئيسية](#collections)
- [نموذج المستخدم](#user-model)
- [نموذج الحجز](#booking-model)
- [نموذج السيارة](#car-model)
- [نموذج المنتج](#product-model)
- [الفهرسة والأداء](#indexing)
- [العلاقات بين النماذج](#relationships)
- [أمثلة على البيانات](#sample-data)

---

## 📊 المجموعات الرئيسية <a name="collections"></a>

### قاعدة البيانات: `car_maintenance_db`

| المجموعة | الوصف | عدد الوثائق التقريبي |
|---------|--------|---------------------|
| `users` | بيانات جميع المستخدمين | 10,000+ |
| `bookings` | طلبات الحجز والخدمات | 50,000+ |
| `cars` | بيانات السيارات | 15,000+ |
| `products` | المنتجات والقطع | 5,000+ |

---

## 👤 نموذج المستخدم (User Model) <a name="user-model"></a>

### المجموعة: `users`

```javascript
{
  _id: ObjectId("..."),
  role: {
    type: String,
    enum: ["client", "mechanic", "workshop", "admin"],
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  phone: {
    type: String,
    match: /^\+20[0-9]{10}$/
  },
  location: {
    type: String,
    required: true
  },

  // حقول العميل
  carBrand: String,      // ماركة السيارة
  carModel: String,      // نوع السيارة
  carYear: String,       // سنة الصنع
  plateNumber: String,   // رقم اللوحة
  lastMaintenance: Date, // تاريخ آخر صيانة
  dealership: String,    // الوكالة المعتمدة

  // حقول الميكانيكي
  skills: [String],           // المهارات
  experienceYears: Number,    // سنوات الخبرة
  rating: {                   // متوسط التقييم
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  specialty: String,          // التخصص
  availabilityStatus: {       // حالة التوفر
    type: String,
    enum: ["available", "unavailable"],
    default: "available"
  },
  totalBookings: {            // إجمالي الحجوزات
    type: Number,
    default: 0
  },
  completedBookings: {        // الحجوزات المكتملة
    type: Number,
    default: 0
  },
  totalEarnings: {            // إجمالي الأرباح
    type: Number,
    default: 0
  },
  responseTime: {             // وقت الاستجابة بالدقائق
    type: Number,
    default: 0
  },
  acceptanceRate: {           // معدل القبول
    type: Number,
    default: 100,
    min: 0,
    max: 100
  },

  // حقول الورشة
  workshopName: String,
  workshopAddress: String,
  isVerified: {
    type: Boolean,
    default: false
  },

  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}
```

### الفهرسة للمستخدمين:
```javascript
// فهرس مركب للبحث السريع
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ role: 1, location: 1 });
db.users.createIndex({ "skills": 1 });
db.users.createIndex({ rating: -1 });
db.users.createIndex({ availabilityStatus: 1 });
```

### أمثلة على بيانات المستخدمين:

#### عميل:
```json
{
  "_id": "64f1a2b3c4d5e6f7g8h9i0j1",
  "role": "client",
  "name": "أحمد محمد علي",
  "email": "ahmed.mohamed@example.com",
  "phone": "+201234567890",
  "location": "القاهرة",
  "carBrand": "تويوتا",
  "carModel": "كامري",
  "carYear": "2020",
  "plateNumber": "أ ب ج 1234",
  "dealership": "تويوتا مصر الرسمية",
  "createdAt": "2024-01-15T10:30:00.000Z"
}
```

#### ميكانيكي:
```json
{
  "_id": "64f1a2b3c4d5e6f7g8h9i0j2",
  "role": "mechanic",
  "name": "محمد أحمد حسن",
  "email": "mechanic@example.com",
  "phone": "+201234567891",
  "location": "الجيزة",
  "skills": ["صيانة المحركات", "كهرباء السيارات", "نظام التعليق"],
  "experienceYears": 8,
  "rating": 4.7,
  "specialty": "ميكانيكي عام",
  "availabilityStatus": "available",
  "totalBookings": 45,
  "completedBookings": 42,
  "totalEarnings": 15750,
  "responseTime": 15,
  "acceptanceRate": 93,
  "createdAt": "2023-06-20T14:20:00.000Z"
}
```

---

## 📅 نموذج الحجز (Booking Model) <a name="booking-model"></a>

### المجموعة: `bookings`

```javascript
{
  _id: ObjectId("..."),
  customerId: {
    type: ObjectId,
    ref: "User",
    required: true
  },
  mechanicId: {
    type: ObjectId,
    ref: "User",
    required: true
  },
  serviceType: {
    type: String,
    required: true,
    description: "نوع الخدمة (يمكن أن يحتوي على خدمات متعددة مفصولة بفاصلة)"
  },
  description: {
    type: String,
    required: true
  },
  appointmentDate: {
    type: Date,
    required: true
  },
  appointmentTime: {
    type: String,
    required: true
  },
  carInfo: {
    type: String,
    required: true
  },
  licensePlate: {
    type: String,
    required: true
  },
  location: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ["pending", "accepted", "rejected", "in_progress", "completed", "cancelled"],
    default: "pending"
  },
  estimatedCost: Number,
  actualCost: Number,
  paymentStatus: {
    type: String,
    enum: ["pending", "paid", "refunded"],
    default: "pending"
  },

  // نظام التقييمات
  reviews: [{
    clientId: {
      type: ObjectId,
      ref: "User",
      required: true
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    comment: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],

  // سجلات الخدمة
  serviceRecords: [{
    mechanicId: {
      type: ObjectId,
      ref: "User",
      required: true
    },
    workDescription: {
      type: String,
      required: true
    },
    cost: {
      type: Number,
      required: true
    },
    parts: [{
      name: String,
      cost: Number
    }],
    laborCost: {
      type: Number,
      required: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],

  // نظام الفواتير
  invoice: {
    serviceRecordId: {
      type: ObjectId,
      ref: "ServiceRecord"
    },
    totalAmount: Number,
    platformFee: Number,     // 20% من الإجمالي
    mechanicAmount: Number,  // 80% من الإجمالي
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending"
    },
    paymentMethod: {
      type: String,
      enum: ["visa", "vodafone_cash", "fawry"]
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  },

  // حقول إضافية
  mechanicNotes: String,
  customerRating: Number,
  customerFeedback: String,
  completedAt: Date,
  serviceStartedAt: Date,
  serviceDuration: Number, // بالدقائق
  images: [String], // مسارات الصور

  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}
```

### الفهرسة للحجوزات:
```javascript
// فهارس الأداء
db.bookings.createIndex({ customerId: 1, status: 1 });
db.bookings.createIndex({ mechanicId: 1, status: 1 });
db.bookings.createIndex({ appointmentDate: 1 });
db.bookings.createIndex({ status: 1, createdAt: -1 });
db.bookings.createIndex({ "reviews.rating": 1 });
```

### مثال على بيانات الحجز:
```json
{
  "_id": "64f1a2b3c4d5e6f7g8h9i0j3",
  "customerId": "64f1a2b3c4d5e6f7g8h9i0j1",
  "mechanicId": "64f1a2b3c4d5e6f7g8h9i0j2",
  "serviceType": "صيانة دورية، إصلاح المحرك، تغيير الزيوت",
  "description": "تغيير زيت المحرك وفحص الفرامل",
  "appointmentDate": "2024-01-20T10:00:00.000Z",
  "appointmentTime": "10:00",
  "carInfo": "تويوتا كامري 2020",
  "licensePlate": "أ ب ج 1234",
  "location": "القاهرة",
  "status": "completed",
  "estimatedCost": 300,
  "actualCost": 350,
  "paymentStatus": "paid",

  "serviceRecords": [{
    "mechanicId": "64f1a2b3c4d5e6f7g8h9i0j2",
    "workDescription": "تم تغيير زيت المحرك وفلتر الزيت، فحص الفرامل وتعديل ضغط الفرامل الأمامية",
    "cost": 350,
    "parts": [
      {"name": "زيت محرك", "cost": 120},
      {"name": "فلتر زيت", "cost": 30}
    ],
    "laborCost": 200,
    "createdAt": "2024-01-20T12:30:00.000Z"
  }],

  "invoice": {
    "totalAmount": 350,
    "platformFee": 70,      // 20%
    "mechanicAmount": 280,  // 80%
    "paymentStatus": "paid",
    "paymentMethod": "visa",
    "createdAt": "2024-01-20T12:30:00.000Z"
  },

  "reviews": [{
    "clientId": "64f1a2b3c4d5e6f7g8h9i0j1",
    "rating": 5,
    "comment": "خدمة ممتازة وسرعة في التنفيذ",
    "createdAt": "2024-01-20T13:00:00.000Z"
  }],

  "completedAt": "2024-01-20T12:30:00.000Z",
  "serviceStartedAt": "2024-01-20T10:00:00.000Z",
  "serviceDuration": 150,
  "createdAt": "2024-01-18T15:30:00.000Z"
}
```

---

## 🚗 نموذج السيارة (Car Model) <a name="car-model"></a>

### المجموعة: `cars`

```javascript
{
  _id: ObjectId("..."),
  userId: {
    type: ObjectId,
    ref: "User",
    required: true
  },
  make: {
    type: String,
    required: true
  },
  model: {
    type: String,
    required: true
  },
  year: {
    type: Number,
    required: true,
    min: 1900,
    max: new Date().getFullYear() + 1
  },
  vin: {
    type: String,
    required: true,
    unique: true,
    uppercase: true
  },
  licensePlate: {
    type: String,
    required: true,
    unique: true,
    uppercase: true
  },
  color: String,
  mileage: {
    type: Number,
    min: 0
  },
  fuelType: {
    type: String,
    enum: ["petrol", "diesel", "electric", "hybrid"]
  },
  transmission: {
    type: String,
    enum: ["manual", "automatic", "cvt"]
  },
  engineCapacity: String,
  ownershipStatus: {
    type: String,
    enum: ["owned", "leased", "financed"]
  },
  images: [String], // مسارات الصور

  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}
```

### الفهرسة للسيارات:
```javascript
db.cars.createIndex({ userId: 1 });
db.cars.createIndex({ vin: 1 }, { unique: true });
db.cars.createIndex({ licensePlate: 1 }, { unique: true });
db.cars.createIndex({ make: 1, model: 1 });
```

---

## 🛒 نموذج المنتج (Product Model) <a name="product-model"></a>

### المجموعة: `products`

```javascript
{
  _id: ObjectId("..."),
  userId: {
    type: ObjectId,
    ref: "User",
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  brand: String,
  price: {
    type: Number,
    required: true,
    min: 0
  },
  stock: {
    type: Number,
    required: true,
    min: 0
  },
  inStock: {
    type: Boolean,
    default: true
  },
  category: String,
  description: String,
  specifications: Object, // مواصفات إضافية
  images: [String], // مسارات الصور

  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}
```

### الفهرسة للمنتجات:
```javascript
db.products.createIndex({ userId: 1 });
db.products.createIndex({ name: 1 });
db.products.createIndex({ brand: 1 });
db.products.createIndex({ category: 1 });
db.products.createIndex({ price: 1 });
db.products.createIndex({ inStock: 1 });
```

---

## 🔍 الفهرسة والأداء <a name="indexing"></a>

### الفهارس المركبة المهمة:

```javascript
// للبحث السريع في المستخدمين
db.users.createIndex({
  role: 1,
  location: 1,
  rating: -1,
  availabilityStatus: 1
});

// للبحث في الحجوزات
db.bookings.createIndex({
  status: 1,
  appointmentDate: 1,
  createdAt: -1
});

// لإحصائيات الميكانيكيين
db.bookings.createIndex({
  mechanicId: 1,
  status: 1,
  "reviews.rating": 1
});
```

### مراقبة الأداء:
```javascript
// عرض خطة الاستعلام
db.users.find({ role: "mechanic", location: "القاهرة" }).explain("executionStats");

// عرض الفهارس المستخدمة
db.users.getIndexes();
```

---

## 🔗 العلاقات بين النماذج <a name="relationships"></a>

### مخطط العلاقات:

```
User (Client)
├── 1:N ── Car
├── 1:N ── Booking (as customer)
└── 1:N ── Review (in bookings)

User (Mechanic)
├── 1:N ── Booking (as mechanic)
├── 1:N ── ServiceRecord (in bookings)
└── 1:1 ── Rating (calculated from reviews)

User (Workshop)
├── 1:N ── Product
└── 1:N ── User (employees - future feature)

Booking
├── N:1 ── User (customer)
├── N:1 ── User (mechanic)
├── 1:N ── Review
├── 1:N ── ServiceRecord
└── 1:1 ── Invoice

Car
└── N:1 ── User (owner)

Product
└── N:1 ── User (workshop owner)
```

### أمثلة على الاستعلامات المرتبطة:

#### الحصول على حجوزات العميل مع بيانات الميكانيكي:
```javascript
db.bookings.aggregate([
  { $match: { customerId: ObjectId("...") } },
  {
    $lookup: {
      from: "users",
      localField: "mechanicId",
      foreignField: "_id",
      as: "mechanic"
    }
  },
  { $unwind: "$mechanic" },
  {
    $project: {
      serviceType: 1,
      status: 1,
      appointmentDate: 1,
      "mechanic.name": 1,
      "mechanic.rating": 1
    }
  }
]);
```

#### حساب متوسط تقييم الميكانيكي:
```javascript
db.bookings.aggregate([
  { $match: { mechanicId: ObjectId("..."), status: "completed" } },
  { $unwind: "$reviews" },
  {
    $group: {
      _id: "$mechanicId",
      averageRating: { $avg: "$reviews.rating" },
      totalReviews: { $sum: 1 }
    }
  }
]);
```

---

## 📊 أمثلة على البيانات <a name="sample-data"></a>

### إدراج بيانات تجريبية:

```javascript
// إدراج مستخدم تجريبي
db.users.insertOne({
  role: "mechanic",
  name: "أحمد الميكانيكي",
  email: "ahmed.mechanic@example.com",
  password: "$2a$10$encryptedpassword",
  phone: "+201234567890",
  location: "القاهرة",
  skills: ["صيانة المحركات", "إصلاح الفرامل"],
  experienceYears: 5,
  rating: 4.5,
  specialty: "ميكانيكي عام",
  availabilityStatus: "available"
});

// إدراج حجز تجريبي
db.bookings.insertOne({
  customerId: ObjectId("..."),
  mechanicId: ObjectId("..."),
  serviceType: "صيانة دورية",
  description: "تغيير زيت وفلاتر",
  appointmentDate: new Date("2024-01-25"),
  appointmentTime: "10:00",
  carInfo: "تويوتا كامري",
  licensePlate: "ABC123",
  location: "القاهرة",
  status: "pending",
  estimatedCost: 300
});
```

### نسخ احتياطي واستعادة:

```bash
# نسخ احتياطي
mongodump --db car_maintenance_db --out /backup/location

# استعادة
mongorestore --db car_maintenance_db /backup/location/car_maintenance_db
```

---

## 🔒 الأمان والخصوصية

### تشفير البيانات الحساسة:
- كلمات المرور: تشفير باستخدام bcrypt
- بيانات البطاقات الائتمانية: غير محفوظة محلياً
- البيانات الشخصية: مشفرة في قاعدة البيانات

### النسخ الاحتياطي:
- نسخ احتياطي يومي تلقائي
- حفظ النسخ في مواقع متعددة
- اختبار استعادة البيانات بانتظام

### مراقبة الأداء:
```javascript
// مراقبة استهلاك المساحة
db.stats();

// مراقبة الاستعلامات البطيئة
db.setProfilingLevel(2);
db.system.profile.find().sort({ ts: -1 }).limit(5);
```

---

## 🔧 الصيانة والتحسين

### تنظيف البيانات القديمة:
```javascript
// حذف الحجوزات الملغية القديمة (أكثر من 6 أشهر)
db.bookings.deleteMany({
  status: "cancelled",
  createdAt: { $lt: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000) }
});
```

### إعادة بناء الفهارس:
```javascript
// إعادة بناء فهرس معين
db.users.reIndex();

// إعادة بناء جميع الفهارس
db.adminCommand({ reIndex: "car_maintenance_db.users" });
```

---

## 📈 مراقبة وتحليل الأداء

### مؤشرات الأداء الرئيسية:

#### 1. أداء قاعدة البيانات:
- متوسط وقت الاستجابة للاستعلامات
- معدل الاستعلامات البطيئة
- استخدام الذاكرة والمساحة

#### 2. إحصائيات التطبيق:
- عدد المستخدمين النشطين
- معدل تحويل الحجوزات
- متوسط وقت إكمال الخدمات

#### 3. مؤشرات الجودة:
- متوسط تقييم الميكانيكيين
- معدل رضا العملاء
- عدد الشكاوى والمشاكل

---

## 🔗 المراجع

- [دليل API Endpoints](./API_ENDPOINTS.md)
- [دليل ربط الفرونت والباك](./FRONTEND_BACKEND_INTEGRATION.md)
- [دليل سيناريو المشروع](./PROJECT_WORKFLOW.md)

للمزيد من التفاصيل، راجع ملفات الكود المصدري في مجلد `back-end/models/`.