import React, { useState } from 'react';
import { Wand2, Video, Check, Loader2, ArrowRight, Sparkles, RefreshCw, ChevronLeft, Heart, Leaf, Feather, MessageCircle, HeartHandshake } from 'lucide-react';
import { generateGreeting, generateMoodVideo } from '../services/geminiService';
import { MessageData } from '../types';

const CreatorFlow: React.FC = () => {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        senderName: '',
        recipientName: '',
        tone: 'ấm áp, chân thành',
        context: '',
        message: '',
        videoUrl: '',
        theme: 'classic' as 'classic' | 'romance' | 'nature',
        interactionType: 'standard' as 'standard' | 'confession'
    });
    const [messageOptions, setMessageOptions] = useState<string[]>([]);
    const [isGeneratingText, setIsGeneratingText] = useState(false);
    const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
    const [generatedId, setGeneratedId] = useState<string | null>(null);

    const handleGenerateText = async () => {
        if (!formData.senderName || !formData.recipientName) return;
        setIsGeneratingText(true);
        setMessageOptions([]); // Clear previous options
        try {
            const extraContext = formData.interactionType === 'confession' 
                ? `Đây là một lời tỏ tình lãng mạn. ${formData.context}` 
                : formData.context;

            const p1 = generateGreeting(formData.senderName, formData.recipientName, formData.tone, extraContext);
            const p2 = generateGreeting(formData.senderName, formData.recipientName, "cảm xúc, sâu lắng", extraContext);
            const p3 = generateGreeting(formData.senderName, formData.recipientName, "ngắn gọn, tinh tế", extraContext);
            
            const results = await Promise.all([p1, p2, p3]);
            setMessageOptions(results);
            // Default to first one
            setFormData(prev => ({ ...prev, message: results[0] }));
        } catch (e) {
            alert("Không thể tạo lời chúc lúc này. Vui lòng thử lại.");
        } finally {
            setIsGeneratingText(false);
        }
    };

    const handleGenerateVideo = async () => {
        setIsGeneratingVideo(true);
        try {
            const themePrompts = {
                classic: "Elegant scented candle, soft beige aesthetic, minimalism, slow motion smoke",
                romance: "Romantic candlelight dinner, rose petals, warm bokeh, cinematic love atmosphere",
                nature: "Scented candle in forest, sunlight filtering through leaves, fresh aesthetic, zen vibes"
            };
            
            const basePrompt = themePrompts[formData.theme] || themePrompts.classic;
            const videoUrl = await generateMoodVideo(basePrompt);
            if (videoUrl) {
                setFormData(prev => ({ ...prev, videoUrl }));
            }
        } catch (e: any) {
            console.error(e);
            alert("Lỗi tạo video. Hãy đảm bảo bạn đã chọn API Key hợp lệ.");
        } finally {
            setIsGeneratingVideo(false);
        }
    };

    const handleFinalize = () => {
        const id = `NARIE-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
        const payload: MessageData = {
            id,
            senderName: formData.senderName,
            recipientName: formData.recipientName,
            message: formData.message,
            videoUrl: formData.videoUrl,
            theme: formData.theme,
            interactionType: formData.interactionType,
            createdAt: Date.now()
        };

        const existing = JSON.parse(localStorage.getItem('narie_messages') || '{}');
        existing[id] = payload;
        localStorage.setItem('narie_messages', JSON.stringify(existing));
        
        setGeneratedId(id);
        setStep(5);
    };

    const themes = [
        { id: 'classic', name: 'Tinh Tế', icon: Feather, color: 'bg-narie-200', text: 'text-narie-800' },
        { id: 'romance', name: 'Lãng Mạn', icon: Heart, color: 'bg-rose-200', text: 'text-rose-800' },
        { id: 'nature', name: 'Tự Nhiên', icon: Leaf, color: 'bg-emerald-200', text: 'text-emerald-800' }
    ];

    // Step 1: Information & Theme
    if (step === 1) {
        return (
            <div className="w-full max-w-lg mx-auto px-4 py-6 animate-fade-in-up">
                <div className="glass-panel rounded-[40px] p-8 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-narie-200 via-narie-400 to-narie-200 opacity-50"></div>
                    <h2 className="font-serif text-4xl text-narie-800 mb-2 text-center font-medium tracking-tight">Thiết Kế Quà Tặng</h2>
                    <p className="text-center text-narie-600 mb-8 font-sans text-xs uppercase tracking-widest opacity-70">Bước 1: Thông tin & Chủ đề</p>
                    
                    <div className="space-y-5">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[10px] font-bold text-narie-500 uppercase tracking-wider mb-2 ml-3">Người gửi</label>
                                <input 
                                    type="text" 
                                    className="w-full glass-input px-5 py-4 rounded-full focus:outline-none font-serif text-lg placeholder-narie-400/50"
                                    value={formData.senderName}
                                    onChange={e => setFormData({...formData, senderName: e.target.value})}
                                    placeholder="Tên bạn"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-narie-500 uppercase tracking-wider mb-2 ml-3">Người nhận</label>
                                <input 
                                    type="text" 
                                    className="w-full glass-input px-5 py-4 rounded-full focus:outline-none font-serif text-lg placeholder-narie-400/50"
                                    value={formData.recipientName}
                                    onChange={e => setFormData({...formData, recipientName: e.target.value})}
                                    placeholder="Tên người nhận"
                                />
                            </div>
                        </div>
                        
                        <div>
                            <label className="block text-[10px] font-bold text-narie-500 uppercase tracking-wider mb-3 ml-3">Chọn Chủ Đề Thiệp</label>
                            <div className="grid grid-cols-3 gap-3">
                                {themes.map((t) => (
                                    <button
                                        key={t.id}
                                        onClick={() => setFormData({...formData, theme: t.id as any})}
                                        className={`relative p-4 rounded-3xl border transition-all duration-300 flex flex-col items-center gap-2 group ${
                                            formData.theme === t.id 
                                            ? 'bg-white/60 border-narie-400 shadow-lg scale-105' 
                                            : 'bg-white/20 border-transparent hover:bg-white/40'
                                        }`}
                                    >
                                        <div className={`p-2 rounded-full ${t.color} ${t.text} bg-opacity-50`}>
                                            <t.icon className="w-5 h-5" />
                                        </div>
                                        <span className={`text-xs font-bold ${formData.theme === t.id ? 'text-narie-800' : 'text-narie-500'}`}>{t.name}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <button 
                            onClick={() => setStep(2)}
                            disabled={!formData.senderName || !formData.recipientName}
                            className="w-full bg-narie-800 text-white py-5 mt-4 rounded-full shadow-xl shadow-narie-300/50 hover:shadow-2xl hover:-translate-y-1 uppercase tracking-widest text-xs font-bold hover:bg-narie-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-3"
                        >
                            Tiếp Tục <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // Step 2: Context & Interaction Type
    if (step === 2) {
        return (
             <div className="w-full max-w-lg mx-auto px-4 py-8 animate-fade-in-up">
                <div className="glass-panel rounded-[40px] p-8">
                    <h2 className="font-serif text-3xl text-narie-800 mb-6 text-center">Bối Cảnh & Lời Nhắn</h2>
                    
                    <div className="space-y-4 mb-6">
                        {/* Interaction Type Toggle */}
                        <div>
                            <label className="block text-[10px] font-bold text-narie-500 uppercase tracking-wider mb-3 ml-3">Mục đích gửi tặng</label>
                            <div className="grid grid-cols-2 gap-3">
                                <button
                                    onClick={() => setFormData({...formData, interactionType: 'standard', tone: 'ấm áp'})}
                                    className={`p-3 rounded-full border text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                                        formData.interactionType === 'standard' 
                                        ? 'bg-narie-800 text-white border-narie-800 shadow-lg' 
                                        : 'bg-white/30 text-narie-600 border-white/50 hover:bg-white/60'
                                    }`}
                                >
                                    <MessageCircle className="w-4 h-4" />
                                    Gửi Lời Chúc
                                </button>
                                <button
                                    onClick={() => setFormData({...formData, interactionType: 'confession', tone: 'lãng mạn'})}
                                    className={`p-3 rounded-full border text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                                        formData.interactionType === 'confession' 
                                        ? 'bg-rose-500 text-white border-rose-500 shadow-lg shadow-rose-200' 
                                        : 'bg-white/30 text-narie-600 border-white/50 hover:bg-white/60'
                                    }`}
                                >
                                    <HeartHandshake className="w-4 h-4" />
                                    Lời Tỏ Tình
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="block text-[10px] font-bold text-narie-500 uppercase tracking-wider mb-2 ml-3">Dịp đặc biệt (Tùy chọn)</label>
                            <input 
                                type="text" 
                                className="w-full glass-input px-5 py-4 rounded-full focus:outline-none font-serif text-lg placeholder-narie-400/50"
                                value={formData.context}
                                onChange={e => setFormData({...formData, context: e.target.value})}
                                placeholder={formData.interactionType === 'confession' ? "Lý do bạn thích người ấy..." : "VD: Sinh nhật, Kỷ niệm..."}
                            />
                        </div>
                        <div>
                             <label className="block text-[10px] font-bold text-narie-500 uppercase tracking-wider mb-2 ml-3">Giọng văn mong muốn</label>
                             <div className="flex flex-wrap gap-2">
                                {['Ấm áp', 'Hài hước', 'Trang trọng', 'Lãng mạn', 'Sâu sắc'].map(tone => (
                                    <button 
                                        key={tone}
                                        onClick={() => setFormData({...formData, tone})}
                                        className={`px-4 py-2 rounded-full text-xs font-bold border transition-all ${formData.tone === tone ? 'bg-narie-800 text-white border-narie-800' : 'bg-white/30 text-narie-600 border-narie-200 hover:bg-white/60'}`}
                                    >
                                        {tone}
                                    </button>
                                ))}
                             </div>
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <button onClick={() => setStep(1)} className="w-12 h-12 flex items-center justify-center rounded-full bg-white/30 hover:bg-white/60 text-narie-600 transition-all">
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button 
                            onClick={() => {
                                handleGenerateText();
                                setStep(3);
                            }}
                            className="flex-1 bg-narie-800 text-white py-3 rounded-full shadow-lg uppercase tracking-widest text-xs font-bold hover:bg-narie-700 transition-all flex items-center justify-center gap-2"
                        >
                            <Sparkles className="w-4 h-4" />
                            Tạo Lời Nhắn AI
                        </button>
                    </div>
                </div>
             </div>
        );
    }

    // Step 3: Select Message Option
    if (step === 3) {
        return (
            <div className="w-full max-w-lg mx-auto px-4 py-8 animate-fade-in-up">
                <h2 className="font-serif text-3xl text-narie-800 mb-2 text-center">Chọn Thông Điệp</h2>
                <p className="text-center text-narie-500 mb-6 text-xs uppercase tracking-widest">Chọn 1 trong 3 gợi ý từ Narie AI</p>
                
                {isGeneratingText ? (
                    <div className="glass-panel p-12 rounded-[40px] flex flex-col items-center justify-center min-h-[300px]">
                        <Loader2 className="w-10 h-10 text-narie-600 animate-spin mb-4" />
                        <p className="text-narie-600 font-serif animate-pulse">Đang dệt nên những câu từ...</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {messageOptions.map((msg, idx) => (
                            <div 
                                key={idx}
                                onClick={() => setFormData({...formData, message: msg})}
                                className={`glass-panel p-6 rounded-[30px] cursor-pointer transition-all duration-300 transform hover:-translate-y-1 ${formData.message === msg ? 'border-narie-500 ring-2 ring-narie-300 bg-white/70' : 'hover:bg-white/50'}`}
                            >
                                <p className="font-serif text-lg text-narie-800 italic leading-relaxed">"{msg}"</p>
                                {formData.message === msg && (
                                    <div className="mt-3 flex justify-end">
                                        <span className="bg-narie-800 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">Đã chọn</span>
                                    </div>
                                )}
                            </div>
                        ))}
                        
                        <div className="glass-panel p-1 rounded-[30px] mt-6">
                             <textarea 
                                className="w-full h-24 p-4 bg-transparent resize-none outline-none font-serif text-narie-800 placeholder-narie-400"
                                placeholder="Hoặc tự viết lời chúc của riêng bạn..."
                                value={formData.message}
                                onChange={e => setFormData({...formData, message: e.target.value})}
                            />
                        </div>

                        <div className="flex gap-3 pt-4">
                             <button onClick={() => setStep(2)} className="w-1/3 glass-button rounded-full text-narie-600 font-bold text-xs uppercase tracking-widest">Quay Lại</button>
                             <button 
                                onClick={() => setStep(4)}
                                disabled={!formData.message}
                                className="w-2/3 bg-narie-800 text-white py-4 rounded-full shadow-lg uppercase tracking-widest text-xs font-bold hover:bg-narie-700 disabled:opacity-50 transition-all"
                            >
                                Tiếp Tục
                            </button>
                        </div>
                    </div>
                )}
            </div>
        );
    }

    // Step 4: Video Attachment
    if (step === 4) {
        return (
            <div className="w-full max-w-lg mx-auto px-4 py-8 animate-fade-in-up">
                <h2 className="font-serif text-3xl text-narie-800 mb-2 text-center">Thêm Cảm Xúc</h2>
                <p className="text-center text-narie-500 mb-8 font-sans text-xs uppercase tracking-widest">Video nền cho chủ đề {themes.find(t=>t.id === formData.theme)?.name}</p>

                <div className="space-y-6">
                    <div className="glass-panel p-6 rounded-[35px] shadow-xl">
                        <div className="flex items-center gap-3 mb-6">
                            <div className={`p-3 rounded-full shadow-sm ${themes.find(t=>t.id === formData.theme)?.color}`}>
                                <Video className={`w-5 h-5 ${themes.find(t=>t.id === formData.theme)?.text}`} />
                            </div>
                            <div>
                                <h3 className="font-serif text-lg text-narie-800 font-bold">Video AI (Veo)</h3>
                                <p className="text-xs text-narie-600">Tạo video độc bản cho khoảnh khắc này.</p>
                            </div>
                        </div>
                        
                        {formData.videoUrl && formData.videoUrl.includes('googlevideo') ? (
                            <div className="rounded-3xl overflow-hidden aspect-[9/16] max-h-80 mx-auto relative group mb-4 shadow-2xl border-4 border-white/30">
                                <video src={formData.videoUrl} autoPlay muted loop className="w-full h-full object-cover" />
                                <button 
                                    onClick={() => setFormData({...formData, videoUrl: ''})}
                                    className="absolute top-4 right-4 bg-white/20 backdrop-blur-md text-white p-3 rounded-full hover:bg-white/40 transition-all"
                                >
                                    <RefreshCw className="w-4 h-4" />
                                </button>
                            </div>
                        ) : (
                             <button 
                                onClick={handleGenerateVideo}
                                disabled={isGeneratingVideo}
                                className="w-full py-3 border-2 border-dashed border-narie-300/50 bg-white/20 hover:bg-white/40 rounded-[30px] text-narie-500 hover:border-narie-500 hover:text-narie-600 transition-all flex flex-col items-center justify-center gap-3 h-64 group"
                            >
                                {isGeneratingVideo ? (
                                    <>
                                        <div className="relative">
                                            <div className="w-12 h-12 rounded-full border-4 border-narie-200 border-t-narie-600 animate-spin"></div>
                                            <div className="absolute inset-0 flex items-center justify-center">
                                                <Sparkles className="w-4 h-4 text-narie-600" />
                                            </div>
                                        </div>
                                        <span className="text-xs font-sans animate-pulse">Đang tạo phép màu...</span>
                                    </>
                                ) : (
                                    <>
                                        <div className="p-4 bg-white/60 rounded-full group-hover:scale-110 transition-transform duration-300 shadow-sm">
                                            <Video className="w-6 h-6 text-narie-600" />
                                        </div>
                                        <span className="text-sm font-semibold">Bấm để tạo Video</span>
                                    </>
                                )}
                            </button>
                        )}
                        
                        {!formData.videoUrl && !isGeneratingVideo && (
                             <p className="text-center text-[10px] text-narie-400 mt-4 italic">
                                *Nếu không tạo video, thiệp sẽ dùng hình nền mặc định của chủ đề.
                             </p>
                        )}
                    </div>

                    <div className="flex gap-3 pt-2">
                         <button 
                            onClick={() => setStep(3)}
                            className="w-16 h-14 glass-button text-narie-600 rounded-full flex items-center justify-center hover:bg-white/40"
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button 
                            onClick={handleFinalize}
                            className="flex-1 bg-narie-800 text-white py-4 rounded-full uppercase tracking-widest text-xs font-bold hover:bg-narie-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-narie-300 hover:-translate-y-1"
                        >
                            <Check className="w-4 h-4" />
                            Hoàn Tất
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // Step 5: Success
    return (
        <div className="w-full max-w-md mx-auto px-6 py-12 animate-fade-in-up text-center">
            <div className="glass-panel p-10 rounded-[50px] shadow-2xl flex flex-col items-center relative overflow-hidden">
                 <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-white/20 to-transparent pointer-events-none"></div>
                <div className="inline-block p-5 bg-green-100/80 backdrop-blur-sm rounded-full mb-6 text-green-600 shadow-inner animate-float">
                    <Check className="w-10 h-10" />
                </div>
                <h2 className="font-serif text-4xl text-narie-800 mb-2">Thành Công!</h2>
                <p className="text-narie-600 mb-8 text-sm">
                    Quét mã QR hoặc chia sẻ mã bên dưới
                </p>
                
                <div 
                    className="bg-white/60 border-2 border-narie-400/30 border-dashed p-8 mb-8 relative group cursor-pointer rounded-[30px] w-full hover:bg-white transition-all duration-300 hover:scale-105 hover:shadow-lg" 
                    onClick={() => navigator.clipboard.writeText(generatedId || '')}
                >
                    <span className="font-mono text-4xl font-bold text-narie-800 tracking-wider">{generatedId}</span>
                    <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 bg-narie-800 px-4 py-1 rounded-full text-[10px] text-white font-bold shadow-lg uppercase tracking-wider">
                        Sao Chép
                    </div>
                </div>

                <div className="flex flex-col gap-3 w-full relative z-10">
                    <button 
                        onClick={() => window.location.hash = `#/view/${generatedId}`}
                        className="w-full bg-narie-800 text-white py-5 rounded-full uppercase tracking-widest text-xs font-bold hover:bg-narie-700 shadow-xl shadow-narie-200 transition-all transform hover:-translate-y-1 flex items-center justify-center gap-2"
                    >
                        Xem Thử Ngay <ArrowRight className="w-4 h-4" />
                    </button>
                    <button 
                        onClick={() => {
                            setStep(1);
                            setFormData({ senderName: '', recipientName: '', tone: 'ấm áp', context: '', message: '', videoUrl: '', theme: 'classic', interactionType: 'standard'});
                            setGeneratedId(null);
                            setMessageOptions([]);
                        }}
                        className="w-full text-narie-500 py-3 text-xs hover:text-narie-700 transition-colors font-medium"
                    >
                        Tạo lời chúc mới
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CreatorFlow;