import React from 'react';

const Logo = ({ size = 'medium', className = '' }) => {
    // Sizes configuration
    const sizes = {
        small: { fontSize: '1.5rem', iconSize: 28 },
        medium: { fontSize: '2rem', iconSize: 42 },
        large: { fontSize: '3.5rem', iconSize: 70 },
        xl: { fontSize: '5rem', iconSize: 100 },
    };

    const { fontSize, iconSize } = sizes[size] || sizes.medium;

    // Inline Keyframe Styles for Animation
    const styleSheet = `
        @keyframes float {
            0% { transform: translateY(0px) rotateX(0deg); }
            50% { transform: translateY(-3px) rotateX(5deg); }
            100% { transform: translateY(0px) rotateX(0deg); }
        }
        @keyframes shine {
            0% { stroke-dashoffset: 200; opacity: 0; }
            50% { opacity: 1; }
            100% { stroke-dashoffset: 0; opacity: 1; }
        }
        @keyframes pulse {
            0% { filter: drop-shadow(0 0 0px rgba(79, 70, 229, 0.4)); }
            50% { filter: drop-shadow(0 0 10px rgba(79, 70, 229, 0.6)); }
            100% { filter: drop-shadow(0 0 0px rgba(79, 70, 229, 0.4)); }
        }
    `;

    return (
        <div className={className} style={{
            display: 'flex',
            alignItems: 'center',
            gap: size === 'small' ? '8px' : '16px',
            fontFamily: "'Outfit', 'Inter', sans-serif",
            fontWeight: 800,
            userSelect: 'none',
            perspective: '1000px'
        }}>
            <style>{styleSheet}</style>

            {/* Animated 3D Icon */}
            <div style={{
                position: 'relative',
                width: iconSize,
                height: iconSize,
                animation: 'float 4s ease-in-out infinite',
                transformStyle: 'preserve-3d',
                color: '#4f46e5'
            }}>
                <svg
                    width="100%"
                    height="100%"
                    viewBox="0 0 100 100"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    style={{
                        animation: 'pulse 3s ease-in-out infinite alternate',
                        overflow: 'visible'
                    }}
                >
                    <defs>
                        <linearGradient id="mainGradient" x1="0" y1="0" x2="100" y2="100">
                            <stop offset="0%" stopColor="#4f46e5" />
                            <stop offset="50%" stopColor="#3b82f6" />
                            <stop offset="100%" stopColor="#06b6d4" />
                        </linearGradient>
                        <linearGradient id="glassGradient" x1="0" y1="0" x2="100" y2="100">
                            <stop offset="0%" stopColor="white" stopOpacity="0.4" />
                            <stop offset="100%" stopColor="white" stopOpacity="0.1" />
                        </linearGradient>
                        <filter id="softGlow">
                            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                            <feMerge>
                                <feMergeNode in="coloredBlur" />
                                <feMergeNode in="SourceGraphic" />
                            </feMerge>
                        </filter>
                    </defs>

                    {/* Back Layer (Depth) */}
                    <path
                        d="M20 35 L50 20 L80 35 L80 75 L50 90 L20 75 Z"
                        fill="#312e81"
                        opacity="0.2"
                        transform="translate(0, 4)"
                    />

                    {/* Main Hexagon Shape */}
                    <path
                        d="M20 35 L50 20 L80 35 L80 75 L50 90 L20 75 Z"
                        fill="url(#mainGradient)"
                        filter="url(#softGlow)"
                    />

                    {/* Glassy Top Facet */}
                    <path
                        d="M20 35 L50 50 L80 35 L50 20 Z"
                        fill="url(#glassGradient)"
                    />

                    {/* Animated Checkmark Path (Construction Effect) */}
                    <path
                        d="M35 55 L47 67 L67 43"
                        stroke="white"
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        fill="none"
                        style={{
                            strokeDasharray: 200,
                            strokeDashoffset: 0,
                            // animation: 'shine 2s ease-out forwards 0.5s' 
                        }}
                    />
                </svg>
            </div>

            {/* Text with Gradient */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                fontSize: fontSize,
                lineHeight: 1,
            }}>
                <span style={{ color: 'var(--text-main)' }}>Task</span>
                <span style={{
                    background: 'linear-gradient(90deg, #4f46e5, #0ea5e9)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    marginLeft: '2px'
                }}>Me</span>
                <div style={{
                    width: size === 'small' ? '6px' : '10px',
                    height: size === 'small' ? '6px' : '10px',
                    background: '#ef4444',
                    borderRadius: '50%',
                    marginLeft: '6px',
                    marginBottom: '4px'
                }}></div>
            </div>
        </div>
    );
};

export default Logo;
