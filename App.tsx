import React, { useState, useEffect, useRef } from 'react';
import Layout from './components/Layout';
import CreatorFlow from './components/CreatorFlow';
import ReceiverView from './components/ReceiverView';
import { QrCode, ScanLine, X, ArrowRight } from 'lucide-react';

// Declare the global Html5QrcodeScanner type
declare const Html5QrcodeScanner: any;

const App: React.FC = () => {
    const [currentHash, setCurrentHash] = useState(window.location.hash);
    const [scanInput, setScanInput] = useState('');
    const [isScanning, setIsScanning] = useState(false);
    const scannerRef = useRef<any>(null);

    useEffect(() => {
        const handleHashChange = () => setCurrentHash(window.location.hash);
        window.addEventListener('hashchange', handleHashChange);
        return () => window.removeEventListener('hashchange', handleHashChange);
    }, []);

    // Initialize Scanner when isScanning becomes true
    useEffect(() => {
        if (isScanning) {
            const timeout = setTimeout(() => {
                try {
                    const scanner = new Html5QrcodeScanner(
                        "reader",
                        { fps: 10, qrbox: { width: 250, height: 250 } },
                        /* verbose= */ false
                    );
                    
                    scanner.render((decodedText: string) => {
                        setScanInput(decodedText);
                        setIsScanning(false);
                        scanner.clear();
                        navigate(`#/view/${decodedText}`);
                    }, (error: any) => {
                        // console.warn(error);
                    });
                    
                    scannerRef.current = scanner;
                } catch (e) {
                    console.error("Failed to initialize scanner", e);
                }
            }, 100);
            
            return () => clearTimeout(timeout);
        } else {
            if (scannerRef.current) {
                scannerRef.current.clear().catch((error: any) => console.error("Failed to clear scanner", error));
                scannerRef.current = null;
            }
        }
    }, [isScanning]);

    const navigate = (path: string) => {
        window.location.hash = path;
    };

    const handleScanSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (scanInput.trim()) {
            navigate(`#/view/${scanInput.trim()}`);
        }
    };

    // Routing Logic
    let content;
    if (currentHash === '#/create') {
        content = <CreatorFlow />;
    } else if (currentHash.startsWith('#/view/')) {
        const id = currentHash.replace('#/view/', '');
        content = <ReceiverView messageId={id} />;
    } else {
        // Landing Page
        content = (
            <div className="flex flex-col items-center justify-center flex-grow px-4 py-8 animate-fade-in-up relative z-10">
                <div className="text-center max-w-3xl mx-auto mb-12">
                    <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-white/40 backdrop-blur-sm border border-white/60 shadow-sm mb-8 animate-float">
                        <span className="w-2 h-2 rounded-full bg-narie-600"></span>
                        <span className="text-[10px] font-bold tracking-[0.3em] text-narie-800 uppercase">Scented Candles & Gifts</span>
                    </div>
                    
                    <h2 className="font-serif text-6xl md:text-8xl text-narie-900 mb-6 leading-none drop-shadow-sm tracking-tighter">
                        Narie <br/>
                        <span className="text-5xl md:text-6xl italic font-light text-transparent bg-clip-text bg-gradient-to-r from-narie-600 to-narie-800">Candle Stories</span>
                    </h2>
                    
                    <p className="font-sans text-narie-600 leading-loose max-w-md mx-auto mb-10 text-sm font-medium opacity-90">
                        Gửi gắm yêu thương qua từng ngọn nến. <br/> Tạo thiệp video 3D độc đáo chỉ với một lần quét.
                    </p>
                    
                    <div className="flex justify-center">
                        <button 
                            onClick={() => navigate('#/create')}
                            className="group relative px-10 py-5 rounded-full bg-narie-800 text-white overflow-hidden shadow-2xl shadow-narie-300 transition-all hover:scale-105"
                        >
                            <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform duration-500"></div>
                            <div className="relative flex items-center gap-3 uppercase tracking-widest text-xs font-bold">
                                <QrCode className="w-4 h-4" />
                                Tạo Quà Tặng
                            </div>
                        </button>
                    </div>
                </div>

                {/* QR Scan Section - Rounded Liquid Glass Card */}
                <div className="w-full max-w-md glass-panel p-1 rounded-[40px] relative overflow-hidden transform transition-all hover:scale-[1.01] duration-500 shadow-2xl shadow-narie-200/50">
                    <div className="bg-white/40 backdrop-blur-xl rounded-[36px] p-8 relative overflow-hidden">
                         {/* Decorative blobs inside card */}
                        <div className="absolute -top-10 -right-10 w-32 h-32 bg-narie-200 rounded-full mix-blend-multiply filter blur-2xl opacity-60 animate-blob"></div>
                        <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-blue-100 rounded-full mix-blend-multiply filter blur-2xl opacity-60 animate-blob animation-delay-2000"></div>

                        <h3 className="font-serif text-xl text-center text-narie-800 mb-6 flex items-center justify-center gap-2 relative z-10">
                            <ScanLine className="w-5 h-5 text-narie-600" />
                            Quét Mã Trải Nghiệm
                        </h3>
                        
                        <div className="flex flex-col gap-4 relative z-10">
                             <button 
                                type="button"
                                onClick={() => setIsScanning(true)}
                                className="w-full bg-white/60 hover:bg-white border border-white text-narie-800 py-4 rounded-full flex items-center justify-center gap-2 transition-all font-bold text-xs uppercase tracking-wider shadow-sm group"
                            >
                                <div className="p-1.5 bg-narie-800 rounded-full text-white group-hover:scale-110 transition-transform">
                                    <ScanLine className="w-3 h-3" />
                                </div>
                                Mở Camera
                            </button>

                            <div className="relative flex items-center justify-center">
                                <div className="h-[1px] bg-narie-800/10 w-full"></div>
                                <span className="absolute bg-white/50 px-3 py-1 text-[9px] text-narie-500 uppercase backdrop-blur-md rounded-full font-bold tracking-wider">Hoặc nhập mã</span>
                            </div>

                            <form onSubmit={handleScanSubmit} className="relative">
                                <input 
                                    type="text" 
                                    placeholder="VD: NARIE-ABC" 
                                    className="w-full bg-white/50 border border-white px-6 py-4 rounded-full text-narie-800 outline-none font-mono uppercase text-sm placeholder-narie-400 focus:bg-white focus:shadow-lg transition-all"
                                    value={scanInput}
                                    onChange={(e) => setScanInput(e.target.value)}
                                />
                                <button 
                                    type="submit"
                                    className="absolute right-2 top-2 bottom-2 bg-narie-800 text-white w-10 h-10 rounded-full hover:bg-narie-700 transition-all flex items-center justify-center shadow-md hover:scale-105"
                                >
                                    <ArrowRight className="w-4 h-4" />
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <Layout>
            {content}
            
            {/* Scanner Modal */}
            {isScanning && (
                <div className="fixed inset-0 z-[60] bg-narie-900/90 backdrop-blur-xl flex flex-col items-center justify-center p-6 animate-fade-in">
                    <div className="w-full max-w-sm bg-white rounded-[32px] overflow-hidden shadow-2xl relative border border-white/20">
                         <div className="p-5 flex justify-between items-center border-b border-gray-100 bg-narie-50/50 backdrop-blur-md">
                            <h3 className="font-serif text-narie-800 font-bold text-lg ml-2">Quét QR Code</h3>
                            <button 
                                onClick={() => setIsScanning(false)}
                                className="p-2 bg-white rounded-full hover:bg-gray-100 text-gray-500 shadow-sm transition-transform hover:rotate-90"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="p-4 bg-white">
                            <div id="reader" className="w-full rounded-2xl overflow-hidden border-2 border-narie-100"></div>
                            <p className="text-center text-[10px] uppercase tracking-wider text-gray-400 mt-6 mb-2 font-bold">
                                Đưa camera vào mã QR
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </Layout>
    );
};

export default App;