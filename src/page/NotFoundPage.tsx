import { useNavigate } from "react-router-dom";

export default function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center text-white bg-gradient-to-br from-[#431c66] to-[#a83279]">
      <h1 className="text-6xl font-bold mb-4">404</h1>
      <p className="text-xl mb-6">Not found.</p>
      <button
        onClick={() => navigate("/")}
        className="px-6 py-3 bg-white text-[#431c66] rounded-xl font-semibold hover:scale-105 transition-all"
      >
        Go back to home
      </button>
    </div>
  );
}
