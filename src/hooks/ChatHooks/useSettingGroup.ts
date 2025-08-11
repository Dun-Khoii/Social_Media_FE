import { useState } from "react";

export const useSettingGroup = () => {
  const [showSettingsGroup, setShowSettingsGroup] = useState(false);

  const handleOpenSettingsGroup = () => {
    console.log("Opening settings group");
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
