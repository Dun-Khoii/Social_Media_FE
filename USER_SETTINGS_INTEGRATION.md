# Hướng dẫn Merge User Settings BE vào FE

## Tổng quan
Tài liệu này mô tả cách merge code Backend của user settings vào Frontend React application. BE sử dụng key-value pairs với các key cụ thể như "profile.email", "profile.phone", etc.

## Cấu trúc BE hiện tại

### Model (`user_settings.model.js`)
```javascript
const userSettingSchema = new Schema({
  user_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
  key: { 
    type: String, 
    required: true,
    enum: ["profile.email", "profile.phone", "profile.friend", "profile.group", "ui.theme"]
  },
  value: { type: String, required: true },
  privacy_level: {
    type: String,
    enum: ["public", "friends", "private", "custom"],
    default: "public"
  },
  custom_group: { type: Schema.Types.Mixed, default: null }
});
```

### API Endpoints
- `GET /user-settings/:userId` - Lấy tất cả settings của user
- `GET /user-settings/:userId/:key` - Lấy setting theo key
- `PUT /user-settings/:userId` - Cập nhật setting

## Các thay đổi đã thực hiện

### 1. API Endpoints (`src/api/auth.ts`)
Đã cập nhật để phù hợp với BE structure:

```typescript
// User Settings interfaces - phù hợp với BE key-value structure
export interface UserSetting {
  _id: string;
  user_id: string;
  key: string;
  value: string;
  privacy_level: "public" | "friends" | "private" | "custom";
  custom_group?: any;
  created_at: string;
  updated_at: string;
}

export interface UpdateUserSettingData {
  key: string;
  value: string;
  privacy_level?: "public" | "friends" | "private" | "custom";
  custom_group?: any;
}

// API functions
export async function getUserSettings(userId: string)
export async function getUserSettingByKey(userId: string, key: string)
export async function updateUserSetting(userId: string, data: UpdateUserSettingData)

// Helper functions để convert giữa FE format và BE format
export const convertNotificationSettingsToBE = (settings: any): UpdateUserSettingData[]
export const convertBESettingsToFE = (beSettings: UserSetting[])
```

### 2. AuthContext (`src/contexts/AuthContext.tsx`)
Đã cập nhật để sử dụng API mới:

```typescript
interface AuthContextType {
  // ... existing properties
  getUserSettings: (userId: string) => Promise<UserSetting[]>;
  updateUserSetting: (userId: string, data: UpdateUserSettingData) => Promise<void>;
  updateNotificationSettings: (userId: string, settings: any) => Promise<void>;
}
```

### 3. SettingsPopup Component (`src/components/SettingsPopup.tsx`)
Đã cập nhật để:
- Sử dụng API mới với userId
- Convert BE settings sang FE format
- Hỗ trợ key-value pairs của BE

### 4. Custom Hook (`src/hooks/useUserSettings.ts`)
Đã cập nhật để phù hợp với BE structure:

```typescript
export const useUserSettings = (): UseUserSettingsReturn => {
  // States: loading, error, message
  // Profile data management
  // Notification settings management (mapped to BE keys)
  // Actions: updateProfile, updateAvatar, updateNotificationSettings
}
```

## Mapping giữa FE và BE

### Notification Settings Mapping:
```typescript
// FE format
{
  emailNotifications: boolean,
  pushNotifications: boolean,
  messageNotifications: boolean,
  groupNotifications: boolean
}

// BE format (key-value pairs)
[
  { key: "profile.email", value: "true", privacy_level: "private" },
  { key: "profile.phone", value: "true", privacy_level: "private" },
  { key: "profile.friend", value: "true", privacy_level: "friends" },
  { key: "profile.group", value: "true", privacy_level: "friends" }
]
```

### Helper Functions:
```typescript
// Convert FE settings to BE format
const beSettings = convertNotificationSettingsToBE(feSettings);

// Convert BE settings to FE format
const feSettings = convertBESettingsToFE(beSettings);
```

## Cách sử dụng

### 1. Trong Component
```typescript
import { useUserSettings } from '../hooks/useUserSettings';

const MyComponent = () => {
  const {
    loading,
    error,
    message,
    profileData,
    notificationSettings,
    updateProfile,
    updateAvatar,
    updateNotificationSettings,
    loadSettings
  } = useUserSettings();

  // Sử dụng các functions
  const handleUpdateProfile = async () => {
    try {
      await updateProfile({
        username: 'newUsername',
        fullName: 'New Full Name',
        bio: 'New bio'
      });
    } catch (error) {
      console.error('Update failed:', error);
    }
  };
};
```

### 2. Trong SettingsPopup
```typescript
const SettingsPopup = ({ isOpen, onClose }) => {
  const { 
    user, 
    updateProfile, 
    updateAvatar, 
    updateNotificationSettings,
    getUserSettings 
  } = useAuth();

  // Load settings khi component mount
  useEffect(() => {
    if (isOpen && user?._id) {
      loadUserSettings();
    }
  }, [isOpen, user]);
};
```

## Backend API Requirements

BE đã có sẵn các endpoints sau:

### 1. Get User Settings
```
GET /user-settings/:userId
Response: UserSetting[]
```

### 2. Get User Setting by Key
```
GET /user-settings/:userId/:key
Response: UserSetting
```

### 3. Update User Setting
```
PUT /user-settings/:userId
Body: {
  key: string,
  value: string,
  privacy_level?: string,
  custom_group?: any
}
Response: UserSetting
```

## Response Format

BE responses có format:
```typescript
{
  _id: string,
  user_id: string,
  key: string,
  value: string,
  privacy_level: string,
  custom_group?: any,
  created_at: string,
  updated_at: string
}
```

## Error Handling

Frontend đã được cấu hình để handle các loại error:
- Network errors
- Validation errors
- Server errors
- Authentication errors

## Testing

Để test integration:

1. Start Backend server với user-settings routes
2. Start Frontend development server
3. Login vào application
4. Navigate đến Profile page
5. Click "Settings" button
6. Test các chức năng:
   - Update profile information
   - Upload avatar
   - Change notification settings

## Lưu ý quan trọng

1. **Authentication**: Tất cả API calls đều cần authentication token
2. **Key-Value Structure**: BE sử dụng key-value pairs thay vì nested objects
3. **Privacy Levels**: Mỗi setting có privacy_level riêng
4. **Conversion**: FE cần convert giữa FE format và BE format
5. **User ID**: Tất cả API calls cần userId parameter

## Troubleshooting

### Common Issues:

1. **CORS Error**: Đảm bảo Backend có CORS configuration cho Frontend domain
2. **Authentication Error**: Kiểm tra token format và expiration
3. **Key Validation Error**: Kiểm tra key có trong enum của BE model
4. **Conversion Error**: Kiểm tra helper functions convert data đúng format

### Debug Steps:

1. Check browser Network tab
2. Check browser Console
3. Check Backend logs
4. Verify API endpoints và parameters
5. Test với Postman/Insomnia 