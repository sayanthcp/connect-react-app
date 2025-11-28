import { useAuth } from '@/auth/AuthContext';
import { Button } from '@/components/ui/button';
import React from 'react';
import { useNavigate } from 'react-router-dom';
import secureLocalStorage from 'react-secure-storage';

// Component for the navigation bar
const Navbar: React.FC = () => {
    const { login } = useAuth();
    return (
        <header className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-8 py-5 lg:px-20">
            {/* Logo */}
            <div className="text-3xl font-extrabold tracking-tighter text-gray-900 select-none font-montserrat">
                Connect
            </div>

            {/* Get Started Button */}
            <Button
                onClick={login}
                variant="ordinary"
            >
                Sign In
            </Button>
        </header>
    );
};

// Component for the main hero section content
const HeroContent: React.FC = () => {
    const navigate = useNavigate();

    const handleRoute = () => {
        navigate('/register');
        secureLocalStorage.clear();
    }
    return (
        <div className="relative z-10 flex flex-col items-center justify-center pt-32 pb-40 text-center px-4">
            {/* Heading */}
            <h1 className="text-7xl font-extrabold tracking-tighter leading-none max-w-5xl">
                WHERE WAREHOUSES CONNECT
            </h1>

            {/* Subtext */}
            <p className="mt-6 text-lg md:text-xl text-gray-600 max-w-2xl">
                Whether you have space to offer or need one to store — our platform connects
                warehouse providers and seekers effortlessly. Rent, list, and manage spaces all in one place.
            </p>

            {/* Call to Action Button */}
            <Button className="mt-10 px-10 py-4 text-lg font-bold text-white transition duration-300 transform bg-pink-600 rounded-xl hover:bg-pink-700 shadow-xl shadow-pink-600/50 hover:scale-105 h-14 cursor-pointer" onClick={handleRoute}>
                Get started
            </Button>
        </div>
    );
};

// Main Page Component
const LandingPage: React.FC = () => {
    return (
        <div className="relative min-h-screen overflow-hidden bg-white">
            <Navbar />

            <main className="pt-24">
                <HeroContent />

                {/* --- Graphics Placeholder (Simulating 3D elements) --- */}
                <div className="absolute inset-0 z-0 pointer-events-none">

                    {/* Abstract Blue/Metal Structure on the Right (large curved element) */}
                    <div
                        className="absolute top-0 right-0 w-[800px] h-[800px] transform translate-x-1/4 -translate-y-1/4 
                           bg-gray-200/50 rounded-full rotate-45 opacity-20 
                           lg:w-[1200px] lg:h-[1200px] lg:translate-x-1/3 lg:-translate-y-1/3 
                           shadow-[0_0_100px_rgba(49,130,206,0.3)]"
                    >
                    </div>

                    {/* Simulated Gold Coin (Bottom Left) */}
                    <div className="absolute bottom-0 left-0 w-64 h-64 -mb-16 -ml-16 bg-yellow-500 rounded-full shadow-2xl opacity-70 lg:w-96 lg:h-96 lg:-mb-24 lg:-ml-24 transform rotate-12">
                        <div className="absolute inset-4 bg-yellow-600 rounded-full">
                            {/* Placeholder for Coin Crest/Texture */}
                            <div className="flex items-center justify-center h-full text-5xl font-bold text-yellow-300">₿</div>
                        </div>
                    </div>

                    {/* Simulated Silver Coin (Center Bottom) */}
                    <div className="absolute bottom-0 left-1/2 w-48 h-48 -translate-x-1/2 -mb-8 bg-gray-400 rounded-full shadow-xl opacity-80 lg:w-72 lg:h-72 lg:-mb-12">
                        <div className="absolute inset-3 bg-simple-text rounded-full">
                            {/* Placeholder for Coin Crest/Texture */}
                            <div className="flex items-center justify-center h-full text-4xl font-bold text-gray-300">€</div>
                        </div>
                    </div>

                    {/* Simulated Pink/Copper Coin (Bottom Right) */}
                    <div className="absolute bottom-0 right-0 w-56 h-56 -mb-12 -mr-12 bg-pink-400 rounded-full shadow-2xl opacity-70 lg:w-80 lg:h-80 lg:-mb-16 lg:-mr-16 transform -rotate-6">
                        <div className="absolute inset-4 bg-pink-500 rounded-full">
                            {/* Placeholder for Coin Crest/Texture */}
                            <div className="flex items-center justify-center h-full text-5xl font-bold text-pink-300">$</div>
                        </div>
                    </div>

                </div>
            </main>
        </div>
    );
};

export default LandingPage;