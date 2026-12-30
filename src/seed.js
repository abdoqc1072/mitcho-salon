function createDefaultData() {
  const t = todayISO();
  return {
    settings: {
      shopName: 'Mitcho Hair Stylist',
      phone: '01554019000',
      address: 'Third Generation Barbershop • Since 2000',
      receiptFooter: 'Let your hair speak — شكراً لزيارتكم Mitcho Salon',
      lang: 'ar',
      sheetsUrl: '',
      sheetsWebhookUrl: ''
    },
    branches: [
      { id: 'br1', name: 'الفرع الرئيسي - المشاية', address: 'شارع المشاية السفلية - المنصورة', phone: '01554019000', manager: 'Mitcho' },
      { id: 'br2', name: 'فرع جامعة المنصورة', address: 'أمام بوابة الجامعة - حي الجامعة', phone: '01554019001', manager: 'كريم أحمد' }
    ],
    services: [
      { id: 's1', name: 'قص شعر', category: 'شعر', price: 100, duration: 25 },
      { id: 's2', name: 'تحديد دقن', category: 'دقن', price: 60, duration: 15 },
      { id: 's3', name: 'شعر + دقن (باكدج)', category: 'باكدج', price: 150, duration: 40 },
      { id: 's4', name: 'حلاقة أطفال', category: 'شعر', price: 70, duration: 20 },
      { id: 's5', name: 'تنظيف بشرة', category: 'عناية', price: 200, duration: 35 },
      { id: 's6', name: 'استشوار وتصفيف', category: 'شعر', price: 50, duration: 15 },
      { id: 's7', name: 'صبغة شعر / دقن', category: 'عناية', price: 180, duration: 40 },
      { id: 's8', name: 'حمام كريم وبخار', category: 'عناية', price: 80, duration: 20 }
    ],
    roles: [
      { id: 'role_barber', name: 'حلاق', dashboardType: 'staff', builtIn: true, permissions: ['self_attendance', 'leave_requests', 'monthly_report'] },
      { id: 'role_cashier', name: 'كاشير', dashboardType: 'staff', builtIn: false, permissions: ['self_attendance', 'leave_requests', 'monthly_report', 'pos'] },
      { id: 'role_reception', name: 'ريسبشن', dashboardType: 'staff', builtIn: false, permissions: ['self_attendance', 'leave_requests', 'monthly_report', 'appointments'] },
      { id: 'role_manager', name: 'مدير فرع', dashboardType: 'admin', builtIn: false, permissions: ['dashboard', 'pos', 'appointments', 'attendance', 'expenses', 'invoices'] }
    ],
    barbers: [
      { id: 'b1', branchId: 'br1', name: 'Mitcho (صاحب المشروع)', role: 'سوبر أدمن', isSuperAdmin: true, password: 'admin123', mustSetPassword: false, payType: 'none', specialty: 'صاحب المشروع • Super Admin', commission: 0, salary: 0, pin: '', phone: '01554019000', status: 'متاح' },
      { id: 'b2', branchId: 'br1', name: 'يوسف حسن', role: 'حلاق', isSuperAdmin: false, password: '', mustSetPassword: true, payType: 'commission', specialty: 'كلاسيك وأطفال', commission: 45, salary: 0, pin: '2222', phone: '01011122233', status: 'مشغول' },
      { id: 'b3', branchId: 'br1', name: 'أحمد سامي', role: 'كاشير', isSuperAdmin: false, password: '', mustSetPassword: true, payType: 'salary', specialty: 'استقبال وحسابات', commission: 0, salary: 4500, pin: '3333', phone: '01233344455', status: 'متاح' },
      { id: 'b4', branchId: 'br2', name: 'كريم أحمد', role: 'حلاق', isSuperAdmin: false, password: '', mustSetPassword: true, payType: 'both', specialty: 'دقن وعناية بالبشرة', commission: 35, salary: 3000, pin: '4444', phone: '01144455566', status: 'متاح' },
      { id: 'b5', branchId: 'br2', name: 'محمود عادل', role: 'ريسبشن', isSuperAdmin: false, password: '', mustSetPassword: true, payType: 'salary', specialty: 'تنظيم الحجوزات', commission: 0, salary: 4000, pin: '5555', phone: '01055566677', status: 'متاح' }
    ],
    leaveRequests: [
      { id: 'lr1', staffId: 'b2', branchId: 'br1', type: 'إجازة', date: daysAgoISO(-2), reason: 'ظروف عائلية', status: 'pending' },
      { id: 'lr2', staffId: 'b4', branchId: 'br2', type: 'إذن', date: t, reason: 'انصراف مبكر ساعتين', status: 'approved' }
    ],
    cameras: [
      { id: 'cam1', branchId: 'br1', name: 'كاميرا المدخل والريسبشن', zone: 'المدخل', protocol: 'RTSP', streamUrl: '', status: 'online' },
      { id: 'cam2', branchId: 'br1', name: 'كاميرا صالة الحلاقة الرئيسية', zone: 'صالة الحلاقة', protocol: 'RTSP', streamUrl: '', status: 'online' },
      { id: 'cam3', branchId: 'br1', name: 'كاميرا الكاشير والخزنة', zone: 'الكاشير', protocol: 'HLS', streamUrl: '', status: 'online' },
      { id: 'cam4', branchId: 'br2', name: 'كاميرا صالة فرع الجامعة', zone: 'صالة الحلاقة', protocol: 'RTSP', streamUrl: '', status: 'offline' }
    ],
    attendance: [
      { id: 'att2', staffId: 'b2', branchId: 'br1', date: t, checkIn: '12:08', checkOut: '' },
      { id: 'att3', staffId: 'b4', branchId: 'br2', date: t, checkIn: '12:02', checkOut: '' }
    ],
    appointments: [
      { id: 'a1', branchId: 'br1', customer: 'أحمد محمود', phone: '01012345678', serviceId: 's3', barberId: 'b1', date: t, time: '14:00', status: 'in_progress', notes: 'تدريج هادي', code: 'M-101' },
      { id: 'a2', branchId: 'br1', customer: 'محمد علي', phone: '01123456789', serviceId: 's1', barberId: 'b2', date: t, time: '14:30', status: 'waiting', notes: '', code: 'M-102' },
      { id: 'a3', branchId: 'br2', customer: 'عمر طارق', phone: '01234567890', serviceId: 's5', barberId: 'b4', date: t, time: '15:15', status: 'waiting', notes: 'تنظيف عميق', code: 'M-103' },
      { id: 'a4', branchId: 'br1', customer: 'زياد خالد', phone: '01098765432', serviceId: 's4', barberId: 'b2', date: t, time: '13:00', status: 'done', notes: '', code: 'M-104' }
    ],
    invoices: [
      { id: '1001', branchId: 'br1', date: daysAgoISO(6), time: '18:20', customer: 'خالد سمير', barberId: 'b1', items: [{ serviceId: 's3', name: 'شعر + دقن (باكدج)', price: 150, qty: 1 }], discount: 0, total: 150, payment: 'كاش' },
      { id: '1002', branchId: 'br2', date: daysAgoISO(5), time: '19:45', customer: 'مصطفى جمال', barberId: 'b4', items: [{ serviceId: 's1', name: 'قص شعر', price: 100, qty: 1 }, { serviceId: 's6', name: 'استشوار وتصفيف', price: 50, qty: 1 }], discount: 0, total: 150, payment: 'انستاباي' },
      { id: '1003', branchId: 'br1', date: daysAgoISO(4), time: '17:10', customer: 'محمود فوزي', barberId: 'b1', items: [{ serviceId: 's5', name: 'تنظيف بشرة', price: 200, qty: 1 }, { serviceId: 's3', name: 'شعر + دقن (باكدج)', price: 150, qty: 1 }], discount: 20, total: 330, payment: 'كاش' },
      { id: '1004', branchId: 'br1', date: daysAgoISO(3), time: '20:00', customer: 'سيف الدين', barberId: 'b2', items: [{ serviceId: 's4', name: 'حلاقة أطفال', price: 70, qty: 2 }], discount: 0, total: 140, payment: 'كاش' },
      { id: '1005', branchId: 'br2', date: daysAgoISO(2), time: '16:30', customer: 'رامي نبيل', barberId: 'b4', items: [{ serviceId: 's7', name: 'صبغة شعر / دقن', price: 180, qty: 1 }], discount: 0, total: 180, payment: 'فودافون كاش' },
      { id: '1006', branchId: 'br1', date: daysAgoISO(1), time: '21:15', customer: 'حسام عادل', barberId: 'b1', items: [{ serviceId: 's3', name: 'شعر + دقن (باكدج)', price: 150, qty: 1 }, { serviceId: 's8', name: 'حمام كريم وبخار', price: 80, qty: 1 }], discount: 10, total: 220, payment: 'كاش' },
      { id: '1007', branchId: 'br1', date: t, time: '12:10', customer: 'طارق عماد', barberId: 'b1', items: [{ serviceId: 's3', name: 'شعر + دقن (باكدج)', price: 150, qty: 1 }], discount: 0, total: 150, payment: 'كاش' },
      { id: '1008', branchId: 'br2', date: t, time: '13:05', customer: 'زياد خالد', barberId: 'b4', items: [{ serviceId: 's1', name: 'قص شعر', price: 100, qty: 1 }], discount: 0, total: 100, payment: 'انستاباي' }
    ],
    expenses: [
      { id: 'e1', branchId: 'br1', date: t, category: 'ضيافة', note: 'شاي وقهوة ومياه', amount: 45 },
      { id: 'e2', branchId: 'br1', date: t, category: 'مستلزمات', note: 'شفرات ومناشف ورقية', amount: 65 },
      { id: 'e3', branchId: 'br2', date: t, category: 'منتجات عناية', note: 'كريمات وواكس', amount: 80 }
    ],
    nextInvoiceNum: 1009,
    nextBookingNum: 105
  };
}

