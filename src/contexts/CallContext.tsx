import { createContext, ReactNode, useContext } from "react";
import { useCallNotification } from "../hooks/useCallNotification";

type CallContextType = ReturnType<typeof useCallNotification>;

const CallContext = createContext<CallContextType | undefined>(undefined);

export const CallProvider = ({ children }: { children: ReactNode }) => {
  const callNotification = useCallNotification();

  const contextValue = { ...callNotification };

  return <CallContext.Provider value={contextValue}>{children}</CallContext.Provider>;
};

export const useCallContext = (): CallContextType => {
  const context = useContext(CallContext);
  if (!context) {
    throw new Error("useCallContext must be used within CallProvider");
  }
  return context;
};
