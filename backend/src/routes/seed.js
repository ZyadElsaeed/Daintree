const router = require('express').Router();
const User = require('../models/User');
const Job = require('../models/Job');
const Product = require('../models/Product');

router.post('/', async (req, res) => {
  try {
    if (process.env.NODE_ENV !== 'development') {
      return res.status(403).json({ error: 'Seed only available in development.' });
    }

    await User.deleteMany({});
    await Job.deleteMany({});
    await Product.deleteMany({});

    const client = await User.create({
      phone: '01000000001', password: '123456', role: 'client', fullName: 'محمود السيد',
    });
    await User.create({
      phone: '01000000002', password: '123456', role: 'craftsman',
      fullName: 'أحمد حسن', specialization: 'نجارة', nationalId: '29001011234567',
      governorate: 'دمياط', rating: 4.8, jobsCompleted: 45,
    });
    await User.create({
      phone: '01000000003', password: '123456', role: 'craftsman',
      fullName: 'خالد عبدالله', specialization: 'دهان', nationalId: '28905051234567',
      governorate: 'القاهرة', rating: 4.5, jobsCompleted: 30,
    });
    const supplier = await User.create({
      phone: '01000000004', password: '123456', role: 'client', fullName: 'شركة الأخشاب المصرية',
    });

    await Job.insertMany([
      { title: 'نجار موبيليا خبره في تفصيل غرف نوم', description: 'مطلوب أشرجي مختصص في تشطيب غرف النوم والدواليب، للعمل داخل ورشة أثاث حديثة بدمياط.', type: 'hiring', specialization: 'نجارة', salary: 5000, workersNeeded: 12, governorate: 'دمياط', requirements: ['خبرة في أعمال السنفرة والتشطيب', 'سرعة ودقة في الأداء'], postedBy: client._id },
      { title: 'دهان موبيليا خبرة بالرش واللكر', description: 'مطلوب دهان محترف لتشطيب غرف نوم كاملة وتصميمات حديثة بدقة.', type: 'hiring', specialization: 'دهان', salary: 4500, workersNeeded: 5, governorate: 'دمياط', requirements: ['خبرة في الرش واللكر'], postedBy: client._id },
      { title: 'نجار تفصيل مطابخ MDF', description: 'شركة متخصصة في المطابخ تطلب نجار تركيب ذو خبرة في مطابخ MDF والأوميتال.', type: 'hiring', specialization: 'نجارة', salary: 6000, workersNeeded: 3, governorate: 'دمياط الجديدة', requirements: ['خبرة لا تقل عن 3 سنوات'], postedBy: client._id },
      { title: 'عامل تنجيد كنب وأنتريهات', description: 'مطلوب عامل تنجيد محترف للعمل في ورشة تنجيد كنب وأنتريهات حديثة.', type: 'temporary', specialization: 'تنجيد', salary: 3500, workersNeeded: 2, governorate: 'دمياط', requirements: ['خبرة في التنجيد الحديث'], postedBy: client._id },
      { title: 'شربجي خبرة في تركيب الأبواب', description: 'مطلوب شربجي محترف لتركيب أبواب خشبية وحلوق بمشاريع سكنية جديدة.', type: 'hiring', specialization: 'شربجة', salary: 4000, workersNeeded: 4, governorate: 'القاهرة', requirements: ['خبرة في تركيب الأبواب'], postedBy: client._id },
    ]);

    await Product.insertMany([
      { name: 'خشب زان', description: 'خشب زان سمكه 20 سم - جودة أولى', price: 0.99, originalPrice: 15, category: 'أخشاب', rating: 4.8, seller: supplier._id },
      { name: 'خشب موسكي', description: 'خشب موسكي سويدي درجة أولى', price: 850, originalPrice: 1200, category: 'أخشاب', rating: 4.5, seller: supplier._id },
      { name: 'خشب MDF', description: 'خشب MDF سمك 18 مم', price: 450, originalPrice: 600, category: 'أخشاب', rating: 4.2, seller: supplier._id },
      { name: 'دهان لكر شفاف', description: 'دهان لكر شفاف لامع - عبوة 4 لتر', price: 350, originalPrice: 500, category: 'دهانات', rating: 4.6, seller: supplier._id },
      { name: 'مسامير خشب 5 سم', description: 'علبة مسامير خشب 5 سم - 500 قطعة', price: 120, originalPrice: 180, category: 'عدد ومستلزمات', rating: 4.3, seller: supplier._id },
      { name: 'غراء خشب PVA', description: 'غراء خشب PVA عالي الجودة - 1 كيلو', price: 85, originalPrice: 120, category: 'عدد ومستلزمات', rating: 4.7, seller: supplier._id },
    ]);

    res.json({
      status: 'success',
      message: 'Database seeded',
      credentials: {
        client: { phone: '01000000001', password: '123456' },
        craftsman: { phone: '01000000002', password: '123456' },
        supplier: { phone: '01000000004', password: '123456' },
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
