import React from 'react';
import { motion } from 'framer-motion';
import { Leaf } from 'lucide-react';

export default function AnimatedBackground({ children, variant = 'default', showLeaves = false }) {
    const colors = {
        default: ['#10B981', '#059669', '#047857'],
        warm: ['#F59E0B', '#D97706', '#B45309'],
        cool: ['#3B82F6', '#2563EB', '#1D4ED8']
    };

    const selectedColors = colors[variant] || colors.default;

    // Generate random leaf positions and delays
    const leaves = showLeaves ? [...Array(20)].map((_, i) => ({
        id: i,
        startX: Math.random() * 100,
        delay: Math.random() * 10,
        duration: 15 + Math.random() * 10,
        rotation: Math.random() * 720,
        size: 20 + Math.random() * 20
    })) : [];

    return (
        <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-emerald-50 via-white to-teal-50">
            {/* Animated gradient orbs - more dynamic */}
            <motion.div
                className="absolute -top-40 -right-40 w-96 h-96 rounded-full opacity-20 blur-3xl"
                style={{ background: `radial-gradient(circle, ${selectedColors[0]}, transparent)` }}
                animate={{
                    scale: [1, 1.3, 1.1, 1],
                    x: [0, 50, -30, 0],
                    y: [0, -30, 20, 0],
                    rotate: [0, 90, 180, 270, 360]
                }}
                transition={{
                    duration: 20,
                    repeat: Infinity,
                    ease: "easeInOut"
                }}
            />

            <motion.div
                className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full opacity-20 blur-3xl"
                style={{ background: `radial-gradient(circle, ${selectedColors[1]}, transparent)` }}
                animate={{
                    scale: [1, 1.4, 1.2, 1],
                    x: [0, -40, 30, 0],
                    y: [0, 40, -20, 0],
                    rotate: [360, 270, 180, 90, 0]
                }}
                transition={{
                    duration: 25,
                    repeat: Infinity,
                    ease: "easeInOut"
                }}
            />

            <motion.div
                className="absolute top-1/2 left-1/2 w-64 h-64 rounded-full opacity-15 blur-2xl"
                style={{ background: `radial-gradient(circle, ${selectedColors[2]}, transparent)` }}
                animate={{
                    scale: [1, 1.5, 1.2, 1],
                    rotate: [0, 180, 360],
                    x: [-50, 50, -50],
                    y: [-30, 30, -30]
                }}
                transition={{
                    duration: 30,
                    repeat: Infinity,
                    ease: "linear"
                }}
            />

            {/* Floating energy particles */}
            {[...Array(12)].map((_, i) => (
                <motion.div
                    key={`particle-${i}`}
                    className="absolute w-3 h-3 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full opacity-40 blur-sm"
                    style={{
                        left: `${Math.random() * 100}%`,
                        top: `${Math.random() * 100}%`,
                    }}
                    animate={{
                        y: [-30, 30, -30],
                        x: [-20, 20, -20],
                        opacity: [0.2, 0.6, 0.2],
                        scale: [1, 1.5, 1]
                    }}
                    transition={{
                        duration: 6 + Math.random() * 6,
                        repeat: Infinity,
                        delay: Math.random() * 3,
                        ease: "easeInOut"
                    }}
                />
            ))}

            {/* Falling Leaves Animation */}
            {showLeaves && (
                <>
                    {/* Main animated leaf - top left */}
                    <motion.div
                        initial={{ x: -100, y: -100, rotate: -180, opacity: 0 }}
                        animate={{
                            x: 20,
                            y: 20,
                            rotate: [0, 10, -5, 5, 0],
                            opacity: 1
                        }}
                        transition={{
                            x: { duration: 3, ease: "easeOut" },
                            y: { duration: 3, ease: "easeOut" },
                            rotate: { duration: 4, repeat: Infinity, ease: "easeInOut" },
                            opacity: { duration: 1 }
                        }}
                        className="absolute top-4 left-4 z-20"
                    >
                        <motion.div
                            animate={{
                                y: [0, -10, 0],
                                rotate: [0, 5, -5, 0]
                            }}
                            transition={{
                                duration: 3,
                                repeat: Infinity,
                                ease: "easeInOut"
                            }}
                        >
                            <Leaf className="w-8 h-8 text-emerald-500 drop-shadow-lg" />
                        </motion.div>
                    </motion.div>

                    {/* Falling leaves background */}
                    {leaves.map((leaf) => (
                        <motion.div
                            key={leaf.id}
                            className="absolute text-emerald-400 opacity-20"
                            style={{
                                left: `${leaf.startX}%`,
                                top: -50,
                                fontSize: `${leaf.size}px`
                            }}
                            animate={{
                                y: ['0vh', '120vh'],
                                x: [0, Math.sin(leaf.id) * 100, Math.cos(leaf.id) * 50],
                                rotate: [0, leaf.rotation],
                                opacity: [0, 0.3, 0.3, 0]
                            }}
                            transition={{
                                duration: leaf.duration,
                                delay: leaf.delay,
                                repeat: Infinity,
                                ease: "linear"
                            }}
                        >
                            <Leaf />
                        </motion.div>
                    ))}
                </>
            )}

            {/* Content */}
            <div className="relative z-10">
                {children}
            </div>
        </div>
    );
}
