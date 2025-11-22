import React from 'react';
import { Flame } from 'lucide-react';

interface LayoutProps {
    children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
    return (
        <div className="min-h-screen flex flex-col relative overflow-hidden bg-narie-50">
            {/* Liquid Background Blobs */}
            <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
                <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-narie-200 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob"></div>
                <div className="absolute top-[20%] right-[-10%] w-96 h-96 bg-narie-300 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob animation-delay-2000"></div>
                <div className="absolute bottom-[-10%] left-[20%] w-96 h-96 bg-sage-300/40 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob animation-delay-4000"></div>
            </div>

            {/* Header */}
            <header className="w-full py-6 px-6 flex justify-center items-center z-20 sticky top-4">
                <div 
                    className="glass-panel px-6 py-2 rounded-full flex items-center gap-2 group cursor-pointer transition-all duration-300 hover:bg-white/50" 
                    onClick={() => window.location.hash = '#'}
                >
                    <Flame className="text-narie-600 w-5 h-5 group-hover:text-narie-800 transition-colors duration-300" />
                    <h1 className="font-serif text-xl tracking-[0.2em] text-narie-900 font-bold">NARIE</h1>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-grow flex flex-col relative z-10">
                {children}
            </main>

            {/* Footer */}
            <footer className="w-full py-8 text-center text-narie-400 text-xs font-sans z-10 relative">
                <p>&copy; {new Date().getFullYear()} Narie Candles. <span className="italic">Light up your soul.</span></p>
            </footer>
        </div>
    );
};

export default Layout;