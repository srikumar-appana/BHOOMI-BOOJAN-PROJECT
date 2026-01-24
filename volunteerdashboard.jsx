import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Truck, Package, CheckCircle, Clock, MapPin, User, Phone, Leaf, LogOut, AlertCircle, ArrowRight, Search } from 'lucide-react';
import { getBilingualText } from './translations';
import AnimatedBackground from './AnimatedBackground';
import GlassCard from './GlassCard';
import { Button } from './button';
import FoodQualityChecker from './foodqualitychecker';
import { base44 } from './backendAdapter';

export default function VolunteerDashboard() {
    const navigate = useNavigate();
    const [lang, setLang] = useState('english');
    const [userName, setUserName] = useState('');
    const [availableDonations, setAvailableDonations] = useState([]);
    const [myPickups, setMyPickups] = useState([]);
    const [selectedDonation, setSelectedDonation] = useState(null);
    const [showQualityChecker, setShowQualityChecker] = useState(false);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('available'); // 'available' or 'my-pickups'

    useEffect(() => {
        const savedLang = localStorage.getItem('selectedLanguage') || 'english';
        const name = localStorage.getItem('userName') || 'Volunteer';
        setLang(savedLang);
        setUserName(name);

        // Check if logged in
        if (!localStorage.getItem('isLoggedIn')) {
            navigate('/LanguageSelection');
            return;
        }

        loadDonations();
    }, [navigate]);

    const t = (key) => getBilingualText(lang, key);

    const loadDonations = async () => {
        setLoading(true);
        try {
            // Load available donations
            const available = await base44.entities.Donation.filter({ status: 'available' });
            setAvailableDonations(available);

            // Load volunteer's claimed pickups
            const allDonations = await base44.entities.Donation.list();
            const volunteerPickups = allDonations.filter(d =>
                d.volunteer_id === localStorage.getItem('userMobile') &&
                (d.status === 'claimed' || d.status === 'verified')
            );
            setMyPickups(volunteerPickups);
        } catch (error) {
            console.error('[Volunteer Dashboard] Error loading donations:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleClaimDonation = async (donation) => {
        try {
            setSelectedDonation(donation);
            setShowQualityChecker(true);
        } catch (error) {
            console.error('[Volunteer Dashboard] Error claiming donation:', error);
            alert('Failed to claim donation. Please try again.');
        }
    };

    const handleQualityCheckComplete = async (qualityRating) => {
        if (!selectedDonation) return;

        try {
            // Update donation with quality rating and volunteer info
            await base44.entities.Donation.update(selectedDonation.id, {
                status: 'claimed',
                quality_rating: qualityRating,
                volunteer_id: localStorage.getItem('userMobile'),
                volunteer_name: userName
            });

            // Close quality checker
            setShowQualityChecker(false);
            setSelectedDonation(null);

            // Reload donations
            await loadDonations();

            // Switch to my pickups tab
            setActiveTab('my-pickups');

            alert(`Food verified successfully! Quality: ${qualityRating.toUpperCase()}`);
        } catch (error) {
            console.error('[Volunteer Dashboard] Error completing quality check:', error);
            alert('Failed to complete verification. Please try again.');
        }
    };

    const handleCompleteDelivery = async (donationId) => {
        try {
            await base44.entities.Donation.update(donationId, {
                status: 'delivered'
            });

            alert('Delivery marked as complete!');
            await loadDonations();
        } catch (error) {
            console.error('[Volunteer Dashboard] Error completing delivery:', error);
            alert('Failed to mark delivery as complete. Please try again.');
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('userMobile');
        localStorage.removeItem('userName');
        localStorage.removeItem('userRole');
        navigate('/LanguageSelection');
    };

    const formatTimeAgo = (timestamp) => {
        if (!timestamp) return 'Just now';
        const now = new Date();
        const created = new Date(timestamp);
        const diffMs = now - created;
        const diffMins = Math.floor(diffMs / 60000);
        if (diffMins < 60) return `${diffMins}m ago`;
        const diffHours = Math.floor(diffMins / 60);
        if (diffHours < 24) return `${diffHours}h ago`;
        return `${Math.floor(diffHours / 24)}d ago`;
    };

    const getQualityBadge = (quality) => {
        if (quality === 'good') {
            return { color: 'bg-green-100 text-green-700', label: 'Good Quality' };
        } else if (quality === 'bad') {
            return { color: 'bg-red-100 text-red-700', label: 'Poor Quality' };
        }
        return { color: 'bg-gray-100 text-gray-700', label: 'Not Verified' };
    };

    if (showQualityChecker && selectedDonation) {
        return (
            <AnimatedBackground>
                <div className="min-h-screen flex flex-col px-4 py-8">
                    {/* Header */}
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center justify-between mb-6"
                    >
                        <h2 className="text-xl font-bold text-gray-800">Verify Food Quality</h2>
                        <Button
                            onClick={() => {
                                setShowQualityChecker(false);
                                setSelectedDonation(null);
                            }}
                            variant="outline"
                            className="rounded-xl"
                        >
                            Cancel
                        </Button>
                    </motion.div>

                    <FoodQualityChecker
                        foodName={selectedDonation.food_name}
                        onComplete={handleQualityCheckComplete}
                    />
                </div>
            </AnimatedBackground>
        );
    }

    return (
        <AnimatedBackground>
            <div className="min-h-screen flex flex-col px-4 py-8">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center justify-between mb-6"
                >
                    <div className="flex items-center gap-3">
                        <motion.div
                            animate={{ rotate: [0, 10, -10, 0] }}
                            transition={{ duration: 4, repeat: Infinity }}
                            className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-indigo-600 shadow-lg flex items-center justify-center"
                        >
                            <Truck className="w-6 h-6 text-white" />
                        </motion.div>
                        <div>
                            <h1
                                className="text-xl font-black"
                                style={{
                                    background: 'linear-gradient(135deg, #3B82F6 0%, #4F46E5 100%)',
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent'
                                }}
                            >
                                {t('volunteer')} Dashboard
                            </h1>
                            <p className="text-xs text-blue-600/70">Welcome, {userName}</p>
                        </div>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="p-3 rounded-xl bg-white/50 hover:bg-white/80 transition-all shadow-sm"
                    >
                        <LogOut className="w-5 h-5 text-gray-600" />
                    </button>
                </motion.div>

                {/* Tabs */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="flex gap-2 mb-6"
                >
                    <button
                        onClick={() => setActiveTab('available')}
                        className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all ${activeTab === 'available'
                                ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/30'
                                : 'bg-white/50 text-gray-600 hover:bg-white/80'
                            }`}
                    >
                        <div className="flex items-center justify-center gap-2">
                            <Search className="w-4 h-4" />
                            Available ({availableDonations.length})
                        </div>
                    </button>

                    <button
                        onClick={() => setActiveTab('my-pickups')}
                        className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all ${activeTab === 'my-pickups'
                                ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/30'
                                : 'bg-white/50 text-gray-600 hover:bg-white/80'
                            }`}
                    >
                        <div className="flex items-center justify-center gap-2">
                            <Package className="w-4 h-4" />
                            My Pickups ({myPickups.length})
                        </div>
                    </button>
                </motion.div>

                {/* Content */}
                <AnimatePresence mode="wait">
                    {activeTab === 'available' && (
                        <motion.div
                            key="available"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            className="space-y-4"
                        >
                            {loading ? (
                                <div className="text-center py-12">
                                    <motion.div
                                        animate={{ rotate: 360 }}
                                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                        className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"
                                    />
                                    <p className="text-gray-500">Loading donations...</p>
                                </div>
                            ) : availableDonations.length === 0 ? (
                                <GlassCard className="p-8 text-center" hover={false}>
                                    <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                    <h3 className="text-lg font-semibold text-gray-700 mb-2">No Available Donations</h3>
                                    <p className="text-sm text-gray-500">Check back later for new donations to verify and deliver</p>
                                </GlassCard>
                            ) : (
                                availableDonations.map((donation, index) => (
                                    <motion.div
                                        key={donation.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.05 }}
                                    >
                                        <GlassCard className="p-4">
                                            <div className="flex items-start justify-between mb-3">
                                                <div>
                                                    <h3 className="font-bold text-gray-800 text-lg">{donation.food_name}</h3>
                                                    <p className="text-sm text-gray-500 capitalize">{donation.food_type?.replace('_', ' ')}</p>
                                                </div>
                                                <div className="flex items-center gap-1 text-xs text-gray-500">
                                                    <Clock className="w-3 h-3" />
                                                    {formatTimeAgo(donation.created_at)}
                                                </div>
                                            </div>

                                            <div className="space-y-2 mb-4">
                                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                                    <User className="w-4 h-4" />
                                                    <span>{donation.donor_name || 'Anonymous Donor'}</span>
                                                </div>
                                                {donation.donor_mobile && (
                                                    <div className="flex items-center gap-2 text-sm text-gray-600">
                                                        <Phone className="w-4 h-4" />
                                                        <span>{donation.donor_mobile}</span>
                                                    </div>
                                                )}
                                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                                    <Package className="w-4 h-4" />
                                                    <span>{donation.quantity || '10'} {donation.quantity_unit || 'servings'}</span>
                                                </div>
                                                <div className="flex items-start gap-2 text-sm text-gray-600">
                                                    <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                                                    <span className="line-clamp-2">{donation.address || 'Address not available'}</span>
                                                </div>
                                            </div>

                                            <Button
                                                onClick={() => handleClaimDonation(donation)}
                                                className="w-full h-12 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-bold shadow-lg shadow-blue-500/30"
                                            >
                                                Claim & Verify
                                                <ArrowRight className="w-4 h-4 ml-2" />
                                            </Button>
                                        </GlassCard>
                                    </motion.div>
                                ))
                            )}
                        </motion.div>
                    )}

                    {activeTab === 'my-pickups' && (
                        <motion.div
                            key="my-pickups"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-4"
                        >
                            {loading ? (
                                <div className="text-center py-12">
                                    <motion.div
                                        animate={{ rotate: 360 }}
                                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                        className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"
                                    />
                                    <p className="text-gray-500">Loading your pickups...</p>
                                </div>
                            ) : myPickups.length === 0 ? (
                                <GlassCard className="p-8 text-center" hover={false}>
                                    <Truck className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                                    <h3 className="text-lg font-semibold text-gray-700 mb-2">No Active Pickups</h3>
                                    <p className="text-sm text-gray-500 mb-4">Claim a donation to start your delivery</p>
                                    <Button
                                        onClick={() => setActiveTab('available')}
                                        className="rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600"
                                    >
                                        Browse Available Donations
                                    </Button>
                                </GlassCard>
                            ) : (
                                myPickups.map((donation, index) => {
                                    const qualityBadge = getQualityBadge(donation.quality_rating);
                                    return (
                                        <motion.div
                                            key={donation.id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: index * 0.05 }}
                                        >
                                            <GlassCard className="p-4">
                                                <div className="flex items-start justify-between mb-3">
                                                    <div>
                                                        <h3 className="font-bold text-gray-800 text-lg flex items-center gap-2">
                                                            {donation.food_name}
                                                            {donation.status === 'verified' && (
                                                                <CheckCircle className="w-5 h-5 text-green-500" />
                                                            )}
                                                        </h3>
                                                        <p className="text-sm text-gray-500 capitalize">{donation.food_type?.replace('_', ' ')}</p>
                                                    </div>
                                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${qualityBadge.color}`}>
                                                        {qualityBadge.label}
                                                    </span>
                                                </div>

                                                <div className="space-y-2 mb-4">
                                                    <div className="flex items-center gap-2 text-sm text-gray-600">
                                                        <User className="w-4 h-4" />
                                                        <span>Donor: {donation.donor_name || 'Anonymous'}</span>
                                                    </div>
                                                    {donation.donor_mobile && (
                                                        <div className="flex items-center gap-2 text-sm text-gray-600">
                                                            <Phone className="w-4 h-4" />
                                                            <span>{donation.donor_mobile}</span>
                                                        </div>
                                                    )}
                                                    <div className="flex items-center gap-2 text-sm text-gray-600">
                                                        <Package className="w-4 h-4" />
                                                        <span>{donation.quantity || '10'} {donation.quantity_unit || 'servings'}</span>
                                                    </div>
                                                    <div className="flex items-start gap-2 text-sm text-gray-600">
                                                        <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                                                        <span className="line-clamp-2">{donation.address || 'Address not available'}</span>
                                                    </div>
                                                    {donation.destination_name && (
                                                        <div className="flex items-center gap-2 text-sm text-indigo-600 font-medium">
                                                            <MapPin className="w-4 h-4" />
                                                            <span>Deliver to: {donation.destination_name}</span>
                                                        </div>
                                                    )}
                                                </div>

                                                {donation.status === 'claimed' && (
                                                    <Button
                                                        onClick={() => handleCompleteDelivery(donation.id)}
                                                        className="w-full h-12 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold shadow-lg shadow-green-500/30"
                                                    >
                                                        <CheckCircle className="w-4 h-4 mr-2" />
                                                        Mark as Delivered
                                                    </Button>
                                                )}

                                                {donation.status === 'verified' && (
                                                    <div className="flex items-center justify-center gap-2 py-3 bg-green-50 rounded-xl">
                                                        <CheckCircle className="w-5 h-5 text-green-600" />
                                                        <span className="text-sm font-medium text-green-700">Delivery Complete</span>
                                                    </div>
                                                )}
                                            </GlassCard>
                                        </motion.div>
                                    );
                                })
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Change Language */}
                <motion.button
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                    onClick={() => navigate('/LanguageSelection')}
                    className="mt-6 text-center text-blue-600 text-sm hover:text-blue-700 underline underline-offset-4"
                >
                    Change Language / भाषा बदलें
                </motion.button>
            </div>
        </AnimatedBackground>
    );
}
