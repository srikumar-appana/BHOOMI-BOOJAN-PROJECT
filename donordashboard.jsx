import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    MapPin, Utensils, Package, Scale, Send, Leaf, ArrowLeft,
    Check, RefreshCw, Navigation, AlertCircle
} from 'lucide-react';
import { base44 } from './backendAdapter';
import { getBilingualText } from './translations';
import AnimatedBackground from './AnimatedBackground';
import GlassCard from './GlassCard';
import { Input } from './input';
import { Button } from './button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select';
import { createPageUrl } from './utils';

export default function DonorDashboard() {
    const navigate = useNavigate();
    const [lang, setLang] = useState('english');
    const [userName, setUserName] = useState('');
    const [userMobile, setUserMobile] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [detectingLocation, setDetectingLocation] = useState(false);

    const [formData, setFormData] = useState({
        foodName: '',
        foodType: '',
        quantity: '',
        quantityUnit: '',
        address: '',
        latitude: null,
        longitude: null
    });

    useEffect(() => {
        const savedLang = localStorage.getItem('selectedLanguage') || 'english';
        const name = localStorage.getItem('userName') || 'User';
        const mobile = localStorage.getItem('userMobile') || '';
        setLang(savedLang);
        setUserName(name);
        setUserMobile(mobile);
    }, []);

    const t = (key) => getBilingualText(lang, key);

    const foodTypes = [
        { value: 'cooked', label: t('cooked') },
        { value: 'raw', label: t('raw') },
        { value: 'packaged', label: t('packaged') },
        { value: 'fruits_vegetables', label: t('fruitsVegetables') },
        { value: 'grains', label: t('grains') },
        { value: 'dairy', label: t('dairy') },
        { value: 'other', label: t('other') }
    ];

    const quantityUnits = [
        { value: 'kg', label: t('kg') },
        { value: 'servings', label: t('servings') },
        { value: 'plates', label: t('plates') },
        { value: 'liters', label: t('liters') },
        { value: 'pieces', label: t('pieces') }
    ];

    const detectLocation = () => {
        setDetectingLocation(true);
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    const { latitude, longitude } = position.coords;
                    setFormData(prev => ({
                        ...prev,
                        latitude,
                        longitude
                    }));

                    // Reverse geocode to get address
                    const response = await fetch(
                        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
                    );
                    const data = await response.json();

                    setFormData(prev => ({
                        ...prev,
                        address: data.display_name || `${latitude}, ${longitude}`
                    }));
                    setDetectingLocation(false);
                },
                (error) => {
                    console.error('Location error:', error);
                    setDetectingLocation(false);
                    alert('Unable to detect location. Please enter manually.');
                }
            );
        }
    };

    const handleSubmit = async () => {
        if (!formData.foodName || !formData.foodType || !formData.quantity || !formData.address) {
            alert('Please fill all required fields');
            return;
        }

        setLoading(true);

        try {
            // Real async handling - no mock success/failure
            await base44.entities.Donation.create({
                donor_name: userName,
                donor_mobile: userMobile,
                food_name: formData.foodName,
                food_type: formData.foodType,
                quantity: formData.quantity,
                quantity_unit: formData.quantityUnit || 'servings',
                address: formData.address,
                latitude: formData.latitude,
                longitude: formData.longitude,
                status: 'available'
            });

            // Success: Show success state using existing UI
            setLoading(false);
            setSuccess(true);

            setTimeout(() => {
                navigate('/LanguageSelection');
            }, 3000);
        } catch (error) {
            // Error handling: Log to console, use existing loading state
            console.error('[Donor Dashboard] Error creating donation:', error);
            setLoading(false);
            
            // Fail gracefully: Show error message using existing error state
            // No new UI elements - use existing alert or error display
            alert(error.message || 'Failed to submit donation. Please try again.');
        }
    };

    if (success) {
        return (
            <AnimatedBackground>
                <div className="min-h-screen flex flex-col items-center justify-center px-4">
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", duration: 0.5 }}
                        className="w-24 h-24 rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center mb-6"
                    >
                        <Check className="w-12 h-12 text-white" />
                    </motion.div>

                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="text-2xl font-bold text-gray-800 text-center mb-2"
                    >
                        {t('donationSuccess')}
                    </motion.h2>

                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                        className="text-gray-500 text-center"
                    >
                        {t('thankYou')}
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.7 }}
                        className="mt-8"
                    >
                        <RefreshCw className="w-6 h-6 text-emerald-600 animate-spin" />
                    </motion.div>
                </div>
            </AnimatedBackground>
        );
    }

    return (
        <AnimatedBackground>
            <div className="min-h-screen px-4 py-6">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-4 mb-6"
                >
                    <button
                        onClick={() => navigate('/RoleSelection')}
                        className="p-2 rounded-xl bg-white/50 hover:bg-white/80 transition-all"
                    >
                        <ArrowLeft className="w-5 h-5 text-gray-600" />
                    </button>

                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center">
                            <Leaf className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h1 className="text-lg font-bold text-gray-800">{t('donor')}</h1>
                            <p className="text-xs text-gray-500">{t('donorDesc')}</p>
                        </div>
                    </div>
                </motion.div>

                {/* Form */}
                <GlassCard className="p-6" hover={false}>
                    <h2 className="text-xl font-bold text-gray-800 mb-6">{t('submitDonation')}</h2>

                    <div className="space-y-5">
                        {/* Food Name */}
                        <div>
                            <label className="text-sm font-medium text-gray-700 mb-2 block">{t('foodName')}</label>
                            <div className="relative">
                                <Utensils className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <Input
                                    value={formData.foodName}
                                    onChange={(e) => setFormData({ ...formData, foodName: e.target.value })}
                                    placeholder="e.g., Rice, Roti, Vegetables..."
                                    className="pl-12 h-14 rounded-xl"
                                />
                            </div>
                        </div>

                        {/* Food Type */}
                        <div>
                            <label className="text-sm font-medium text-gray-700 mb-2 block">{t('foodType')}</label>
                            <Select
                                value={formData.foodType}
                                onValueChange={(value) => setFormData({ ...formData, foodType: value })}
                            >
                                <SelectTrigger className="h-14 rounded-xl">
                                    <Package className="w-5 h-5 text-gray-400 mr-2" />
                                    <SelectValue placeholder="Select food type" />
                                </SelectTrigger>
                                <SelectContent>
                                    {foodTypes.map(type => (
                                        <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Quantity */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-sm font-medium text-gray-700 mb-2 block">{t('quantity')}</label>
                                <div className="relative">
                                    <Scale className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                    <Input
                                        type="number"
                                        value={formData.quantity}
                                        onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                                        placeholder="Amount"
                                        className="pl-12 h-14 rounded-xl"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-sm font-medium text-gray-700 mb-2 block">{t('unit')}</label>
                                <Select
                                    value={formData.quantityUnit}
                                    onValueChange={(value) => setFormData({ ...formData, quantityUnit: value })}
                                >
                                    <SelectTrigger className="h-14 rounded-xl">
                                        <SelectValue placeholder="Unit" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {quantityUnits.map(unit => (
                                            <SelectItem key={unit.value} value={unit.value}>{unit.label}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {/* Address */}
                        <div>
                            <label className="text-sm font-medium text-gray-700 mb-2 block">{t('address')}</label>
                            <div className="relative">
                                <MapPin className="absolute left-4 top-4 w-5 h-5 text-gray-400" />
                                <textarea
                                    value={formData.address}
                                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                    placeholder="Enter pickup address"
                                    rows={3}
                                    className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 resize-none"
                                />
                            </div>

                            <Button
                                onClick={detectLocation}
                                disabled={detectingLocation}
                                variant="outline"
                                className="w-full mt-3 h-12 rounded-xl border-emerald-200 text-emerald-600 hover:bg-emerald-50"
                            >
                                {detectingLocation ? (
                                    <RefreshCw className="w-5 h-5 animate-spin mr-2" />
                                ) : (
                                    <Navigation className="w-5 h-5 mr-2" />
                                )}
                                {t('detectLocation')}
                            </Button>
                        </div>

                        {/* Submit Button */}
                        <Button
                            onClick={handleSubmit}
                            disabled={loading}
                            className="w-full h-14 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold text-lg shadow-lg shadow-emerald-500/30 mt-4"
                        >
                            {loading ? (
                                <RefreshCw className="w-5 h-5 animate-spin" />
                            ) : (
                                <>
                                    <Send className="w-5 h-5 mr-2" />
                                    {t('submitDonation')}
                                </>
                            )}
                        </Button>
                    </div>
                </GlassCard>
            </div>
        </AnimatedBackground>
    );
}
