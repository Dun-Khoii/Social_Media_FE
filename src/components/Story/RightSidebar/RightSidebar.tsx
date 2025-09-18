
import ReactionsList from "./ReactionsList";
import QuickReact from "./QuickReact";
import ViewersList from "./ViewersList";

const RightSidebar = ({
  currentStory,
  isViewingOwnStory,
  showAnalytics,
  setShowAnalytics,
  viewers,
  reactions,
  handleReaction,
}: any) => {
  return (
    <div className="hidden lg:block w-80 bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700">
      <div className="p-4 h-full flex flex-col">
        {isViewingOwnStory ? (
          <>
            {/* Tabs */}
            <div className="flex space-x-1 mb-4">
              <button
                onClick={() => setShowAnalytics(false)}
                className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  !showAnalytics
                    ? "bg-blue-500 text-white"
                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                }`}
              >
                Viewers ({currentStory.views})
              </button>
              <button
                onClick={() => setShowAnalytics(true)}
                className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  showAnalytics
                    ? "bg-blue-500 text-white"
                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                }`}
              >
                Reactions
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto">
              {!showAnalytics ? (
                <ViewersList viewers={viewers} />
              ) : (
                <ReactionsList reactions={currentStory.reactions} />
              )}
            </div>
          </>
        ) : (
          <QuickReact reactions={reactions} handleReaction={handleReaction} />
        )}
      </div>
    </div>
  );
};
export default RightSidebar;
