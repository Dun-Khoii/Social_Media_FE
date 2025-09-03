import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { UserSetting, UpdateUserSettingData } from '../api/types';
import { getSettingPrivacy, PrivacySetting, } from '../api';
import {  updateMultiPrivacySettings } from "../api/userSettings";

export const useUserSettings = () => {
  const { user } = useAuth();
  const [settings, setSettings] = useState<UserSetting[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  
  // Hàm lấy cài đặt quyền riêng tư của người dùng
  
  //load settings
  const loadSettings = useCallback(async () => {
    if (!user?._id) return;

    try {
      setLoading(true);
      setError(null);
      const response = await getSettingPrivacy();
      setSettings(response.data.data);
    } catch (err) {
      setError('Không thể tải cài đặt người dùng');
    } finally {
      setLoading(false);
    }
  }, [user?._id]);

  // Hàm update
  interface SavePrivacySettingsParams {
    key: string;
    value: string;
  }

  const savePrivacySettings = async (settings: SavePrivacySettingsParams[]): Promise<void> => {
    try {
      await updateMultiPrivacySettings(settings);
      setSettings(settings as UserSetting[]); // update state local
    } catch (err: any) {
      setError(err.response?.data?.message || "Lỗi cập nhật");
    }
  };


  const getSettingValue = useCallback((key: string) => {
    return settings.find(s => s.key === key)?.value || '';
  }, [settings]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  return {
    settings,
    loading,
    saving,
    error,
    loadSettings,
    getSettingValue,
    updateMultiPrivacySettings,
    savePrivacySettings,
  };
}; 