import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  UserSetting,
  UpdateUserSettingData,
  UpdateProfileData,
  UpdateAvatarData,
  convertBESettingsToFE,
  convertNotificationSettingsToBE
} from '../api';

interface UseUserSettingsReturn {
  // States
  loading: boolean;
  error: string | null;
  message: string | null;
  
  // Profile data
  profileData: {
    username: string;
    fullName: string;
    email: string;
    phone: string;
    bio: string;
    location: string;
    website: string;
    avatar_url: string;
  };
  
  // Settings data
  notificationSettings: {
    emailNotifications: boolean;
    pushNotifications: boolean;
    messageNotifications: boolean;
    groupNotifications: boolean;
  };
  
  // Actions
  updateProfile: (data: UpdateProfileData) => Promise<void>;
  updateAvatar: (data: UpdateAvatarData) => Promise<void>;
  updateNotificationSettings: (settings: any) => Promise<void>;
  loadSettings: () => Promise<void>;
  clearMessage: () => void;
  clearError: () => void;
}

export const useUserSettings = (): UseUserSettingsReturn => {
  const { 
    user, 
    updateProfile: updateProfileApi, 
    updateAvatar: updateAvatarApi,
    updateNotificationSettings: updateNotificationSettingsApi,
    getUserSettings: getUserSettingsApi
  } = useAuth();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const [profileData, setProfileData] = useState({
    username: user?.username || '',
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    bio: user?.bio || '',
    location: user?.location || '',
    website: user?.website || '',
    avatar_url: user?.avatar_url || '',
  });

  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    pushNotifications: true,
    messageNotifications: true,
    groupNotifications: true,
  });

  // Update profile data when user changes
  useEffect(() => {
    if (user) {
      setProfileData({
        username: user.username || '',
        fullName: user.fullName || '',
        email: user.email || '',
        phone: user.phone || '',
        bio: user.bio || '',
        location: user.location || '',
        website: user.website || '',
        avatar_url: user.avatar_url || '',
      });
    }
  }, [user]);

  const showMessage = (text: string) => {
    setMessage(text);
    setTimeout(() => setMessage(null), 3000);
  };

  const showError = (text: string) => {
    setError(text);
    setTimeout(() => setError(null), 5000);
  };

  const clearMessage = () => setMessage(null);
  const clearError = () => setError(null);

  const loadSettings = async () => {
    if (!user?._id) return;

    setLoading(true);
    try {
      const response = await getUserSettingsApi(user._id);
      if (response.status === 200) {
        const feSettings = convertBESettingsToFE(response.data);
        setNotificationSettings(prev => ({
          ...prev,
          ...feSettings
        }));
      }
    } catch (err) {
      console.error('Error loading user settings:', err);
      showError('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (data: UpdateProfileData) => {
    setLoading(true);
    setError(null);
    
    try {
      await updateProfileApi(data);
      setProfileData(prev => ({ ...prev, ...data }));
      showMessage('Profile updated successfully!');
    } catch (err) {
      console.error('Error updating profile:', err);
      showError('Failed to update profile. Please try again.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateAvatar = async (data: UpdateAvatarData) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await updateAvatarApi(data);
      if (response.status === 200) {
        setProfileData(prev => ({ ...prev, avatar_url: response.data.avatar_url }));
        showMessage('Avatar updated successfully!');
      }
    } catch (err) {
      console.error('Error updating avatar:', err);
      showError('Failed to update avatar. Please try again.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateNotificationSettings = async (settings: any) => {
    setLoading(true);
    setError(null);
    
    try {
      await updateNotificationSettingsApi(user!._id, settings);
      setNotificationSettings(settings);
      showMessage('Notification settings updated!');
    } catch (err) {
      console.error('Error updating notification settings:', err);
      showError('Failed to update notification settings.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    message,
    profileData,
    notificationSettings,
    updateProfile,
    updateAvatar,
    updateNotificationSettings,
    loadSettings,
    clearMessage,
    clearError,
  };
}; 