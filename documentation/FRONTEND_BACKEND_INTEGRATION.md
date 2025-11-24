# دليل ربط الفرونت اند بالباك اند - مشروع صيانة السيارات

## نظرة عامة
يوضح هذا الدليل كيفية ربط واجهة المستخدم (Frontend) بخادم قاعدة البيانات (Backend) في مشروع صيانة السيارات.

## 📋 جدول المحتويات
- [هيكل المشروع](#project-structure)
- [إعداد الاتصال](#connection-setup)
- [إدارة المصادقة](#authentication-management)
- [إدارة الحالة (State Management)](#state-management)
- [ربط الواجهات بالباك اند](#frontend-backend-binding)
- [معالجة الأخطاء](#error-handling)
- [تحسين الأداء](#performance-optimization)

---

## 🏗️ هيكل المشروع <a name="project-structure"></a>

```
project/
├── front-end/                 # واجهة المستخدم (React + TypeScript)
│   ├── src/
│   │   ├── components/        # المكونات المشتركة
│   │   ├── pages/            # صفحات التطبيق
│   │   ├── contexts/         # إدارة الحالة العامة
│   │   ├── hooks/            # الخطافات المخصصة
│   │   ├── lib/              # المكتبات والمساعدات
│   │   └── types/            # تعريفات الأنواع
│   └── public/               # الملفات الثابتة
│
├── back-end/                  # خادم قاعدة البيانات (Node.js + Express)
│   ├── controllers/          # متحكمات العمليات
│   ├── models/               # نماذج قاعدة البيانات
│   ├── routes/               # مسارات API
│   ├── middlewares/          # الوسائط المتوسطة
│   └── services/             # خدمات إضافية
│
└── documentation/            # التوثيق
```

---

## 🔗 إعداد الاتصال <a name="connection-setup"></a>

### 1. إعداد Axios في الفرونت اند

**ملف: `front-end/src/lib/api.ts`**

```typescript
import axios from 'axios';

// إنشاء مثيل Axios مع الإعدادات الأساسية
export const api = axios.create({
  baseURL: 'http://localhost:5000', // عنوان الباك اند
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // إرسال ملفات تعريف الارتباط
  timeout: 10000, // مهلة الانتظار 10 ثوانٍ
});

// إضافة اعتراض للطلبات لإضافة رمز المصادقة
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// إضافة اعتراض للاستجابات لمعالجة الأخطاء
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // إعادة توجيه لصفحة تسجيل الدخول عند انتهاء الجلسة
      localStorage.removeItem('token');
      window.location.href = '/auth';
    }
    return Promise.reject(error);
  }
);
```

### 2. إعداد CORS في الباك اند

**ملف: `back-end/server.js`**

```javascript
const cors = require('cors');

// إعداد CORS للسماح بالاتصال من الفرونت اند
app.use(cors({
  origin: ['http://localhost:8080', 'http://localhost:8081'], // عناوين الفرونت اند
  credentials: true, // السماح بإرسال ملفات تعريف الارتباط
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
}));
```

---

## 🔐 إدارة المصادقة <a name="authentication-management"></a>

### 1. سياق المصادقة (AuthContext)

**ملف: `front-end/src/contexts/AuthContext.tsx`**

```typescript
import React, { useState, useEffect, ReactNode } from 'react';
import { authApi } from '@/lib/api';

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // التحقق من الجلسة عند تحميل التطبيق
  useEffect(() => {
    const checkAuthStatus = async () => {
      const token = localStorage.getItem('token');

      if (token) {
        try {
          // استخدام /auth/me للحصول على بيانات المستخدم الحالي
          const response = await fetch('http://localhost:5000/auth/me', {
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          });

          if (response.ok) {
            const userData = await response.json();
            setUser(userData);
            localStorage.setItem('currentUser', JSON.stringify(userData));
          } else if (response.status === 401) {
            // Token منتهي الصلاحية، مسح الجلسة
            localStorage.removeItem('token');
            localStorage.removeItem('currentUser');
            setUser(null);
          } else {
            // خطأ في الخادم، مسح الجلسة للأمان
            localStorage.removeItem('token');
            localStorage.removeItem('currentUser');
            setUser(null);
          }
        } catch (error) {
          // خطأ في الشبكة، مسح الجلسة للأمان
          localStorage.removeItem('token');
          localStorage.removeItem('currentUser');
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setIsLoading(false);
    };

    checkAuthStatus();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await authApi.login({ email, password });
      const { token, user } = response.data;

      // حفظ البيانات محلياً
      localStorage.setItem('token', token);
      localStorage.setItem('currentUser', JSON.stringify(user));
      setUser(user);

      return true;
    } catch (error) {
      return false;
    }
  };

  const register = async (userData: RegisterData): Promise<boolean> => {
    try {
      const response = await authApi.register(userData);
      // بعد التسجيل، إعادة توجيه لصفحة تسجيل الدخول بدلاً من تسجيل الدخول التلقائي
      return true;
    } catch (error) {
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
    setUser(null);
  };

  const value = {
    user,
    login,
    register,
    logout,
    updateProfile,
    isAuthenticated: !!user,
    isLoading,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
```

### 2. خطاف المصادقة المخصص

**ملف: `front-end/src/hooks/useAuth.ts`**

```typescript
import { useContext } from 'react';
import { AuthContext } from '@/contexts/AuthContext';

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
```

---

## 📊 إدارة الحالة (State Management) <a name="state-management"></a>

### 1. استخدام Redux Toolkit

**ملف: `front-end/src/store/slices/authSlice.ts`**

```typescript
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  token: localStorage.getItem('token'),
  isAuthenticated: false,
  loading: false,
  error: null,
};

// إنشاء الإجراءات غير المتزامنة
export const login = createAsyncThunk(
  'auth/login',
  async (credentials: LoginCredentials, { rejectWithValue }) => {
    try {
      const response = await axios.post('http://localhost:5000/auth/login', credentials);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Login failed');
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action: PayloadAction<AuthResponse>) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload.user;
        state.token = action.payload.token;
        localStorage.setItem('token', action.payload.token);
        localStorage.setItem('user', JSON.stringify(action.payload.user));
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
```

### 2. إعداد المتجر الرئيسي

**ملف: `front-end/src/store/store.ts`**

```typescript
import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import productsReducer from './slices/productsSlice';
import servicesReducer from './slices/servicesSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    products: productsReducer,
    services: servicesReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
```

---

## 🔄 ربط الواجهات بالباك اند <a name="frontend-backend-binding"></a>

### 1. ربط صفحة تسجيل الدخول

**ملف: `front-end/src/pages/Auth.tsx`**

```typescript
import { useAuth } from '@/hooks/useAuth';
import { authApi } from '@/lib/api';

const Auth = () => {
  const { login, register } = useAuth();

  const handleLogin = async (data: LoginSchema) => {
    try {
      const success = await login(data.email, data.password);
      if (success) {
        toast.success("تم تسجيل الدخول بنجاح");
        navigate("/");
      } else {
        toast.error("بيانات الدخول غير صحيحة");
      }
    } catch (error) {
      toast.error("حدث خطأ في تسجيل الدخول");
    }
  };

  const handleRegister = async (data: RegisterSchema) => {
    try {
      const success = await register({
        ...data,
        role: data.userType === 'customer' ? 'client' : data.userType,
        phone: data.phone ? `+20${data.phone}` : undefined,
      });

      if (success) {
        toast.success("تم التسجيل بنجاح");
        navigate("/");
      } else {
        toast.error("فشل التسجيل");
      }
    } catch (error) {
      toast.error("حدث خطأ في التسجيل");
    }
  };
};
```

### 2. ربط صفحة البروفايل

**ملف: `front-end/src/pages/ClientProfile.tsx`**

```typescript
import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { userApi } from '@/lib/api';

const ClientProfile = () => {
  const { user } = useAuth();
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setLoading(true);
        // الحصول على البيانات من الباك اند
        const response = await userApi.getById(user!._id);
        setUserData(response.data);
      } catch (error) {
        console.error('Failed to fetch user data:', error);
        toast.error('فشل في تحميل بيانات المستخدم');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchUserData();
    }
  }, [user]);

  const handleSaveChanges = async () => {
    try {
      // إرسال التحديثات للباك اند
      await userApi.update(user!._id, userData);
      toast.success('تم حفظ التغييرات بنجاح');
    } catch (error) {
      toast.error('فشل في حفظ التغييرات');
    }
  };
};
```

### 3. ربط قائمة الميكانيكيين

**ملف: `front-end/src/pages/Mechanics.tsx`**

```typescript
import { useState, useEffect } from 'react';
import { userApi } from '@/lib/api';

const Mechanics = () => {
  const [mechanics, setMechanics] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMechanics = async () => {
      try {
        setLoading(true);
        // الحصول على الميكانيكيين من الباك اند
        const response = await userApi.getAll({
          role: 'mechanic',
          page: 1,
          limit: 20
        });
        setMechanics(response.data.users);
      } catch (error) {
        console.error('Failed to fetch mechanics:', error);
        toast.error('فشل في تحميل قائمة الميكانيكيين');
      } finally {
        setLoading(false);
      }
    };

    fetchMechanics();
  }, []);
};
```

---

## ⚠️ معالجة الأخطاء <a name="error-handling"></a>

### 1. معالجة أخطاء الشبكة

**ملف: `front-end/src/lib/errorHandler.ts`**

```typescript
export const handleApiError = (error: any): string => {
  if (error.response) {
    // الخادم رد بكود خطأ
    const { status, data } = error.response;

    switch (status) {
      case 400:
        return data.message || 'بيانات غير صحيحة';
      case 401:
        return 'جلسة منتهية الصلاحية، يرجى تسجيل الدخول مرة أخرى';
      case 403:
        return 'غير مصرح لك بالوصول';
      case 404:
        return 'المورد غير موجود';
      case 409:
        return 'تعارض في البيانات';
      case 500:
        return 'خطأ في الخادم، يرجى المحاولة لاحقاً';
      default:
        return data.message || 'حدث خطأ غير متوقع';
    }
  } else if (error.request) {
    // لم يتم الرد من الخادم
    return 'لا يمكن الاتصال بالخادم، تحقق من اتصال الإنترنت';
  } else {
    // خطأ في إعداد الطلب
    return 'خطأ في إعداد الطلب';
  }
};
```

### 2. استخدام معالج الأخطاء في المكونات

```typescript
import { handleApiError } from '@/lib/errorHandler';

const handleSubmit = async () => {
  try {
    await api.post('/endpoint', data);
    toast.success('تم بنجاح');
  } catch (error) {
    const errorMessage = handleApiError(error);
    toast.error(errorMessage);
  }
};
```

---

## ⚡ تحسين الأداء <a name="performance-optimization"></a>

### 1. استخدام React Query للتخزين المؤقت

**ملف: `front-end/src/lib/queryClient.ts`**

```typescript
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 دقائق
      cacheTime: 10 * 60 * 1000, // 10 دقائق
      retry: (failureCount, error) => {
        // عدم إعادة المحاولة لأخطاء المصادقة
        if (error?.response?.status === 401) return false;
        return failureCount < 3;
      },
    },
  },
});
```

### 2. تحميل البيانات عند الطلب (Lazy Loading)

```typescript
import { useQuery } from '@tanstack/react-query';

const useUserData = (userId: string) => {
  return useQuery({
    queryKey: ['user', userId],
    queryFn: () => userApi.getById(userId),
    enabled: !!userId, // لا يتم التحميل إلا إذا كان userId موجود
  });
};
```

### 3. تحديث البيانات المحلية

```typescript
import { useMutation, useQueryClient } from '@tanstack/react-query';

const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateUserRequest) => userApi.update(data.id, data),
    onSuccess: (response, variables) => {
      // تحديث البيانات المحلية
      queryClient.setQueryData(['user', variables.id], response.data);
      toast.success('تم التحديث بنجاح');
    },
  });
};
```

---

## 🔄 تدفق البيانات

### 1. تدفق تسجيل الدخول
```
1. المستخدم يدخل البيانات في النموذج
2. إرسال البيانات لـ /auth/login
3. الباك اند يتحقق من صحة البيانات
4. إرجاع رمز JWT وبيانات المستخدم
5. حفظ الرمز في localStorage
6. تحديث حالة التطبيق
7. إعادة توجيه للصفحة الرئيسية
```

### 2. تدفق تحديث البيانات
```
1. المستخدم يعدل البيانات
2. إرسال البيانات لـ /users/profile
3. الباك اند يحدث قاعدة البيانات
4. إرجاع البيانات المحدثة
5. تحديث الحالة المحلية
6. عرض رسالة النجاح
```

### 3. تدفق إنشاء الحجز
```
1. المستخدم يختار الميكانيكي والخدمة
2. إرسال البيانات لـ /bookings
3. الباك اند ينشئ الحجز
4. إرسال إشعار للميكانيكي
5. تحديث قائمة الحجوزات
6. عرض رسالة التأكيد
```

---

## 🔧 استكشاف الأخطاء

### مشاكل شائعة وحلولها

#### 1. خطأ CORS
```
خطأ: Access-Control-Allow-Origin
حل: التأكد من إعداد CORS في الباك اند
```

#### 2. انتهاء رمز المصادقة
```
خطأ: 401 Unauthorized
حل: إعادة توجيه لصفحة تسجيل الدخول
```

#### 3. خطأ في الشبكة
```
خطأ: Network Error
حل: التحقق من تشغيل الباك اند والاتصال بالإنترنت
```

#### 4. خطأ في البيانات
```
خطأ: 400 Bad Request
حل: التحقق من صحة البيانات المرسلة
```

---

## 📝 أفضل الممارسات

### 1. معالجة الأخطاء
- استخدم try/catch في جميع الاستدعاءات
- أظهر رسائل خطأ واضحة للمستخدم
- سجل الأخطاء للتشخيص

### 2. إدارة الحالة
- استخدم Context للحالة العامة
- استخدم Redux للحالة المعقدة
- استخدم React Query للبيانات من الخادم

### 3. الأمان
- لا تخزن كلمات المرور في localStorage
- استخدم HTTPS في الإنتاج
- تحقق من صحة البيانات على الخادم

### 4. الأداء
- استخدم التخزين المؤقت للبيانات
- قم بتحميل البيانات عند الحاجة
- استخدم pagination للقوائم الكبيرة

---

## 🔗 المراجع

- [دليل API Endpoints](./API_ENDPOINTS.md)
- [دليل سيناريو المشروع](./PROJECT_WORKFLOW.md)
- [دليل قاعدة البيانات](./DATABASE_SCHEMA.md)

للمزيد من التفاصيل، راجع ملفات الكود المصدري في مجلدي `front-end/` و `back-end/`.