import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { verifyPaymentSuccess } from "../api/payment";

const PaymentResultPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);

  const orderId = searchParams.get("order_id");
  const method = searchParams.get("method");

  useEffect(() => {
    const handleMoMoResult = async () => {
      if (!orderId || method !== 'momo') {
        navigate('/ads/payment/cancel');
        return;
      }

      try {
        const response = await verifyPaymentSuccess(undefined, orderId, 'momo');
        
        if (response.data?.success && response.data?.data) {
          const paymentStatus = response.data.data.payment_status;
          
          switch(paymentStatus) {
            case 'paid':
              navigate(`/ads/payment/success?order_id=${orderId}&method=momo`);
              break;
            case 'canceled':
            case 'failed':
              navigate(`/ads/payment/cancel?ads_id=${response.data.data.ads?._id}&method=momo`);
              break;
            default:
              navigate('/ads/payment/cancel');
          }
        } else {
          navigate('/ads/payment/cancel');
        }
      } catch (error) {
        console.error("Payment verification error:", error);
        navigate('/ads/payment/cancel');
      }
    };

    handleMoMoResult();
  }, [orderId, method, navigate]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
        <p className="text-gray-600 dark:text-gray-400">
          Processing your MoMo payment result...
        </p>
      </div>
    </div>
  );
};

export default PaymentResultPage;