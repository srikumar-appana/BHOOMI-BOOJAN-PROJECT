import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Leaf, RefreshCw } from 'lucide-react';
import AnimatedBackground from './AnimatedBackground';
import { createPageUrl } from './utils';

import { useNavigate } from 'react-router-dom';

export default function Home() {
    const navigate = useNavigate();

    useEffect(() => {
        // Check if user is logged in
        const isLoggedIn = localStorage.getItem('isLoggedIn');
        const selectedLang = localStorage.getItem('selectedLanguage');

        setTimeout(() => {
            if (isLoggedIn) {
                navigate('/RoleSelection');
            } else if (selectedLang) {
                navigate('/AppLogin');
            } else {
                navigate('/LanguageSelection');
            }
        }, 2000);
    }, [navigate]);

    return (
        <AnimatedBackground>
            <div className="min-h-screen flex flex-col items-center justify-center">
                {/* Animated Logo */}
                <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", duration: 1 }}
                    className="mb-8"
                >
                    <motion.div
                        animate={{
                            rotate: [0, 10, -10, 0],
                            scale: [1, 1.05, 1]
                        }}
                        transition={{ duration: 3, repeat: Infinity }}
                        className="w-28 h-28 rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 shadow-2xl shadow-emerald-500/40 flex items-center justify-center"
                    >
                        <Leaf className="w-14 h-14 text-white" />
                    </motion.div>
                </motion.div>

                {/* Title */}
                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="text-4xl md:text-5xl font-black text-center mb-3"
                    style={{
                        background: 'linear-gradient(135deg, #059669 0%, #0D9488 50%, #047857 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent'
                    }}
                >
                    BHOOMI BHOJAN
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.7 }}
                    className="text-emerald-600/80 font-medium tracking-wide mb-8"
                >
                    Nourishing Lives, Zero Waste
                </motion.p>

                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                    className="text-gray-500 text-sm mb-4"
                >
                    जीवन का पोषण, शून्य अपशिष्ट
                </motion.p>

                {/* Loading */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1 }}
                    className="flex items-center gap-2 text-emerald-600"
                >
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    <span className="text-sm">Loading...</span>
                </motion.div>
            </div>
        </AnimatedBackground>
    );
}
