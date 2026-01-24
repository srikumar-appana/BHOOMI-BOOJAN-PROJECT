import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, Truck, Search, Leaf, LogOut, User } from 'lucide-react';
import { getBilingualText } from './translations';
import AnimatedBackground from './AnimatedBackground';
import GlassCard from './GlassCard';
import { createPageUrl } from './utils';

export default function RoleSelection() {
    const navigate = useNavigate();
    const [lang, setLang] = useState('english');
    const [userName, setUserName] = useState('');

    useEffect(() => {
        const savedLang = localStorage.getItem('selectedLanguage') || 'english';
        const name = localStorage.getItem('userName') || 'User';
        setLang(savedLang);
        setUserName(name);

        // Check if logged in
        if (!localStorage.getItem('isLoggedIn')) {
            navigate('/LanguageSelection');
        }
    }, [navigate]);

    const t = (key) => getBilingualText(lang, key);

    const roles = [
        {
            id: 'donor',
            icon: Heart,
            title: t('donor'),
            description: t('donorDesc'),
            color: 'from-rose-400 to-pink-600',
            bgColor: 'bg-rose-50',
            iconColor: 'text-rose-500',
            page: 'DonorDashboard'
        },
        {
            id: 'volunteer',
            icon: Truck,
            title: t('volunteer'),
            description: t('volunteerDesc'),
            color: 'from-blue-400 to-indigo-600',
            bgColor: 'bg-blue-50',
            iconColor: 'text-blue-500',
            page: 'VolunteerDashboard'
        },
        {
            id: 'receiver',
            icon: Search,
            title: t('receiver'),
            description: t('receiverDesc'),
            color: 'from-amber-400 to-orange-600',
            bgColor: 'bg-amber-50',
            iconColor: 'text-amber-500',
            page: 'ReceiverDashboard'
        }
    ];

    const handleRoleSelect = async (roleId, page) => {
        // Assign role via Supabase adapter
        console.log(`[Role Selection] Assigning role: ${roleId}`);

        try {
            // Import and call role assignment
            const { assignUserRole } = await import('./backendAdapter');
            await assignUserRole(roleId);
            console.log(`[Role Selection] Role ${roleId} assigned successfully`);
        } catch (error) {
            console.error('[Role Selection] Error assigning role:', error);
            // Continue anyway - role stored client-side as fallback
        }

        // Navigate to dashboard
        navigate(`/${page}`);
    };

    const handleLogout = () => {
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('userMobile');
        localStorage.removeItem('userName');
        navigate('/LanguageSelection');
    };

    return (
        <AnimatedBackground>
            <div className="min-h-screen flex flex-col px-4 py-8">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center justify-between mb-8"
                >
                    <div className="flex items-center gap-3">
                        <motion.div
                            animate={{ rotate: [0, 10, -10, 0] }}
                            transition={{ duration: 4, repeat: Infinity }}
                            className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 shadow-lg flex items-center justify-center"
                        >
                            <Leaf className="w-6 h-6 text-white" />
                        </motion.div>
                        <div>
                            <h1
                                className="text-xl font-black"
                                style={{
                                    background: 'linear-gradient(135deg, #059669 0%, #0D9488 100%)',
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent'
                                }}
                            >
                                {t('appName')}
                            </h1>
                            <p className="text-xs text-emerald-600/70">{t('tagline')}</p>
                        </div>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="p-3 rounded-xl bg-white/50 hover:bg-white/80 transition-all shadow-sm"
                    >
                        <LogOut className="w-5 h-5 text-gray-600" />
                    </button>
                </motion.div>

                {/* Welcome Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="mb-8"
                >
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                            <User className="w-5 h-5 text-emerald-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">{t('welcome')}</p>
                            <h2 className="text-2xl font-bold text-gray-800">{userName}</h2>
                        </div>
                    </div>
                </motion.div>

                {/* Role Selection */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="mb-6"
                >
                    <h3 className="text-lg font-semibold text-gray-700 mb-4">{t('selectRole')}</h3>
                </motion.div>

                <div className="flex-1 grid gap-4">
                    {roles.map((role, index) => (
                        <motion.div
                            key={role.id}
                            initial={{ opacity: 0, x: -30 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.4 + index * 0.1 }}
                        >
                            <GlassCard
                                className="p-6 overflow-hidden group"
                                onClick={() => handleRoleSelect(role.id, role.page)}
                            >
                                <div className="flex items-center gap-4">
                                    <motion.div
                                        whileHover={{ scale: 1.1, rotate: 5 }}
                                        className={`w-16 h-16 rounded-2xl ${role.bgColor} flex items-center justify-center flex-shrink-0`}
                                    >
                                        <role.icon className={`w-8 h-8 ${role.iconColor}`} />
                                    </motion.div>

                                    <div className="flex-1">
                                        <h4 className="text-xl font-bold text-gray-800 mb-1">{role.title}</h4>
                                        <p className="text-sm text-gray-500">{role.description}</p>
                                    </div>

                                    <motion.div
                                        className={`w-10 h-10 rounded-full bg-gradient-to-r ${role.color} flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity`}
                                        whileHover={{ scale: 1.2 }}
                                    >
                                        <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                        </svg>
                                    </motion.div>
                                </div>

                                {/* Gradient overlay on hover */}
                                <div className={`absolute inset-0 bg-gradient-to-r ${role.color} opacity-0 group-hover:opacity-5 transition-opacity`} />
                            </GlassCard>
                        </motion.div>
                    ))}
                </div>

                {/* Change Language */}
                <motion.button
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                    onClick={() => navigate('/LanguageSelection')}
                    className="mt-6 text-center text-emerald-600 text-sm hover:text-emerald-700 underline underline-offset-4"
                >
                    Change Language / भाषा बदलें
                </motion.button>
            </div>
        </AnimatedBackground>
    );
}
