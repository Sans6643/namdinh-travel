const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Cấu hình phục vụ file tĩnh (Frontend)
app.use(express.static(path.join(__dirname, 'public')));

// Helper to load JSON data
function loadData(filename) {
  const filePath = path.join(__dirname, 'data', filename);
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

// Contact log file
const contactLogPath = path.join(__dirname, 'data', 'contacts.json');
if (!fs.existsSync(contactLogPath)) {
  fs.writeFileSync(contactLogPath, JSON.stringify([], null, 2));
}

// ==========================================
//  API Routes
// ==========================================

// GET /api/overview - Thông tin tổng quan Nam Định
app.get('/api/overview', (req, res) => {
  try {
    const data = loadData('overview.json');
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Lỗi đọc dữ liệu', error: err.message });
  }
});

// GET /api/attractions - Địa danh du lịch (có thể lọc theo ?category=)
app.get('/api/attractions', (req, res) => {
  try {
    let data = loadData('attractions.json');
    const { category } = req.query;
    if (category && category !== 'all') {
      data = data.filter(item => item.category === category);
    }
    res.json({ success: true, data, total: data.length });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Lỗi đọc dữ liệu', error: err.message });
  }
});

// GET /api/cuisine - Ẩm thực đặc sản
app.get('/api/cuisine', (req, res) => {
  try {
    const data = loadData('cuisine.json');
    const { specialty } = req.query;
    let result = data;
    if (specialty === 'true') {
      result = data.filter(item => item.is_specialty);
    }
    res.json({ success: true, data: result, total: result.length });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Lỗi đọc dữ liệu', error: err.message });
  }
});

// GET /api/festivals - Lễ hội (có thể lọc theo ?month=)
app.get('/api/festivals', (req, res) => {
  try {
    let data = loadData('festivals.json');
    const { month } = req.query;
    if (month) {
      data = data.filter(item => item.month === parseInt(month));
    }
    // Sort by month
    data.sort((a, b) => a.month - b.month);
    res.json({ success: true, data, total: data.length });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Lỗi đọc dữ liệu', error: err.message });
  }
});

// GET /api/crafts - Làng nghề truyền thống
app.get('/api/crafts', (req, res) => {
  try {
    const data = loadData('crafts.json');
    res.json({ success: true, data, total: data.length });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Lỗi đọc dữ liệu', error: err.message });
  }
});

// GET /api/people - Người nổi tiếng (có thể lọc theo ?category=)
app.get('/api/people', (req, res) => {
  try {
    let data = loadData('people.json');
    const { category } = req.query;
    if (category) {
      data = data.filter(item => item.category === category);
    }
    res.json({ success: true, data, total: data.length });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Lỗi đọc dữ liệu', error: err.message });
  }
});

// GET /api/search?q= - Tìm kiếm toàn bộ
app.get('/api/search', (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.trim() === '') {
      return res.json({ success: true, data: [], total: 0 });
    }
    const keyword = q.toLowerCase().trim();
    const results = [];

    // Search attractions
    const attractions = loadData('attractions.json');
    attractions.forEach(item => {
      if (item.name.toLowerCase().includes(keyword) || item.description.toLowerCase().includes(keyword)) {
        results.push({ ...item, type: 'attraction', type_label: 'Địa danh' });
      }
    });

    // Search cuisine
    const cuisine = loadData('cuisine.json');
    cuisine.forEach(item => {
      if (item.name.toLowerCase().includes(keyword) || item.description.toLowerCase().includes(keyword)) {
        results.push({ ...item, type: 'cuisine', type_label: 'Ẩm thực' });
      }
    });

    // Search festivals
    const festivals = loadData('festivals.json');
    festivals.forEach(item => {
      if (item.name.toLowerCase().includes(keyword) || item.description.toLowerCase().includes(keyword)) {
        results.push({ ...item, type: 'festival', type_label: 'Lễ hội' });
      }
    });

    // Search people
    const people = loadData('people.json');
    people.forEach(item => {
      if (item.name.toLowerCase().includes(keyword) || item.description.toLowerCase().includes(keyword)) {
        results.push({ ...item, type: 'person', type_label: 'Danh nhân' });
      }
    });

    res.json({ success: true, data: results, total: results.length, keyword: q });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Lỗi tìm kiếm', error: err.message });
  }
});

// POST /api/contact - Gửi liên hệ
app.post('/api/contact', (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    // Validation
    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng điền đầy đủ thông tin: Họ tên, Email và Nội dung'
      });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ success: false, message: 'Email không hợp lệ' });
    }

    // Save contact
    const contacts = JSON.parse(fs.readFileSync(contactLogPath, 'utf-8'));
    const newContact = {
      id: contacts.length + 1,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone ? phone.trim() : '',
      subject: subject ? subject.trim() : 'Không có tiêu đề',
      message: message.trim(),
      timestamp: new Date().toISOString(),
      ip: req.ip
    };
    contacts.push(newContact);
    fs.writeFileSync(contactLogPath, JSON.stringify(contacts, null, 2));

    console.log(`[${new Date().toLocaleString('vi-VN')}] Liên hệ mới từ: ${name} <${email}>`);

    res.json({
      success: true,
      message: `Cảm ơn ${name}! Chúng tôi đã nhận được tin nhắn của bạn và sẽ phản hồi sớm nhất.`
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Lỗi gửi liên hệ', error: err.message });
  }
});

// GET /api/stats - Thống kê tổng hợp
app.get('/api/stats', (req, res) => {
  try {
    const attractions = loadData('attractions.json');
    const cuisine = loadData('cuisine.json');
    const festivals = loadData('festivals.json');
    const crafts = loadData('crafts.json');
    const people = loadData('people.json');
    const contacts = JSON.parse(fs.readFileSync(contactLogPath, 'utf-8'));

    res.json({
      success: true,
      data: {
        attractions: attractions.length,
        cuisine: cuisine.length,
        festivals: festivals.length,
        crafts: crafts.length,
        people: people.length,
        contacts: contacts.length
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Lỗi thống kê', error: err.message });
  }
});

// Fallback: serve index.html for any non-API route (SPA support)
app.get('*', (req, res) => {
  if (!req.path.startsWith('/api')) {
    res.sendFile(path.join(__dirname, '../public', 'index.html'));
  } else {
    res.status(404).json({ success: false, message: 'API endpoint không tồn tại' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log('');
  console.log('  ╔══════════════════════════════════════════╗');
  console.log('  ║   🏛️  Nam Định Travel Server             ║');
  console.log(`  ║   🌐  http://localhost:${PORT}              ║`);
  console.log('  ║   📡  API: /api/overview                 ║');
  console.log('  ╚══════════════════════════════════════════╝');
  console.log('');
});
