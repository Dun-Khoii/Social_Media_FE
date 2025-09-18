import SidebarHeader from "./SidebarHeader";
import MyStories from "./MyStories";
import FriendsStories from "./FriendsStories";

const Sidebar = ({
  user,
  stories,
  selectedUserId,
  handleStoryClick,
  navigate,
}) => {
  return (
    <div className="w-80 h-screen bg-white dark:bg-gray-800 text-black dark:text-white flex flex-col p-4 shadow-lg sticky top-0 overflow-hidden">
      <SidebarHeader user={user} />
      <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent relative">
        <MyStories navigate={navigate} />
        <FriendsStories
          stories={stories}
          selectedUserId={selectedUserId}
          handleStoryClick={handleStoryClick}
        />
      </div>
    </div>
  );
};
export default Sidebar;
