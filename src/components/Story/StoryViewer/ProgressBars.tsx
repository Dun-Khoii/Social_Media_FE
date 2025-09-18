interface ProgressBarsProps {
  stories: { _id: string }[];
  selectedStoryId: string | null;
  progress: number;
}

const ProgressBars = ({
  stories,
  selectedStoryId,
  progress,
}: ProgressBarsProps) => {
  console.log("Rendering ProgressBars");
  console.log("Stories:", stories);
  console.log("Selected Story ID:", selectedStoryId);
  console.log("Progress:", progress);

  return (
    <div className="absolute top-4 left-4 right-4 z-20">
      <div className="flex space-x-1">
        {stories.map((story, index) => {
          const isSeen = selectedStoryId
            ? stories.findIndex((s) => s._id === selectedStoryId) > index
            : false;

          const isCurrent = story._id === selectedStoryId;

          return (
            <div
              key={story._id}
              className="flex-1 h-1 bg-white/30 rounded-full overflow-hidden"
            >
              <div
                className="h-full bg-white transition-all duration-300"
                style={{
                  width: isSeen
                    ? "100%"
                    : isCurrent
                    ? `${Math.min(progress, 100)}%`
                    : "0%",
                }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ProgressBars;
