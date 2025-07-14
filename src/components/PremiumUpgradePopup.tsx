import React, { useState } from 'react';
import { Dialog } from '@headlessui/react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Crown, 
  Star, 
  Zap, 
  Eye, 
  Palette, 
  TrendingUp,
  Check,
  Sparkles,
  Users,
  BarChart3,
  Shield
} from 'lucide-react';

interface PremiumUpgradePopupProps {
  isOpen: boolean;
  onClose: () => void;
}

const PremiumUpgradePopup: React.FC<PremiumUpgradePopupProps> = ({ isOpen, onClose }) => {
  const [selectedPlan, setSelectedPlan] = useState('premium');

  const plans = [
    {
      id: 'free',
      name: 'Free',
      price: '$0',
      period: 'forever',
      description: 'Perfect for getting started',
      features: [
        'Basic posting',
        'Standard profile',
        'Limited reach',
        'Basic messaging',
        'Community access'
      ],
      color: 'from-gray-400 to-gray-600',
      popular: false
    },
    {
      id: 'premium',
      name: 'Premium',
      price: '$9.99',
      period: 'per month',
      description: 'Most popular choice for creators',
      features: [
        'Promoted posts',
        'Increased visibility',
        'Custom profile colors',
        'Premium badge',
        'Analytics dashboard',
        'Priority support',
        'Ad-free experience'
      ],
      color: 'from-purple-500 to-pink-500',
      popular: true
    },
    {
      id: 'pro',
      name: 'Pro',
      price: '$19.99',
      period: 'per month',
      description: 'For serious content creators',
      features: [
        'Everything in Premium',
        'Advanced analytics',
        'Custom branding',
        'API access',
        'White-label options',
        'Dedicated account manager',
        'Early feature access'
      ],
      color: 'from-yellow-400 to-orange-500',
      popular: false
    }
  ];

  const premiumBenefits = [
    {
      icon: Zap,
      title: 'Promoted Posts',
      description: 'Get your content seen by more people with promoted posts'
    },
    {
      icon: TrendingUp,
      title: 'Increased Visibility',
      description: 'Your posts appear higher in feeds and get more engagement'
    },
    {
      icon: Palette,
      title: 'Custom Profile',
      description: 'Customize your profile with unique colors and themes'
    },
    {
      icon: Crown,
      title: 'Premium Badge',
      description: 'Show off your premium status with an exclusive badge'
    },
    {
      icon: BarChart3,
      title: 'Analytics',
      description: 'Track your post performance and audience insights'
    },
    {
      icon: Shield,
      title: 'Priority Support',
      description: 'Get faster response times and dedicated support'
    }
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <Dialog
          as={motion.div}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          open={isOpen}
          onClose={onClose}
          className="relative z-50"
        >
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" />
          
          <div className="fixed inset-0 flex items-center justify-center p-4 overflow-y-auto">
            <Dialog.Panel
              as={motion.div}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-6xl bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 max-h-[95vh] overflow-y-auto my-4"
            >
              {/* Header */}
              <div className="relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500"></div>
                <div className="relative flex items-center justify-between p-6 text-white">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                      <Crown className="w-6 h-6" />
                    </div>
                    <div>
                      <Dialog.Title className="text-2xl font-bold font-poppins">
                        Upgrade to Premium
                      </Dialog.Title>
                      <p className="text-white/80">Unlock the full potential of Pekoda</p>
                    </div>
                  </div>
                  <button
                    onClick={onClose}
                    className="p-2 text-white/80 hover:text-white hover:bg-white/20 rounded-lg transition-colors"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
                
                {/* Decorative elements */}
                <div className="absolute top-4 right-20 text-white/20">
                  <Sparkles className="w-8 h-8 animate-pulse" />
                </div>
                <div className="absolute bottom-4 left-20 text-white/20">
                  <Star className="w-6 h-6 animate-pulse delay-1000" />
                </div>
              </div>

              <div className="p-6">
                {/* Benefits Section */}
                <div className="mb-8">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6 text-center font-poppins">
                    Why Choose Premium?
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {premiumBenefits.map((benefit, index) => (
                      <div key={index} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors">
                        <div className="flex items-start space-x-3">
                          <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center flex-shrink-0">
                            <benefit.icon className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-900 dark:text-white text-sm">{benefit.title}</h4>
                            <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{benefit.description}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Pricing Plans */}
                <div className="mb-8">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6 text-center font-poppins">
                    Choose Your Plan
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {plans.map((plan) => (
                      <div
                        key={plan.id}
                        className={`relative p-6 rounded-2xl border-2 transition-all duration-200 cursor-pointer hover:scale-105 ${
                          selectedPlan === plan.id
                            ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20'
                            : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                        } ${plan.popular ? 'ring-2 ring-purple-500 ring-offset-2 dark:ring-offset-gray-800' : ''}`}
                        onClick={() => setSelectedPlan(plan.id)}
                      >
                        {plan.popular && (
                          <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                            <span className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-1 rounded-full text-sm font-bold">
                              Most Popular
                            </span>
                          </div>
                        )}
                        
                        <div className="text-center mb-6">
                          <div className={`w-16 h-16 bg-gradient-to-r ${plan.color} rounded-2xl mx-auto mb-4 flex items-center justify-center`}>
                            {plan.id === 'free' && <Users className="w-8 h-8 text-white" />}
                            {plan.id === 'premium' && <Crown className="w-8 h-8 text-white" />}
                            {plan.id === 'pro' && <Star className="w-8 h-8 text-white" />}
                          </div>
                          <h4 className="text-xl font-bold text-gray-900 dark:text-white font-poppins">{plan.name}</h4>
                          <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">{plan.description}</p>
                          <div className="mb-4">
                            <span className="text-3xl font-bold text-gray-900 dark:text-white">{plan.price}</span>
                            <span className="text-gray-500 dark:text-gray-400 text-sm">/{plan.period}</span>
                          </div>
                        </div>

                        <div className="space-y-3">
                          {plan.features.map((feature, index) => (
                            <div key={index} className="flex items-center space-x-3">
                              <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                              <span className="text-sm text-gray-700 dark:text-gray-300">{feature}</span>
                            </div>
                          ))}
                        </div>

                        {selectedPlan === plan.id && (
                          <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-2xl pointer-events-none"></div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* CTA Section */}
                <div className="text-center">
                  <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-2xl p-6 mb-6">
                    <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-2 font-poppins">
                      Ready to upgrade your Pekoda experience?
                    </h4>
                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                      Join thousands of creators who have already upgraded to Premium
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3 justify-center">
                      <button className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-8 py-3 rounded-xl font-bold hover:shadow-lg transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-2">
                        <Crown className="w-5 h-5" />
                        <span>Upgrade Now</span>
                      </button>
                      <button className="bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-8 py-3 rounded-xl font-medium border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors">
                        Try 7 Days Free
                      </button>
                    </div>
                  </div>
                  
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Cancel anytime • No hidden fees • 30-day money-back guarantee
                  </p>
                </div>
              </div>
            </Dialog.Panel>
          </div>
        </Dialog>
      )}
    </AnimatePresence>
  );
};

export default PremiumUpgradePopup;