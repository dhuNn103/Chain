#!/usr/bin/env node

/**
 * Công cụ khôi phục / đặt lại mật khẩu cho tài khoản Admin
 * Cách dùng:
 *   node reset-admin.js                 -> Xem mật khẩu Admin hiện tại hoặc hướng dẫn
 *   node reset-admin.js MatKhauMoi@123  -> Đặt lại mật khẩu mới cho Admin
 */

const fs = require('fs');
const crypto = require('crypto');
const path = require('path');
const config = require('./src/config');

const dataFile = config.DATA_FILE;
const newPassword = process.argv[2];

console.log('========================================================');
console.log('🔑 CÔNG CỤ KHÔI PHỤC MẬT KHẨU ADMIN (QUẢN TRỊ VIÊN)');
console.log('========================================================\n');

if (!fs.existsSync(dataFile)) {
  console.log('⚠️ Tệp dữ liệu data.json chưa được tạo.');
  console.log('Hệ thống đang sử dụng cấu hình mặc định ban đầu:');
  console.log('👉 Tên đăng nhập: admin');
  console.log('👉 Hãy cấu hình ADMIN_PASSWORD trong .env trước lần khởi chạy đầu tiên.');
  process.exit(0);
}

let dbData;
try {
  const content = fs.readFileSync(dataFile, 'utf8');
  dbData = JSON.parse(content);
} catch (err) {
  console.error('❌ Lỗi khi đọc tệp data.json:', err.message);
  process.exit(1);
}

if (!dbData.state || !Array.isArray(dbData.state.users)) {
  console.error('❌ Cấu trúc dữ liệu không hợp lệ (không tìm thấy danh sách users).');
  process.exit(1);
}

const adminUser = dbData.state.users.find(u => u.u === 'admin' || u.role === 'admin');
if (!adminUser) {
  console.error('❌ Không tìm thấy tài khoản admin trong hệ thống.');
  process.exit(1);
}

if (!newPassword) {
  console.log('ℹ️ THÔNG TIN TÀI KHOẢN ADMIN HIỆN TẠI:');
  console.log(`- Tên hiển thị  : ${adminUser.name}`);
  console.log(`- Tên đăng nhập : ${adminUser.u}`);
  console.log('- Mật khẩu      : [được lưu dưới dạng hash, không thể khôi phục bản rõ]');
  console.log(`- Trạng thái    : ${adminUser.st === 'active' ? 'Đang hoạt động' : adminUser.st}\n`);
  console.log('--------------------------------------------------------');
  console.log('💡 Để đổi mật khẩu sang một mật khẩu mới, hãy chạy lệnh:');
  console.log('   node reset-admin.js <MatKhauMoi>');
  console.log('Ví dụ:');
  console.log('   node reset-admin.js <MatKhauMoiManh>\n');
  process.exit(0);
}

// Store a salted scrypt hash; never write or print plaintext passwords.
if (String(newPassword).length < 12) {
  console.error('❌ Mật khẩu mới phải có ít nhất 12 ký tự.');
  process.exit(1);
}
const salt = crypto.randomBytes(16);
const derived = crypto.scryptSync(String(newPassword), salt, 64);
adminUser.p = `scrypt$${salt.toString('hex')}$${derived.toString('hex')}`;
adminUser.st = 'active'; // Ensure active
dbData.v = (Number(dbData.v) || 0) + 1;

try {
  const tmpFile = dataFile + '.tmp';
  fs.writeFileSync(tmpFile, JSON.stringify(dbData, null, 2), 'utf8');
  fs.renameSync(tmpFile, dataFile);
  const sessionFile = path.join(__dirname, 'src', '.sessions.json');
  if (fs.existsSync(sessionFile)) fs.unlinkSync(sessionFile);

  console.log('✅ ĐÃ ĐẶT LẠI MẬT KHẨU ADMIN THÀNH CÔNG!');
  console.log(`👉 Tên đăng nhập : ${adminUser.u}`);
  console.log('👉 Mật khẩu mới đã được băm và lưu an toàn.');
  console.log('\nBạn có thể khởi động lại máy chủ và đăng nhập ngay bây giờ.');
} catch (err) {
  console.error('❌ Lỗi khi lưu mật khẩu mới:', err.message);
  process.exit(1);
}
