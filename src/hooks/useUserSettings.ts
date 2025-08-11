import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { UserSetting, UpdateUserSettingData } from '../api/types';

export const useUserSettings = () => {
  const { user, getUserSettings, updateUserSetting } = useAuth();
  const [settings, setSettings] = useState<UserSetting[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSettings = useCallback(async () => {
    if (!user?._id) return;
    
    try {
      setLoading(true);
      setError(null);
      const response = await getUserSettings(user._id);
      setSettings(response.data);
    } catch (err) {
      console.error('Lỗi khi tải cài đặt:', err);
      setError('Không thể tải cài đặt người dùng');
    } finally {
      setLoading(false);
    }
  }, [user?._id, getUserSettings]);

  const updateSetting = useCallback(async (key: string, value: string, privacy_level: string) => {
    if (!user?._id) return;

    try {
      setSaving(true);
      setError(null);
      
      const updateData: UpdateUserSettingData = {
        key,
        value,
        privacy_level: privacy_level as any
      };

      await updateUserSetting(user._id, updateData);
      
      // Cập nhật local state
      setSettings(prev => prev.map(setting => 
        setting.key === key 
          ? { ...setting, value, privacy_level: privacy_level as any }
          : setting
      ));

      return true;
    } catch (err) {
      console.error('Lỗi khi cập nhật cài đặt:', err);
      setError('Không thể cập nhật cài đặt');
      return false;
    } finally {
      setSaving(false);
    }
  }, [user?._id, updateUserSetting]);

  const getSettingValue = useCallback((key: string) => {
    return settings.find(s => s.key === key)?.value || '';
  }, [settings]);

  const getSettingPrivacy = useCallback((key: string) => {
    return settings.find(s => s.key === key)?.privacy_level || 'private';
  }, [settings]);

  const getSettingLabel = useCallback((key: string) => {
    const labels: { [key: string]: string } = {
      'profile.email': 'Hiển thị email',
      'profile.phone': 'Hiển thị số điện thoại',
      'profile.friend': 'Hiển thị danh sách bạn bè',
      'profile.group': 'Hiển thị nhóm đã tham gia',
      'ui.theme': 'Giao diện'
    };
    return labels[key] || key;
  }, []);

  const getSettingDescription = useCallback((key: string) => {
    const descriptions: { [key: string]: string } = {
      'profile.email': 'Cho phép người khác xem địa chỉ email của bạn',
      'profile.phone': 'Cho phép người khác xem số điện thoại của bạn',
      'profile.friend': 'Cho phép người khác xem danh sách bạn bè của bạn',
      'profile.group': 'Cho phép người khác xem các nhóm bạn đã tham gia',
      'ui.theme': 'Chọn giao diện sáng hoặc tối'
    };
    return descriptions[key] || '';
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  return {
    settings,
    loading,
    saving,
    error,
    loadSettings,
    updateSetting,
    getSettingValue,
    getSettingPrivacy,
    getSettingLabel,
    getSettingDescription
  };
}; 