# User Settings Integration Guide

## Cách tích hợp vào Backend

### 1. Copy files vào BE project
Copy 3 files sau vào thư mục BE của bạn:
- `user_settings.model.js` → `models/user_settings.model.js`
- `user_setting.controller.js` → `controllers/user_setting.controller.js`  
- `user_setting.route.js` → `routes/user_setting.route.js`
- `utils/defaultSettings.js` → `utils/defaultSettings.js`

### 2. Thêm routes vào app.js
```javascript
// Trong file app.js hoặc server.js
const userSettingRoutes = require('./routes/user_setting.route');

// Thêm middleware
app.use('/api/v1/user-settings', userSettingRoutes);
```

### 3. API Endpoints
- `GET /api/v1/user-settings/:userId` - Lấy tất cả settings của user
- `GET /api/v1/user-settings/:userId/:key` - Lấy setting theo key
- `PUT /api/v1/user-settings/:userId` - Cập nhật setting

### 4. Request/Response Format

**Update Setting:**
```javascript
PUT /api/v1/user-settings/:userId
{
  "key": "profile.email",
  "value": "true",
  "privacy_level": "private"
}
```

**Response:**
```javascript
{
  "_id": "...",
  "user_id": "...",
  "key": "profile.email",
  "value": "true",
  "privacy_level": "private",
  "created_at": "...",
  "updated_at": "..."
}
```

### 5. Default Settings
Hệ thống sẽ tự động tạo default settings cho user mới:
- `profile.email`: true (private)
- `profile.phone`: true (private)  
- `profile.friend`: true (friends)
- `profile.group`: true (friends)
- `ui.theme`: "light" (private)

## Lưu ý
- Đảm bảo MongoDB đã được kết nối
- User model phải tồn tại trước khi tạo settings
- CORS phải được cấu hình đúng cho FE 