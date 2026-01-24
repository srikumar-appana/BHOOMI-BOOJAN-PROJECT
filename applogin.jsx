import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Phone, Lock, ArrowRight, Leaf, RefreshCw, Check, AlertCircle } from 'lucide-react';
import { base44 } from './backendAdapter';
import { supabase } from './supabaseConfig';
import { getTranslation, getBilingualText } from './translations';
import AnimatedBackground from './AnimatedBackground';
import GlassCard from './GlassCard';
import { Input } from './input';
import { Button } from './button';
import { createPageUrl } from './utils';

export default function AppLogin() {
  const navigate = useNavigate();
  const [lang, setLang] = useState('english');
  const [step, setStep] = useState('details'); // details, otp
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    const savedLang = localStorage.getItem('selectedLanguage') || 'english';
    setLang(savedLang);

    // Check for existing Supabase session and restore auth state
    const checkSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (session && !error) {
          // Restore auth state from Supabase session
          const userPhone = session.user?.phone?.replace('+91', '') || '';
          const userName = localStorage.getItem('userName') || '';

          if (userPhone && localStorage.getItem('isLoggedIn') === 'true') {
            // User is already logged in, redirect to role selection
            navigate('/RoleSelection');
          }
        }
      } catch (err) {
        console.error('Session check error:', err);
      }
    };

    checkSession();
  }, [navigate]);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const t = (key) => getBilingualText(lang, key);

  const validateMobile = (num) => /^[6-9]\d{9}$/.test(num);

  const generateOtp = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
  };

  const handleSendOtp = async () => {
    if (!name.trim()) {
      setError(t('enterName'));
      return;
    }
    if (!validateMobile(mobile)) {
      setError(t('enterValidMobile'));
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Send OTP via Supabase Auth
      const { data, error } = await supabase.auth.signInWithOtp({
        phone: `+91${mobile}`,
      });

      if (error) {
        console.error('OTP send error:', error);

        // Dev fallback: If SMS fails and we're in development, provide test OTP
        const isDev = import.meta.env.DEV || import.meta.env.MODE === 'development';
        if (isDev && (error.message?.includes('SMS') || error.message?.includes('Twilio') || error.message?.includes('provider'))) {
          // Generate a test OTP for development
          const testOtp = '123456'; // Standard test OTP
          console.warn('⚠️ SMS provider unavailable. Using dev fallback.');
          console.log('🔐 DEV MODE: Use this OTP code:', testOtp);
          console.log('📱 Phone:', `+91${mobile}`);

          // Store test OTP temporarily for verification
          sessionStorage.setItem('dev_otp', testOtp);
          sessionStorage.setItem('dev_otp_phone', `+91${mobile}`);

          setError('SMS unavailable. Check console for test OTP code.');
          setLoading(false);
          setStep('otp');
          setCountdown(30);
          return;
        }

        setError('Failed to send OTP. Please try again.');
        setLoading(false);
        return;
      }

      console.log('OTP sent to +91' + mobile);

      // Clear any dev OTP from session storage
      sessionStorage.removeItem('dev_otp');
      sessionStorage.removeItem('dev_otp_phone');

      setLoading(false);
      setStep('otp');
      setCountdown(30);
    } catch (err) {
      console.error('OTP error:', err);

      // Dev fallback for unexpected errors
      const isDev = import.meta.env.DEV || import.meta.env.MODE === 'development';
      if (isDev) {
        const testOtp = '123456';
        console.warn('⚠️ Error sending OTP. Using dev fallback.');
        console.log('🔐 DEV MODE: Use this OTP code:', testOtp);
        sessionStorage.setItem('dev_otp', testOtp);
        sessionStorage.setItem('dev_otp_phone', `+91${mobile}`);
        setError('Error occurred. Check console for test OTP code.');
        setLoading(false);
        setStep('otp');
        setCountdown(30);
        return;
      }

      setError('An error occurred. Please try again.');
      setLoading(false);
    }
  };

  const handleOtpChange = (index, value) => {
    if (value.length > 1) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      if (prevInput) prevInput.focus();
    }
  };

  const handleVerifyOtp = async () => {
    const enteredOtp = otp.join('');

    if (enteredOtp.length !== 6) {
      setError(t('invalidOtp'));
      return;
    }

    setLoading(true);
    setError('');

    console.log('[App Login] Starting OTP verification...', {
      mobile: mobile,
      otpLength: enteredOtp.length,
      isDev: import.meta.env.DEV
    });

    try {
      // Check if we're using dev fallback OTP
      const devOtp = sessionStorage.getItem('dev_otp');
      const devOtpPhone = sessionStorage.getItem('dev_otp_phone');
      const isDev = import.meta.env.DEV || import.meta.env.MODE === 'development';

      console.log('[App Login] Dev mode check:', {
        isDev,
        devOtp,
        devOtpPhone,
        expectedPhone: `+91${mobile}`,
        enteredOtp
      });

      // If using dev fallback, verify locally
      if (isDev && devOtp && devOtpPhone === `+91${mobile}` && enteredOtp === devOtp) {
        console.log('✅ Dev OTP verified successfully');

        // Create a mock session for dev mode
        // Note: This won't work with Supabase RLS, but allows UI flow to continue
        const mockSession = {
          user: {
            id: `dev-${Date.now()}`,
            phone: `+91${mobile}`,
            created_at: new Date().toISOString()
          },
          access_token: 'dev-token',
          refresh_token: 'dev-refresh'
        };

        // Store session data
        localStorage.setItem('supabase_session', JSON.stringify(mockSession));

        // Create or update user profile
        // Real async handling with error handling
        try {
          console.log('[App Login] Creating/updating user profile in dev mode...');
          const existingUsers = await base44.entities.AppUser.filter({ mobile: mobile });
          if (existingUsers.length === 0) {
            await base44.entities.AppUser.create({
              name: name,
              mobile: mobile,
              language: lang
            });
            console.log('[App Login] User profile created');
          } else {
            await base44.entities.AppUser.update(existingUsers[0].id, {
              name: name,
              language: lang
            });
            console.log('[App Login] User profile updated');
          }
        } catch (profileError) {
          // Log error but don't block auth flow
          console.error('[App Login] Error creating/updating profile (dev mode):', profileError);
          // Fail gracefully: Continue with auth even if profile update fails
        }

        // Store user session (matching mock auth storage location)
        localStorage.setItem('userMobile', mobile);
        localStorage.setItem('userName', name);
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('authMethod', 'dev-fallback');

        console.log('[App Login] ✅ All auth data stored, navigating to /RoleSelection');

        // Clear dev OTP
        sessionStorage.removeItem('dev_otp');
        sessionStorage.removeItem('dev_otp_phone');

        setLoading(false);

        // Force navigation
        console.log('[App Login] Calling navigate("/RoleSelection")');
        navigate('/RoleSelection');
        return;
      }

      // Normal Supabase OTP verification
      console.log('[App Login] Attempting Supabase OTP verification...');
      const { data, error } = await supabase.auth.verifyOtp({
        phone: `+91${mobile}`,
        token: enteredOtp,
        type: 'sms'
      });

      if (error) {
        console.error('[App Login] ❌ OTP verification error:', error);
        console.error('[App Login] Error details:', {
          message: error.message,
          status: error.status,
          code: error.code
        });
        setError(t('invalidOtp'));
        setLoading(false);
        return;
      }

      console.log('[App Login] ✅ OTP verified successfully', data);

      // Store Supabase session data
      if (data.session) {
        console.log('[App Login] Storing Supabase session...');
        localStorage.setItem('supabase_session', JSON.stringify({
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
          expires_at: data.session.expires_at,
          user: {
            id: data.session.user.id,
            phone: data.session.user.phone
          }
        }));
      }

      // Create or update user profile
      // Real async handling with error handling
      try {
        console.log('[App Login] Creating/updating user profile...');
        const existingUsers = await base44.entities.AppUser.filter({ mobile: mobile });

        if (existingUsers.length === 0) {
          await base44.entities.AppUser.create({
            name: name,
            mobile: mobile,
            language: lang
          });
          console.log('[App Login] User profile created');
        } else {
          await base44.entities.AppUser.update(existingUsers[0].id, {
            name: name,
            language: lang
          });
          console.log('[App Login] User profile updated');
        }
      } catch (profileError) {
        // Log error but don't block auth flow
        console.error('[App Login] Error creating/updating profile:', profileError);
        // Fail gracefully: Continue with auth even if profile update fails
        // Profile can be updated later
      }

      // Store user session (matching mock auth storage location)
      localStorage.setItem('userMobile', mobile);
      localStorage.setItem('userName', name);
      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('authMethod', 'supabase');

      console.log('[App Login] ✅ All auth data stored, navigating to /RoleSelection');

      setLoading(false);

      // Force navigation
      console.log('[App Login] Calling navigate("/RoleSelection")');
      navigate('/RoleSelection');
    } catch (err) {
      console.error('[App Login] ❌ Verification error:', err);
      console.error('[App Login] Error stack:', err.stack);
      setError('Verification failed. Please try again.');
      setLoading(false);
    }
  };

  const handleResendOtp = () => {
    if (countdown === 0) {
      handleSendOtp();
    }
  };

  return (
    <AnimatedBackground showLeaves={true}>
      <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity }}
            className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 shadow-lg shadow-emerald-500/30 mb-4"
          >
            <Leaf className="w-8 h-8 text-white" />
          </motion.div>

          <h1
            className="text-3xl font-black"
            style={{
              background: 'linear-gradient(135deg, #059669 0%, #0D9488 50%, #047857 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}
          >
            {t('appName')}
          </h1>
        </motion.div>

        <GlassCard className="w-full max-w-md p-8" hover={false}>
          <AnimatePresence mode="wait">
            {step === 'details' ? (
              <motion.div
                key="details"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
              >
                <h2 className="text-2xl font-bold text-gray-800 mb-2">{t('login')}</h2>
                <p className="text-gray-500 mb-6 text-sm">Enter your details to continue</p>

                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">{t('name')}</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <Input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your full name"
                        className="pl-12 h-14 rounded-xl border-gray-200 focus:border-emerald-500 focus:ring-emerald-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">{t('mobile')}</label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <Input
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                        placeholder="10-digit mobile number"
                        className="pl-12 h-14 rounded-xl border-gray-200 focus:border-emerald-500 focus:ring-emerald-500"
                        type="tel"
                      />
                    </div>
                  </div>

                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-2 text-red-500 text-sm bg-red-50 p-3 rounded-xl"
                    >
                      <AlertCircle className="w-4 h-4" />
                      {error}
                    </motion.div>
                  )}

                  <Button
                    onClick={handleSendOtp}
                    disabled={loading}
                    className="w-full h-14 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold text-lg shadow-lg shadow-emerald-500/30"
                  >
                    {loading ? (
                      <RefreshCw className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        {t('sendOtp')}
                        <ArrowRight className="w-5 h-5 ml-2" />
                      </>
                    )}
                  </Button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="otp"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <h2 className="text-2xl font-bold text-gray-800 mb-2">{t('enterOtp')}</h2>
                <p className="text-gray-500 mb-6 text-sm">OTP sent to +91 {mobile}</p>

                <div className="flex justify-center gap-2 mb-6">
                  {otp.map((digit, index) => (
                    <motion.input
                      key={index}
                      id={`otp-${index}`}
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: index * 0.05 }}
                      type="text"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(index, e)}
                      className="w-12 h-14 text-center text-2xl font-bold border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                    />
                  ))}
                </div>

                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-2 text-red-500 text-sm bg-red-50 p-3 rounded-xl mb-4"
                  >
                    <AlertCircle className="w-4 h-4" />
                    {error}
                  </motion.div>
                )}

                <Button
                  onClick={handleVerifyOtp}
                  disabled={loading || otp.join('').length !== 6}
                  className="w-full h-14 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold text-lg shadow-lg shadow-emerald-500/30 mb-4"
                >
                  {loading ? (
                    <RefreshCw className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      {t('verify')}
                      <Check className="w-5 h-5 ml-2" />
                    </>
                  )}
                </Button>

                <button
                  onClick={handleResendOtp}
                  disabled={countdown > 0}
                  className={`w-full text-center text-sm ${countdown > 0 ? 'text-gray-400' : 'text-emerald-600 hover:text-emerald-700'}`}
                >
                  {countdown > 0 ? `${t('resendOtp')} (${countdown}s)` : t('resendOtp')}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </GlassCard>

        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => navigate('/LanguageSelection')}
          className="mt-6 text-emerald-600 text-sm hover:text-emerald-700 underline underline-offset-4"
        >
          Change Language / भाषा बदलें
        </motion.button>
      </div>
    </AnimatedBackground>
  );
}
