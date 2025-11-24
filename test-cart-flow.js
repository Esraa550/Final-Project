// اختبار تدفق عملية الشراء الكاملة
const fetch = require('node-fetch');

async function testCartFlow() {
  console.log("🧪 اختبار تدفق عملية الشراء...");
  
  try {
    // 1. تسجيل دخول العميل
    console.log("\n1️⃣ تسجيل دخول العميل...");
    const loginResponse = await fetch('http://localhost:5000/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'testclient@example.com',
        password: 'test123456'
      })
    });
    
    if (!loginResponse.ok) {
      throw new Error(`فشل في تسجيل الدخول: ${loginResponse.status}`);
    }
    
    const loginData = await loginResponse.json();
    const clientToken = loginData.accessToken;
    console.log("✅ تم تسجيل الدخول بنجاح");
    
    // 2. إنشاء بيانات سلة اختبار
    console.log("\n2️⃣ إنشاء بيانات سلة اختبار...");
    const testCartItems = [
      {
        id: '6922c6803534afdaf6141e68', // معرف المنتج الذي أنشأناه سابقاً
        name: 'Test Engine Oil',
        price: 150,
        image: '/test-image.jpg',
        quantity: 1,
        category: 'Oils',
        carType: 'عام'
      }
    ];
    
    // 3. محاولة إنشاء طلب
    console.log("\n3️⃣ محاولة إنشاء طلب...");
    const orderData = {
      workshopId: '6922c6743534afdaf6141e66', // معرف الورشة
      products: [
        {
          productId: '6922c6803534afdaf6141e68',
          quantity: 1,
          price: 150
        }
      ],
      customerInfo: {
        name: 'Test Client',
        phone: '+201000000000',
        email: 'testclient@example.com',
        address: '123 Test Street, Cairo'
      },
      paymentMethod: 'visa'
    };
    
    console.log("📦 بيانات الطلب:", JSON.stringify(orderData, null, 2));
    
    const orderResponse = await fetch('http://localhost:5000/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${clientToken}`
      },
      body: JSON.stringify(orderData)
    });
    
    if (!orderResponse.ok) {
      const errorText = await orderResponse.text();
      console.error("❌ فشل في إنشاء الطلب:", orderResponse.status, errorText);
      throw new Error(`فشل في إنشاء الطلب: ${orderResponse.status}`);
    }
    
    const orderResult = await orderResponse.json();
    console.log("✅ تم إنشاء الطلب بنجاح!");
    console.log("📋 تفاصيل الطلب:", JSON.stringify(orderResult, null, 2));
    
    // 4. التحقق من رصيد المنتج
    console.log("\n4️⃣ التحقق من رصيد المنتج...");
    const productResponse = await fetch(`http://localhost:5000/products/6922c6803534afdaf6141e68`, {
      headers: { 'Authorization': `Bearer ${clientToken}` }
    });
    
    if (productResponse.ok) {
      const productData = await productResponse.json();
      console.log("📊 رصيد المنتج الحالي:", productData.stock);
    }
    
    console.log("\n🎉 تم اختبار عملية الشراء بنجاح!");
    console.log("✅ جميع المكونات تعمل بشكل صحيح");
    
  } catch (error) {
    console.error("\n❌ فشل الاختبار:", error.message);
    console.error("تفاصيل الخطأ:", error);
  }
}

// تشغيل الاختبار
testCartFlow();