import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, ChevronRight, Leaf } from 'lucide-react';
import { languages, getTranslation, getBilingualText } from './translations';
import AnimatedBackground from './AnimatedBackground';
import GlassCard from './GlassCard';
import { createPageUrl } from './utils';

export default function LanguageSelection() {
    const [selectedLang, setSelectedLang] = useState(null);
    const [hoveredLang, setHoveredLang] = useState(null);

    const navigate = useNavigate();

    const handleContinue = () => {
        if (selectedLang) {
            localStorage.setItem('selectedLanguage', selectedLang);
            navigate('/AppLogin');
        }
    };

    return (
        <AnimatedBackground showLeaves={true}>
            <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8">
                {/* Logo and Title */}
                <motion.div
                    initial={{ opacity: 0, y: -30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="text-center mb-12"
                >
                    <motion.div
                        animate={{ rotate: [0, 10, -10, 0] }}
                        transition={{ duration: 4, repeat: Infinity }}
                        className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 shadow-lg shadow-emerald-500/30 mb-6"
                    >
                        <Leaf className="w-10 h-10 text-white" />
                    </motion.div>

                    <motion.h1
                        className="text-4xl md:text-5xl font-black tracking-tight"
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
                        transition={{ delay: 0.3 }}
                        className="text-emerald-600/80 mt-2 font-medium tracking-wide"
                    >
                        Nourishing Lives, Zero Waste
                    </motion.p>
                </motion.div>

                {/* Language Selection Card */}
                <GlassCard className="w-full max-w-lg p-8" hover={false}>
                    <div className="flex items-center gap-3 mb-8">
                        <div className="p-2 rounded-xl bg-emerald-100">
                            <Globe className="w-6 h-6 text-emerald-600" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-800">Select Your Language</h2>
                            <p className="text-sm text-gray-500">अपनी भाषा चुनें</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mb-8">
                        {languages.map((lang, index) => (
                            <motion.button
                                key={lang.code}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: index * 0.05 }}
                                onClick={() => setSelectedLang(lang.code)}
                                onMouseEnter={() => setHoveredLang(lang.code)}
                                onMouseLeave={() => setHoveredLang(null)}
                                className={`
                  relative p-4 rounded-2xl text-left transition-all duration-300
                  ${selectedLang === lang.code
                                        ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/30'
                                        : 'bg-white/50 hover:bg-white border border-gray-100 hover:border-emerald-200 hover:shadow-md'
                                    }
                `}
                            >
                                <AnimatePresence>
                                    {selectedLang === lang.code && (
                                        <motion.div
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            exit={{ scale: 0 }}
                                            className="absolute top-2 right-2 w-3 h-3 bg-white rounded-full"
                                        />
                                    )}
                                </AnimatePresence>
                                <span className={`text-lg font-bold block ${selectedLang === lang.code ? 'text-white' : 'text-gray-800'}`}>
                                    {lang.nativeName}
                                </span>
                                <span className={`text-sm ${selectedLang === lang.code ? 'text-white/80' : 'text-gray-500'}`}>
                                    {lang.name}
                                </span>
                            </motion.button>
                        ))}
                    </div>

                    <motion.button
                        onClick={handleContinue}
                        disabled={!selectedLang}
                        whileHover={{ scale: selectedLang ? 1.02 : 1 }}
                        whileTap={{ scale: selectedLang ? 0.98 : 1 }}
                        className={`
              w-full py-4 rounded-2xl font-bold text-lg
              flex items-center justify-center gap-2
              transition-all duration-300
              ${selectedLang
                                ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/30 hover:shadow-xl'
                                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                            }
            `}
                    >
                        {selectedLang ? getBilingualText(selectedLang, 'continue') : 'Continue / जारी रखें'}
                        <ChevronRight className="w-5 h-5" />
                    </motion.button>
                </GlassCard>

                {/* Footer */}
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                    className="mt-8 text-emerald-600/60 text-sm"
                >
                    © 2024 Bhoomi Bhojan • Food Waste Redistribution
                </motion.p>
            </div>
        </AnimatedBackground>
    );
}
