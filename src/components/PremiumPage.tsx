import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft,
  Crown,
  Star,
  Zap,
  Eye,
  Palette,
  TrendingUp,
  Check,
  X,
  Sparkles,
  Users,
  BarChart3,
  Shield,
  Heart,
  MessageCircle,
  Share2,
  Play
} from 'lucide-react';
import { motion } from 'framer-motion';
// import DefaultAvatar from './DefaultAvatar'; // Đã xoá
import { useTheme } from '../contexts/ThemeContext';

const PremiumPage: React.FC = () => {
  const { isDark } = useTheme();
  const navigate = useNavigate();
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
      limitations: [
        'No promoted posts',
        'Limited visibility',
        'Basic profile only',
        'Ads in feed',
        'Standard support'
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
        'Ad-free experience',
        'Advanced messaging',
        'Custom themes'
      ],
      limitations: [],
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
        'Early feature access',
        'Unlimited promoted posts',
        'Custom verification badge'
      ],
      limitations: [],
      color: 'from-yellow-400 to-orange-500',
      popular: false
    }
  ];

  const comparisonFeatures = [
    { name: 'Basic Posts', free: true, premium: true, pro: true },
    { name: 'Promoted Posts', free: false, premium: '5/month', pro: 'Unlimited' },
    { name: 'Custom Profile Colors', free: false, premium: true, pro: true },
    { name: 'Premium Badge', free: false, premium: true, pro: true },
    { name: 'Analytics Dashboard', free: false, premium: 'Basic', pro: 'Advanced' },
    { name: 'Priority Support', free: false, premium: true, pro: true },
    { name: 'Ad-free Experience', free: false, premium: true, pro: true },
    { name: 'API Access', free: false, premium: false, pro: true },
    { name: 'Custom Branding', free: false, premium: false, pro: true },
    { name: 'Dedicated Manager', free: false, premium: false, pro: true }
  ];

  const testimonials = [
    {
      name: 'Sarah Chen',
      role: 'UX Designer',
      content: 'Premium has completely transformed my reach on Pekoda. My posts get 10x more engagement!',
      avatar: 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop'
    },
    {
      name: 'Mike Rodriguez',
      role: 'Content Creator',
      content: 'The analytics dashboard helps me understand my audience better. Worth every penny!',
      avatar: 'https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop'
    },
    {
      name: 'Emily Davis',
      role: 'Entrepreneur',
      content: 'Custom profile colors and premium badge make my brand stand out. Highly recommend!',
      avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop'
    }
  ];

  const renderFeatureValue = (value: any) => {
    if (value === true) {
      return <Check className="w-5 h-5 text-green-500 mx-auto" />;
    } else if (value === false) {
      return <X className="w-5 h-5 text-red-500 mx-auto" />;
    } else {
      return <span className="text-sm text-gray-700 dark:text-gray-300">{value}</span>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 lg:px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => navigate('/home')}
              className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                <Crown className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white font-poppins">
                Premium Plans
              </h1>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4 lg:p-6">
        {/* Hero Section */}
        <div className="relative overflow-hidden rounded-3xl mb-12">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500"></div>
          <div className="relative p-12 text-center text-white">
            <div className="absolute top-8 left-8 text-white/20">
              <Sparkles className="w-12 h-12 animate-pulse" />
            </div>
            <div className="absolute bottom-8 right-8 text-white/20">
              <Star className="w-10 h-10 animate-pulse delay-1000" />
            </div>
            <div className="absolute top-12 right-12 text-white/20">
              <Crown className="w-8 h-8 animate-pulse delay-500" />
            </div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-4xl mx-auto"
            >
              <h1 className="text-4xl md:text-6xl font-bold mb-6 font-poppins">
                Unlock Your Full Potential
              </h1>
              <p className="text-xl md:text-2xl text-white/90 mb-8 leading-relaxed">
                Join thousands of creators who have upgraded to Premium and transformed their Pekoda experience
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button className="bg-white text-purple-600 px-8 py-4 rounded-xl font-bold text-lg hover:shadow-lg transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-2">
                  <Crown className="w-6 h-6" />
                  <span>Try 7 Days Free</span>
                </button>
                <button className="bg-white/20 backdrop-blur-sm text-white px-8 py-4 rounded-xl font-medium text-lg hover:bg-white/30 transition-colors border border-white/30">
                  Watch Demo
                </button>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Benefits Preview */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white text-center mb-8 font-poppins">
            See the Difference Premium Makes
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Free Post Example */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="text-center mb-4">
                <span className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 px-4 py-2 rounded-full text-sm font-medium">
                  Free Account
                </span>
              </div>
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <img src="/public/default-avatar.png" alt="Regular User" className="rounded-full w-12 h-12 object-cover bg-gray-300" />
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">Regular User</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">2 hours ago</p>
                  </div>
                </div>
                <p className="text-gray-900 dark:text-white">Check out my latest project! Really excited about this design.</p>
                <img 
                  src="https://images.pexels.com/photos/1366919/pexels-photo-1366919.jpeg?auto=compress&cs=tinysrgb&w=400" 
                  alt="Regular post"
                  className="w-full h-48 object-cover rounded-xl"
                />
                <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
                  <div className="flex items-center space-x-4">
                    <span className="flex items-center space-x-1">
                      <Heart className="w-4 h-4" />
                      <span>23</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <MessageCircle className="w-4 h-4" />
                      <span>5</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Share2 className="w-4 h-4" />
                      <span>2</span>
                    </span>
                  </div>
                  <span className="flex items-center space-x-1">
                    <Eye className="w-4 h-4" />
                    <span>156</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Premium Post Example */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border-2 border-gradient-to-r from-purple-500 to-pink-500 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20">
              <div className="text-center mb-4">
                <span className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-full text-sm font-bold">
                  🌟 Premium Account
                </span>
              </div>
              <div className="flex items-center justify-between mb-4 p-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl -mx-6 -mt-6 mb-6">
                <div className="flex items-center space-x-2">
                  <Zap className="w-4 h-4 text-yellow-300" />
                  <span className="text-white text-sm font-bold">🚀 Promoted Post</span>
                </div>
                <div className="text-white text-xs bg-white/20 px-2 py-1 rounded-full">
                  Advertisement
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <img src="/public/default-avatar.png" alt="Premium User" className="rounded-full w-12 h-12 object-cover bg-gray-300" />
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                      <Crown className="w-3 h-3 text-white" />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="font-semibold text-gray-900 dark:text-white">Premium User</h3>
                      <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-2 py-1 rounded-full text-xs font-bold flex items-center space-x-1">
                        <Crown className="w-3 h-3" />
                        <span>PRO</span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">2 hours ago</p>
                  </div>
                </div>
                <p className="text-gray-900 dark:text-white font-medium">🚀 PROMOTED: Check out my latest project! Really excited about this design. Join my premium community for exclusive content!</p>
                <img 
                  src="https://images.pexels.com/photos/1366957/pexels-photo-1366957.jpeg?auto=compress&cs=tinysrgb&w=400" 
                  alt="Premium post"
                  className="w-full h-48 object-cover rounded-xl"
                />
                <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
                  <div className="flex items-center space-x-4">
                    <span className="flex items-center space-x-1">
                      <Heart className="w-4 h-4" />
                      <span>1,247</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <MessageCircle className="w-4 h-4" />
                      <span>89</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Share2 className="w-4 h-4" />
                      <span>156</span>
                    </span>
                  </div>
                  <span className="flex items-center space-x-1">
                    <Eye className="w-4 h-4" />
                    <span>12,456</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Pricing Plans */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white text-center mb-8 font-poppins">
            Choose Your Plan
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {plans.map((plan) => (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: plan.id === 'free' ? 0 : plan.id === 'premium' ? 0.1 : 0.2 }}
                className={`relative p-8 rounded-2xl border-2 transition-all duration-200 cursor-pointer hover:scale-105 ${
                  selectedPlan === plan.id
                    ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                } ${plan.popular ? 'ring-2 ring-purple-500 ring-offset-4 dark:ring-offset-gray-900' : ''}`}
                onClick={() => setSelectedPlan(plan.id)}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-2 rounded-full text-sm font-bold shadow-lg">
                      Most Popular
                    </span>
                  </div>
                )}
                
                <div className="text-center mb-8">
                  <div className={`w-20 h-20 bg-gradient-to-r ${plan.color} rounded-2xl mx-auto mb-6 flex items-center justify-center`}>
                    {plan.id === 'free' && <Users className="w-10 h-10 text-white" />}
                    {plan.id === 'premium' && <Crown className="w-10 h-10 text-white" />}
                    {plan.id === 'pro' && <Star className="w-10 h-10 text-white" />}
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white font-poppins mb-2">{plan.name}</h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">{plan.description}</p>
                  <div className="mb-6">
                    <span className="text-4xl font-bold text-gray-900 dark:text-white">{plan.price}</span>
                    <span className="text-gray-500 dark:text-gray-400">/{plan.period}</span>
                  </div>
                </div>

                <div className="space-y-4 mb-8">
                  {plan.features.map((feature, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                      <span className="text-gray-700 dark:text-gray-300">{feature}</span>
                    </div>
                  ))}
                  {plan.limitations.map((limitation, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <X className="w-5 h-5 text-red-500 flex-shrink-0" />
                      <span className="text-gray-500 dark:text-gray-400">{limitation}</span>
                    </div>
                  ))}
                </div>

                <button className={`w-full py-4 rounded-xl font-bold transition-all duration-200 hover:scale-105 ${
                  plan.id === 'free'
                    ? 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                    : 'bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:shadow-lg'
                }`}>
                  {plan.id === 'free' ? 'Current Plan' : 'Upgrade Now'}
                </button>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Comparison Table */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white text-center mb-8 font-poppins">
            Feature Comparison
          </h2>
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white">Features</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900 dark:text-white">Free</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-white bg-gradient-to-r from-purple-500 to-pink-500">Premium</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-gray-900 dark:text-white">Pro</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {comparisonFeatures.map((feature, index) => (
                    <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">{feature.name}</td>
                      <td className="px-6 py-4 text-center">{renderFeatureValue(feature.free)}</td>
                      <td className="px-6 py-4 text-center bg-purple-50 dark:bg-purple-900/20">{renderFeatureValue(feature.premium)}</td>
                      <td className="px-6 py-4 text-center">{renderFeatureValue(feature.pro)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Testimonials */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white text-center mb-8 font-poppins">
            What Our Premium Users Say
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                <div className="flex items-center space-x-3 mb-4">
                  <img 
                    src={testimonial.avatar} 
                    alt={testimonial.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white">{testimonial.name}</h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{testimonial.role}</p>
                  </div>
                </div>
                <p className="text-gray-700 dark:text-gray-300 italic">"{testimonial.content}"</p>
                <div className="flex items-center space-x-1 mt-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Final CTA */}
        <div className="text-center">
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-3xl p-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4 font-poppins">
              Ready to Transform Your Pekoda Experience?
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400 mb-8 max-w-2xl mx-auto">
              Join thousands of creators who have already upgraded and are seeing incredible results
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-10 py-4 rounded-xl font-bold text-lg hover:shadow-lg transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-2">
                <Crown className="w-6 h-6" />
                <span>Start 7-Day Free Trial</span>
              </button>
              <button className="bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-10 py-4 rounded-xl font-medium text-lg border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors">
                Contact Sales
              </button>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-6">
              No credit card required • Cancel anytime • 30-day money-back guarantee
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PremiumPage;