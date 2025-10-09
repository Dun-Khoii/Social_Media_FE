import { useEffect, useState } from "react";
import { createPortal } from "react-dom"; // Thêm import
import { useAuth } from "../../contexts/AuthContext";
import { enableTwoFA, generateTwoFASecret } from "../../api";
import { toast } from "react-toastify";
import { motion } from "framer-motion";

const TwoFactorEnable = () => {
  const [qr, setQr] = useState("");
  const [otp, setOtp] = useState("");
  const { show2FAModal, setShow2FAModal } = useAuth();
  const { user, updateUser } = useAuth();
  useEffect(() => {
    const generateQr = async () => {
      if (show2FAModal) {
        try {
          const response = await generateTwoFASecret();
          setQr(response.data.qr);
        } catch (error) {
          console.error("Error generating 2FA secret:", error);
        }
      }
    };
    generateQr();
  }, [show2FAModal]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await enableTwoFA(otp);
      if (res.status === 200) {
        toast.success("Xác thực thành công!");
        setOtp("");
        setShow2FAModal(false);
        updateUser({ ...user, twoFAEnabled: true });
      } else {
        toast.error("Xác thực thất bại, vui lòng thử lại.");
      }
    } catch (error) {
      console.error("2FA verification error:", error);
      toast.error("Có lỗi xảy ra, vui lòng thử lại.");
    }
  };

  // Render modal using Portal to document.body
  if (!show2FAModal) return null;

  const modalContent = (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] flex items-center justify-center"
    >
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={() => setShow2FAModal(false)}
      />

      {/* Modal */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="relative w-full max-w-md mx-4 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={() => setShow2FAModal(false)}
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 text-2xl transition-colors"
        >
          ×
        </button>

        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          Bật Xác Thực Hai Yếu Tố (2FA)
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
          Quét mã QR bằng Google Authenticator và nhập mã OTP để xác nhận.
        </p>

        <div className="flex justify-center">
          {qr && (
            <img
              src={qr}
              loading="lazy"
              alt="QR Code"
              className="w-48 my-4 rounded-lg shadow"
            />
          )}
        </div>

        <form onSubmit={handleVerify} className="space-y-4">
          <input
            autoFocus
            type="text"
            placeholder="Nhập mã OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            required
            className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          />
          <button
            type="submit"
            className="w-full py-3 px-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-lg font-medium transition-all duration-200 hover:shadow-lg"
          >
            Xác nhận
          </button>
        </form>
      </motion.div>
    </motion.div>
  );

  return createPortal(modalContent, document.body);
};

export default TwoFactorEnable;
