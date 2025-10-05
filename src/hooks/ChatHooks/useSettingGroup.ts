import { useState } from "react";

export const useSettingGroup = () => {
  const [showSettingsGroup, setShowSettingsGroup] = useState(false);

  const handleOpenSettingsGroup = () => {
    setShowSettingsGroup(true);
  };

  const handleCloseSettingsGroup = () => {
    setShowSettingsGroup(false);
  };

  return {
    showSettingsGroup,
    handleOpenSettingsGroup,
    handleCloseSettingsGroup,
  };
};
