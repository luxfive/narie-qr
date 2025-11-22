import React, { useEffect, useState } from 'react';
import { MessageData } from '../types';
import { Play, Pause, Volume2, VolumeX, Quote, Sparkles, Heart, Leaf, Send, MessageCircle } from 'lucide-react';

interface Props {
    messageId: string;
}

const ReceiverView: React.FC<Props> = ({ messageId }) => {
    const [data, setData] = useState<MessageData | null>(null);
    const [loading, setLoading] = useState(true);
    const [isPlaying, setIsPlaying] = useState(true);
    const [isMuted, setIsMuted] = useState(true);
    
    // Interaction State
    const [replyText, setReplyText] = useState('');
    const [showReplyInput, setShowReplyInput] = useState(false);
    const [hasResponded, setHasResponded] = useState(false);
    const [responseAnimation, setResponseAnimation] = useState<'none' | 'yes' | 'sent'>('none');

    const videoRef = React.useRef<HTMLVideoElement>(null);

    useEffect(() => {
        const stored = localStorage.getItem('narie_messages');
        if (stored) {
            const db = JSON.parse(stored);
            const msg = db[messageId];
            if (msg) {
                setData(msg);
                // Check if already responded
                if (msg.response) {
                    setHasResponded(true);
                }
            }
        }
        setTimeout(() => setLoading(false), 2000);
    }, [messageId]);

    const togglePlay = () => {
        if (videoRef.current) {
            if (isPlaying) videoRef.current.pause();
            else videoRef.current.play();
            setIsPlaying(!isPlaying);
        }
    };

    const toggleMute = () => {
        if (videoRef.current) {
            videoRef.current.muted = !isMuted;
            setIsMuted(!isMuted);
        }
    };

    const handleResponse = (answer: 'yes' | 'no' | undefined, text: string) => {
        if (!data) return;
        
        const updatedData = { ...data };
        updatedData.response = {
            answer,
            message: text,
            timestamp: Date.now()
        };

        // Save to local storage
        const stored = JSON.parse(localStorage.getItem('narie_messages') || '{}');
        stored[messageId] = updatedData;
        localStorage.setItem('narie_messages', JSON.stringify(stored));

        setData(updatedData);
        setHasResponded(true);

        if (answer === 'yes') {
            setResponseAnimation('yes');
        } else {
            setResponseAnimation('sent');
        }
    };

    if (loading) {
        return (
            <div className="fixed inset-0 bg-narie-50 flex flex-col items-center justify-center z-50 overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center opacity-30">
                    <div className="w-96 h-96 bg-narie-300 rounded-full mix-blend-multiply filter blur-3xl animate-blob"></div>
                    <div className="w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000"></div>
                </div>
                <div className="relative z-10 flex flex-col items-center">
                    <div className="w-24 h-24 border-4 border-white/50 border-t-narie-600 rounded-full animate-spin mb-6 backdrop-blur-md"></div>
                    <p className="font-serif text-narie-800 text-xl tracking-[0.2em] animate-pulse">NARIE</p>
                    <p className="text-narie-500 text-xs uppercase tracking-widest mt-2">Đang mở quà...</p>
                </div>
            </div>
        );
    }

    if (!data) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen px-6 text-center bg-narie-50">
                <div className="glass-panel p-10 rounded-[40px] shadow-2xl">
                    <h2 className="font-serif text-4xl text-narie-800 mb-4">Không tìm thấy</h2>
                    <p className="text-narie-500 mb-8">Mã quà tặng này có vẻ không tồn tại.</p>
                    <button 
                        onClick={() => window.location.hash = '#'}
                        className="bg-narie-800 text-white px-8 py-3 rounded-full uppercase text-xs font-bold tracking-wider hover:bg-narie-700 transition-all"
                    >
                        Về trang chủ
                    </button>
                </div>
            </div>
        );
    }

    // Theme Styling Logic
    const getThemeStyles = () => {
        switch (data.theme) {
            case 'romance':
                return {
                    bg: "bg-rose-900",
                    card: "bg-rose-500/10 border-rose-200/30 shadow-rose-900/40",
                    text: "text-rose-50",
                    accent: "text-rose-200",
                    icon: Heart,
                    overlay: "from-rose-900/80 via-rose-900/40 to-transparent"
                };
            case 'nature':
                return {
                    bg: "bg-emerald-900",
                    card: "bg-emerald-900/20 border-emerald-100/20 shadow-emerald-900/40",
                    text: "text-emerald-50",
                    accent: "text-emerald-200",
                    icon: Leaf,
                    overlay: "from-emerald-900/80 via-emerald-900/40 to-transparent"
                };
            default: // classic
                return {
                    bg: "bg-narie-900",
                    card: "bg-white/10 border-white/20 shadow-black/20",
                    text: "text-narie-50",
                    accent: "text-narie-200",
                    icon: Sparkles,
                    overlay: "from-narie-900/90 via-narie-900/40 to-narie-900/20"
                };
        }
    };

    const theme = getThemeStyles();
    const ThemeIcon = theme.icon;

    return (
        <div className={`relative w-full h-screen ${theme.bg} overflow-hidden`}>
            {/* Background Video or Default Image */}
            <div className="absolute inset-0 z-0 animate-fade-in">
                {data.videoUrl ? (
                    <video 
                        ref={videoRef}
                        src={data.videoUrl} 
                        autoPlay 
                        playsInline 
                        loop 
                        muted={isMuted}
                        className="w-full h-full object-cover opacity-90"
                    />
                ) : (
                    <div className={`w-full h-full bg-cover bg-center ${
                        data.theme === 'romance' ? "bg-[url('https://images.unsplash.com/photo-1516651029879-5dd2839f0269?q=80&w=1974&auto=format&fit=crop')]" :
                        data.theme === 'nature' ? "bg-[url('https://images.unsplash.com/photo-1602523961358-f9f03dd557db?q=80&w=1974&auto=format&fit=crop')]" :
                        "bg-[url('https://images.unsplash.com/photo-1602607207136-d664b43eb461?q=80&w=1974&auto=format&fit=crop')]"
                    }`}></div>
                )}
                <div className={`absolute inset-0 bg-gradient-to-t ${theme.overlay}`}></div>
                
                {/* Video Controls */}
                {data.videoUrl && (
                    <div className="absolute bottom-8 right-6 z-30 flex flex-col gap-4">
                         <button onClick={toggleMute} className="p-3 bg-white/10 backdrop-blur-xl border border-white/20 rounded-full text-white/80 hover:bg-white/30 hover:text-white transition shadow-xl">
                            {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                        </button>
                        <button onClick={togglePlay} className="p-3 bg-white/10 backdrop-blur-xl border border-white/20 rounded-full text-white/80 hover:bg-white/30 hover:text-white transition shadow-xl">
                            {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                        </button>
                    </div>
                )}
            </div>

            {/* Success Animations */}
            {responseAnimation === 'yes' && (
                <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center">
                    <div className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-20"></div>
                    <Heart className="w-64 h-64 text-rose-500 animate-bounce fill-rose-500 drop-shadow-2xl" />
                    <div className="absolute inset-0 overflow-hidden">
                        {[...Array(20)].map((_, i) => (
                            <div key={i} className="absolute animate-float" style={{
                                left: `${Math.random() * 100}%`,
                                bottom: '-10%',
                                animationDelay: `${Math.random() * 2}s`,
                                animationDuration: `${5 + Math.random() * 5}s`
                            }}>
                                <Heart className="w-8 h-8 text-rose-400 fill-rose-400 opacity-60" />
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Message Content - Layered Glass Card */}
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center px-6 pb-12">
                <div className={`max-w-md w-full backdrop-blur-2xl p-8 md:p-10 rounded-[40px] shadow-2xl text-center transform transition-all duration-1000 ${theme.card} animate-fade-in-up relative overflow-hidden group flex flex-col max-h-[85vh] overflow-y-auto no-scrollbar`}>
                    
                    {/* Decorative Shimmer */}
                    <div className="absolute top-0 left-[-100%] w-[50%] h-full bg-gradient-to-r from-transparent via-white/10 to-transparent transform skew-x-12 group-hover:translate-x-[400%] transition-transform duration-1000 ease-in-out pointer-events-none"></div>

                    <div className="mb-6 flex justify-center animate-float shrink-0">
                        <div className="p-4 bg-white/10 rounded-full border border-white/20 shadow-inner">
                            <ThemeIcon className={`${theme.accent} w-6 h-6`} />
                        </div>
                    </div>

                    <p className={`font-sans text-[10px] tracking-[0.3em] ${theme.accent} uppercase mb-6 font-bold opacity-0 animate-text-reveal shrink-0`} style={{animationDelay: '0.3s'}}>
                        Gửi đến {data.recipientName}
                    </p>

                    <div className="relative mb-8 shrink-0">
                        <Quote className={`absolute -top-6 -left-2 w-8 h-8 ${theme.accent} opacity-20 transform -scale-x-100`} />
                        <h1 className={`font-serif text-xl md:text-3xl ${theme.text} leading-relaxed italic drop-shadow-md opacity-0 animate-text-reveal`} style={{animationDelay: '0.6s'}}>
                            "{data.message}"
                        </h1>
                        <Quote className={`absolute -bottom-6 -right-2 w-8 h-8 ${theme.accent} opacity-20`} />
                    </div>

                    <div className={`w-24 h-[1px] bg-gradient-to-r from-transparent via-white/50 to-transparent mx-auto mb-6 opacity-0 animate-fade-in shrink-0`} style={{animationDelay: '0.9s'}}></div>

                    <div className="opacity-0 animate-text-reveal mb-8 shrink-0" style={{animationDelay: '1s'}}>
                         <p className={`font-sans text-[10px] tracking-[0.3em] ${theme.accent} uppercase font-bold`}>
                            Từ {data.senderName}
                        </p>
                        <p className={`font-sans text-[8px] tracking-widest ${theme.accent} opacity-60 mt-2`}>
                            {new Date(data.createdAt).toLocaleDateString('vi-VN')}
                        </p>
                    </div>

                    {/* Interactive Section */}
                    <div className="mt-auto pt-4 border-t border-white/10 animate-fade-in opacity-0" style={{animationDelay: '1.5s', animationFillMode: 'forwards'}}>
                        {hasResponded ? (
                            <div className="glass-panel p-4 rounded-2xl bg-white/10">
                                <p className={`${theme.text} font-serif italic text-lg mb-2`}>
                                    {data.response?.answer === 'yes' ? "Bạn đã đồng ý! ❤️" : "Đã gửi phản hồi thành công."}
                                </p>
                                {data.response?.message && (
                                    <p className={`${theme.accent} text-xs opacity-80`}>"{data.response.message}"</p>
                                )}
                            </div>
                        ) : (
                            <>
                                {data.interactionType === 'confession' ? (
                                    <div className="flex flex-col gap-3">
                                        <button 
                                            onClick={() => handleResponse('yes', '')}
                                            className="w-full bg-gradient-to-r from-rose-500 to-pink-600 text-white py-4 rounded-full shadow-lg shadow-rose-500/30 uppercase tracking-widest text-sm font-bold hover:scale-105 transition-all animate-pulse"
                                        >
                                            Đồng Ý ❤️
                                        </button>
                                        <button 
                                            onClick={() => setShowReplyInput(true)}
                                            className="w-full bg-white/10 text-white/80 py-3 rounded-full border border-white/20 uppercase tracking-widest text-xs font-bold hover:bg-white/20 transition-all"
                                        >
                                            Suy Nghĩ Thêm
                                        </button>
                                    </div>
                                ) : (
                                    !showReplyInput ? (
                                        <button 
                                            onClick={() => setShowReplyInput(true)}
                                            className={`w-full ${theme.card} ${theme.text} py-3 rounded-full border border-white/20 uppercase tracking-widest text-xs font-bold hover:bg-white/20 transition-all flex items-center justify-center gap-2`}
                                        >
                                            <Send className="w-3 h-3" />
                                            Gửi Lời Cảm Ơn
                                        </button>
                                    ) : null
                                )}

                                {showReplyInput && (
                                    <div className="mt-4 animate-fade-in-up">
                                        <textarea
                                            className="w-full bg-white/10 border border-white/20 rounded-2xl p-4 text-white placeholder-white/50 outline-none focus:bg-white/20 focus:border-white/40 transition-all text-sm mb-3 min-h-[80px]"
                                            placeholder={data.interactionType === 'confession' ? "Nhắn gì đó cho người ấy..." : "Nhập lời nhắn của bạn..."}
                                            value={replyText}
                                            onChange={(e) => setReplyText(e.target.value)}
                                        />
                                        <div className="flex gap-2">
                                            <button 
                                                onClick={() => setShowReplyInput(false)}
                                                className="px-4 py-2 rounded-full text-xs font-bold text-white/60 hover:bg-white/10 transition-all"
                                            >
                                                Hủy
                                            </button>
                                            <button 
                                                onClick={() => handleResponse(data.interactionType === 'confession' ? 'no' : undefined, replyText)}
                                                className="flex-1 bg-white text-narie-900 py-2 rounded-full text-xs font-bold uppercase tracking-wider shadow-lg hover:bg-gray-100 transition-all"
                                            >
                                                Gửi
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
                
                {!hasResponded && (
                    <button 
                        onClick={() => window.location.hash = '#'}
                        className="mt-6 text-white/40 text-[9px] uppercase tracking-[0.2em] hover:text-white transition-colors"
                    >
                        Tạo lời chúc mới
                    </button>
                )}
            </div>
        </div>
    );
};

export default ReceiverView;