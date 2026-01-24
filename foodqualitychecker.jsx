import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Utensils, Calendar, Leaf as LeafIcon, ThermometerSun, Package, Clock, AlertTriangle, Sparkles, CheckCircle, XCircle } from 'lucide-react';
import { Input } from './input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select';
import { Button } from './button';
import GlassCard from './GlassCard';

export default function FoodQualityChecker({ onComplete, foodName: initialFoodName }) {
    const [formData, setFormData] = useState({
        name: initialFoodName || '',
        expiry_date: '',
        is_veg: 'true',
        cooking_state: 'cooked',
        category: 'rice',
        storage_hours: '',
        bad_smell: false
    });

    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);

    const checkQuality = async () => {
        setLoading(true);

        try {
            // Real async handling - no mock success/failure
            const response = await fetch('https://backend2-2-5ci1.onrender.com/volunteer/rate_quality', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...formData,
                    is_veg: formData.is_veg === 'true',
                    storage_hours: parseInt(formData.storage_hours) || 0
                })
            });

            // Check if response is OK
            if (!response.ok) {
                throw new Error(`Server error: ${response.status} ${response.statusText}`);
            }

            const data = await response.json();
            setResult(data);

            // Auto-proceed after showing result
            if (onComplete) {
                setTimeout(() => {
                    // Map quality score to rating
                    const rating = data.quality_score >= 60 ? 'good' : 'bad';
                    onComplete(rating);
                }, 3000);
            }
        } catch (error) {
            // Log errors to console with full details
            console.error('[Food Quality Checker] Error checking quality:', error);
            console.error('[Food Quality Checker] Error details:', {
                message: error.message,
                stack: error.stack
            });
            
            // Fail gracefully: Use existing alert (no new UI elements)
            // If backend is unreachable, provide helpful message
            const isNetworkError = error.message.includes('Failed to fetch') || 
                                   error.message.includes('NetworkError') ||
                                   error.message.includes('network');
            
            if (isNetworkError) {
                console.error('[Food Quality Checker] Network error - backend unreachable');
                alert('Unable to connect to quality check service. Please check your internet connection and try again.');
            } else {
                alert('Unable to check quality. Please try again.');
            }
        } finally {
            // Always stop loading indicator
            setLoading(false);
        }
    };

    const getQualityColor = (score) => {
        if (score >= 80) return 'from-green-400 to-emerald-500';
        if (score >= 60) return 'from-yellow-400 to-amber-500';
        if (score >= 40) return 'from-orange-400 to-red-500';
        return 'from-red-500 to-rose-600';
    };

    const getQualityIcon = (score) => {
        if (score >= 80) return CheckCircle;
        if (score >= 60) return Sparkles;
        if (score >= 40) return AlertTriangle;
        return XCircle;
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
        >
            <GlassCard className="p-6" hover={false}>
                <motion.div
                    initial={{ scale: 0.9 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 200 }}
                    className="text-center mb-6"
                >
                    <motion.div
                        animate={{ rotate: [0, 5, -5, 0] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 mb-4"
                    >
                        <Utensils className="w-8 h-8 text-white" />
                    </motion.div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-1">Food Quality Inspector</h2>
                    <p className="text-sm text-gray-500">Check food quality before redistribution</p>
                </motion.div>

                <div className="space-y-4">
                    <motion.div
                        initial={{ x: -20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: 0.1 }}
                    >
                        <label className="text-sm font-medium text-gray-700 mb-1 block flex items-center gap-2">
                            <Utensils className="w-4 h-4" /> Food Name
                        </label>
                        <Input
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            placeholder="e.g., Biryani, Roti, Curry"
                            className="h-12 rounded-xl"
                        />
                    </motion.div>

                    <motion.div
                        initial={{ x: -20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: 0.15 }}
                    >
                        <label className="text-sm font-medium text-gray-700 mb-1 block flex items-center gap-2">
                            <Calendar className="w-4 h-4" /> Expiry Date
                        </label>
                        <Input
                            type="date"
                            value={formData.expiry_date}
                            onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
                            className="h-12 rounded-xl"
                        />
                    </motion.div>

                    <div className="grid grid-cols-2 gap-4">
                        <motion.div
                            initial={{ x: -20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: 0.2 }}
                        >
                            <label className="text-sm font-medium text-gray-700 mb-1 block flex items-center gap-2">
                                <LeafIcon className="w-4 h-4" /> Food Type
                            </label>
                            <Select value={formData.is_veg} onValueChange={(value) => setFormData({ ...formData, is_veg: value })}>
                                <SelectTrigger className="h-12 rounded-xl">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="true">🥗 Vegetarian</SelectItem>
                                    <SelectItem value="false">🍗 Non-Veg</SelectItem>
                                </SelectContent>
                            </Select>
                        </motion.div>

                        <motion.div
                            initial={{ x: -20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: 0.25 }}
                        >
                            <label className="text-sm font-medium text-gray-700 mb-1 block flex items-center gap-2">
                                <ThermometerSun className="w-4 h-4" /> Cooking State
                            </label>
                            <Select value={formData.cooking_state} onValueChange={(value) => setFormData({ ...formData, cooking_state: value })}>
                                <SelectTrigger className="h-12 rounded-xl">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="raw">Raw</SelectItem>
                                    <SelectItem value="cooked">Cooked</SelectItem>
                                    <SelectItem value="overcooked">Overcooked</SelectItem>
                                </SelectContent>
                            </Select>
                        </motion.div>
                    </div>

                    <motion.div
                        initial={{ x: -20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: 0.3 }}
                    >
                        <label className="text-sm font-medium text-gray-700 mb-1 block flex items-center gap-2">
                            <Package className="w-4 h-4" /> Food Category
                        </label>
                        <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                            <SelectTrigger className="h-12 rounded-xl">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="rice">🍚 Rice</SelectItem>
                                <SelectItem value="curry">🍛 Curry</SelectItem>
                                <SelectItem value="fried">🍟 Fried</SelectItem>
                                <SelectItem value="dry">🥙 Dry</SelectItem>
                            </SelectContent>
                        </Select>
                    </motion.div>

                    <motion.div
                        initial={{ x: -20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: 0.35 }}
                    >
                        <label className="text-sm font-medium text-gray-700 mb-1 block flex items-center gap-2">
                            <Clock className="w-4 h-4" /> Storage Hours
                        </label>
                        <Input
                            type="number"
                            value={formData.storage_hours}
                            onChange={(e) => setFormData({ ...formData, storage_hours: e.target.value })}
                            placeholder="How many hours stored?"
                            className="h-12 rounded-xl"
                        />
                    </motion.div>

                    <motion.div
                        initial={{ x: -20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: 0.4 }}
                        className="flex items-center gap-3 p-4 bg-red-50 rounded-xl border border-red-100"
                    >
                        <input
                            type="checkbox"
                            id="bad-smell"
                            checked={formData.bad_smell}
                            onChange={(e) => setFormData({ ...formData, bad_smell: e.target.checked })}
                            className="w-5 h-5 rounded accent-red-500"
                        />
                        <label htmlFor="bad-smell" className="text-sm font-medium text-red-700 flex items-center gap-2 cursor-pointer">
                            <AlertTriangle className="w-4 h-4" />
                            Bad smell detected
                        </label>
                    </motion.div>

                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.45 }}
                    >
                        <Button
                            onClick={checkQuality}
                            disabled={loading || !formData.name}
                            className="w-full h-14 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold text-lg shadow-lg shadow-emerald-500/30"
                        >
                            {loading ? (
                                <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                    className="w-6 h-6 border-3 border-white border-t-transparent rounded-full"
                                />
                            ) : (
                                <>
                                    <Sparkles className="w-5 h-5 mr-2" />
                                    Analyze Food Quality
                                </>
                            )}
                        </Button>
                    </motion.div>
                </div>
            </GlassCard>

            {/* Result Display */}
            <AnimatePresence>
                {result && (
                    <motion.div
                        initial={{ scale: 0, opacity: 0, y: 50 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 200, damping: 20 }}
                        className="mt-6"
                    >
                        <GlassCard
                            className={`p-6 bg-gradient-to-br ${getQualityColor(result.quality_score)} text-white`}
                            hover={false}
                        >
                            <motion.div
                                initial={{ rotate: -180, scale: 0 }}
                                animate={{ rotate: 0, scale: 1 }}
                                transition={{ delay: 0.2, type: "spring" }}
                                className="flex items-center justify-center mb-4"
                            >
                                {React.createElement(getQualityIcon(result.quality_score), { className: "w-16 h-16" })}
                            </motion.div>

                            <motion.h3
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.3 }}
                                className="text-2xl font-bold text-center mb-2"
                            >
                                {result.food_name}
                            </motion.h3>

                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ delay: 0.4 }}
                                className="text-center mb-4"
                            >
                                <div className="text-5xl font-black">{result.quality_score}</div>
                                <div className="text-sm opacity-90">Quality Score</div>
                            </motion.div>

                            <motion.div
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.5 }}
                                className="text-center"
                            >
                                <div className="inline-block px-4 py-2 bg-white/20 rounded-full backdrop-blur-sm">
                                    <span className="font-bold">{result.quality_label}</span>
                                </div>
                            </motion.div>
                        </GlassCard>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}
