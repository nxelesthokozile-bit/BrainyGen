import React, { useState, useRef, useEffect } from 'react';
import { GenerationMode, GenerationResult } from '../types';
import { MODE_ICONS } from '../constants';
import { generateTextToImage, generateAudioToImage, generateImageToAudio, generateTextToVideo, generateImageToText } from '../services/gemini';
import { Wand2, Loader2, Play, AlertCircle, Upload, CheckCircle2, Mic, Image as ImageIcon, Save, Check } from 'lucide-react';

const modes = Object.values(GenerationMode);

interface GeneratorStudioProps {
    onSaveToProfile: (result: GenerationResult, title: string) => void;
}

export const GeneratorStudio: React.FC<GeneratorStudioProps> = ({ onSaveToProfile }) => {
  const [activeMode, setActiveMode] = useState<GenerationMode>(GenerationMode.TEXT_TO_IMAGE);
  const [inputText, setInputText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<string>('');
  
  // Save functionality state
  const [isSaved, setIsSaved] = useState(false);
  const [saveTitle, setSaveTitle] = useState('');
  const [showSaveInput, setShowSaveInput] = useState(false);

  // Audio Context for raw PCM playback (Image-to-Audio)
  const audioContextRef = useRef<AudioContext | null>(null);

  const playPcmAudio = async (base64Audio: string) => {
    try {
        if (!audioContextRef.current) {
            audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        }
        const ctx = audioContextRef.current;
        
        const binaryString = atob(base64Audio.replace(/^data:audio\/\w+;base64,/, ''));
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
            bytes[i] = binaryString.charCodeAt(i);
        }

        const dataInt16 = new Int16Array(bytes.buffer);
        const numChannels = 1;
        const frameCount = dataInt16.length / numChannels;
        const buffer = ctx.createBuffer(numChannels, frameCount, 24000);

        for (let channel = 0; channel < numChannels; channel++) {
            const channelData = buffer.getChannelData(channel);
            for (let i = 0; i < frameCount; i++) {
                channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
            }
        }

        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.start();
    } catch (e) {
        console.error("PCM playback failed, trying standard audio element fallback", e);
    }
  };


  const handleGenerate = async () => {
    setError(null);
    setResult(null);
    setIsGenerating(true);
    setIsSaved(false);
    setShowSaveInput(false);
    setProgress('Initializing AI...');

    try {
      if (activeMode === GenerationMode.TEXT_TO_VIDEO) {
        if (window.aistudio && window.aistudio.hasSelectedApiKey) {
            const hasKey = await window.aistudio.hasSelectedApiKey();
            if (!hasKey) {
                try {
                   await window.aistudio.openSelectKey();
                } catch (e) {
                    throw new Error("API Key selection cancelled or failed. Video generation requires a paid key.");
                }
            }
        }
      }

      let output: string = '';
      let type: GenerationResult['type'] = 'text';
      let defaultTitle = '';

      switch (activeMode) {
        case GenerationMode.TEXT_TO_IMAGE:
          if (!inputText) throw new Error("Please enter a text description.");
          setProgress('Generating image...');
          output = await generateTextToImage(inputText);
          type = 'image';
          defaultTitle = inputText.substring(0, 30);
          break;

        case GenerationMode.AUDIO_TO_IMAGE:
           if (!file) throw new Error("Please upload an audio file.");
           setProgress('Analyzing audio content...');
           output = await generateAudioToImage(file);
           type = 'image';
           defaultTitle = `Audio Visual: ${file.name}`;
           break;

        case GenerationMode.IMAGE_TO_AUDIO:
           if (!file) throw new Error("Please upload an image.");
           setProgress('Analyzing image and synthesizing speech...');
           const audioBase64 = await generateImageToAudio(file);
           output = audioBase64; 
           type = 'audio';
           defaultTitle = `Audio Explanation: ${file.name}`;
           break;

        case GenerationMode.TEXT_TO_VIDEO:
            if (!inputText) throw new Error("Please enter a video prompt.");
            setProgress('Generating video (this may take a minute)...');
            output = await generateTextToVideo(inputText);
            type = 'video';
            defaultTitle = inputText.substring(0, 30);
            break;

        case GenerationMode.IMAGE_TO_TEXT:
            if (!file) throw new Error("Please upload an image.");
            setProgress('Analyzing image...');
            output = await generateImageToText(file, inputText); 
            type = 'text';
            defaultTitle = `Analysis: ${file.name}`;
            break;
      }

      setResult({ type, content: output });
      setSaveTitle(defaultTitle);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsGenerating(false);
      setProgress('');
    }
  };

  const handleSaveClick = () => {
      if (!result) return;
      onSaveToProfile(result, saveTitle);
      setIsSaved(true);
      setShowSaveInput(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const renderInputSection = () => {
    const showTextInput = [GenerationMode.TEXT_TO_IMAGE, GenerationMode.TEXT_TO_VIDEO, GenerationMode.IMAGE_TO_TEXT].includes(activeMode);
    const showFileInput = [GenerationMode.AUDIO_TO_IMAGE, GenerationMode.IMAGE_TO_AUDIO, GenerationMode.IMAGE_TO_TEXT].includes(activeMode);
    
    let fileAccept = "image/*";
    if (activeMode === GenerationMode.AUDIO_TO_IMAGE) fileAccept = "audio/*";

    return (
      <div className="space-y-4">
        {showTextInput && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
                {activeMode === GenerationMode.IMAGE_TO_TEXT ? "Prompt (Optional)" : "Description Prompt"}
            </label>
            <textarea
              className="w-full p-3 border border-purple-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all min-h-[100px] bg-white resize-none"
              placeholder={activeMode === GenerationMode.TEXT_TO_VIDEO ? "Describe a video scene..." : "Describe what you want to generate..."}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            />
          </div>
        )}

        {showFileInput && (
          <div>
             <label className="block text-sm font-medium text-slate-700 mb-1">
                Upload {activeMode === GenerationMode.AUDIO_TO_IMAGE ? 'Audio' : 'Image'}
            </label>
            <div className="relative border-2 border-dashed border-purple-200 rounded-xl p-6 hover:bg-purple-50/50 transition-colors bg-white group cursor-pointer">
              <input 
                type="file" 
                accept={fileAccept}
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div className="flex flex-col items-center justify-center text-slate-400 group-hover:text-purple-500">
                {file ? (
                    <div className="flex items-center text-purple-600 font-medium">
                        <CheckCircle2 className="w-5 h-5 mr-2" />
                        {file.name}
                    </div>
                ) : (
                    <>
                        <Upload className="w-8 h-8 mb-2" />
                        <span className="text-sm">Click or drag file to upload</span>
                    </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in">
      {/* Controls */}
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-white rounded-2xl shadow-sm border border-purple-100 p-6">
            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
                <Wand2 className="w-5 h-5 mr-2 text-pink-500" />
                Generation Settings
            </h2>
            
            <div className="space-y-2 mb-6">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Mode</label>
                <div className="grid grid-cols-1 gap-2">
                    {modes.map((mode) => (
                        <button
                            key={mode}
                            onClick={() => {
                                setActiveMode(mode);
                                setFile(null);
                                setInputText('');
                                setResult(null);
                                setError(null);
                                setIsSaved(false);
                            }}
                            className={`flex items-center px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 text-left ${
                                activeMode === mode
                                ? 'bg-purple-600 text-white shadow-md shadow-purple-200'
                                : 'bg-slate-50 text-slate-600 hover:bg-purple-50 hover:text-purple-700'
                            }`}
                        >
                            <span className={`mr-3 p-1 rounded-full ${activeMode === mode ? 'bg-white/20' : 'bg-slate-200'}`}>
                                {MODE_ICONS[mode]}
                            </span>
                            {mode}
                        </button>
                    ))}
                </div>
            </div>

            {renderInputSection()}

            <button
                onClick={handleGenerate}
                disabled={isGenerating}
                className={`w-full mt-6 py-3 px-6 rounded-xl font-bold text-white shadow-lg transition-all transform active:scale-95 flex items-center justify-center ${
                    isGenerating 
                    ? 'bg-slate-300 cursor-not-allowed shadow-none' 
                    : 'bg-gradient-to-r from-purple-600 to-pink-500 hover:from-purple-700 hover:to-pink-600 shadow-purple-200'
                }`}
            >
                {isGenerating ? (
                    <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        {progress || 'Processing...'}
                    </>
                ) : (
                    <>
                        <Wand2 className="w-5 h-5 mr-2" />
                        Generate Content
                    </>
                )}
            </button>

            {error && (
                <div className="mt-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg flex items-start">
                    <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
                    {error}
                </div>
            )}
        </div>
      </div>

      {/* Output Display */}
      <div className="lg:col-span-2">
        <div className="bg-white rounded-2xl shadow-sm border border-purple-100 p-8 h-full min-h-[500px] flex flex-col relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-200 via-pink-200 to-purple-200"></div>
            
            {!result ? (
                <div className="flex-grow flex flex-col items-center justify-center text-slate-300">
                    <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                        <Wand2 className="w-10 h-10 text-slate-200" />
                    </div>
                    <p className="font-medium">Output will appear here</p>
                    <p className="text-sm">Select a mode and start generating</p>
                </div>
            ) : (
                <div className="flex-grow flex flex-col animate-fade-in">
                    <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
                        <h3 className="font-bold text-slate-800 text-lg">Result</h3>
                        <div className="flex items-center gap-2">
                            {isSaved ? (
                                <span className="text-green-600 text-sm font-medium flex items-center px-3 py-1 bg-green-50 rounded-full">
                                    <Check className="w-4 h-4 mr-1" /> Saved to Profile
                                </span>
                            ) : (
                                <div className="flex gap-2">
                                     {showSaveInput ? (
                                         <div className="flex items-center animate-fade-in">
                                            <input 
                                                value={saveTitle}
                                                onChange={(e) => setSaveTitle(e.target.value)}
                                                className="text-sm border rounded-l-lg px-2 py-1 outline-none focus:border-purple-500"
                                                placeholder="Enter title..."
                                            />
                                            <button 
                                                onClick={handleSaveClick}
                                                className="bg-purple-600 text-white text-sm px-3 py-1 rounded-r-lg hover:bg-purple-700"
                                            >
                                                Save
                                            </button>
                                         </div>
                                     ) : (
                                         <button 
                                            onClick={() => setShowSaveInput(true)}
                                            className="text-sm flex items-center text-purple-600 hover:bg-purple-50 px-3 py-1 rounded-full transition-colors font-medium"
                                         >
                                            <Save className="w-4 h-4 mr-1" /> Save to Profile
                                         </button>
                                     )}
                                </div>
                            )}
                            <span className="text-xs font-mono bg-purple-50 text-purple-600 px-2 py-1 rounded uppercase">
                                {result.type}
                            </span>
                        </div>
                    </div>

                    <div className="flex-grow flex items-center justify-center bg-slate-50/50 rounded-xl border border-slate-100 overflow-hidden relative">
                        {result.type === 'image' && (
                            <img src={result.content} alt="Generated" className="max-w-full max-h-[600px] object-contain shadow-lg rounded-lg" />
                        )}

                        {result.type === 'video' && (
                            <video controls className="max-w-full max-h-[600px] rounded-lg shadow-lg" autoPlay loop>
                                <source src={result.content} type="video/mp4" />
                                Your browser does not support the video tag.
                            </video>
                        )}

                        {result.type === 'audio' && (
                            <div className="text-center p-10">
                                <div className="w-32 h-32 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6 text-purple-600 animate-pulse">
                                    <Mic className="w-12 h-12" />
                                </div>
                                <h4 className="font-bold text-slate-800 mb-2">Audio Generated</h4>
                                <p className="text-slate-500 mb-6 text-sm">Click play to listen to the explanation</p>
                                <div className="flex justify-center gap-4">
                                     <button 
                                        onClick={() => playPcmAudio(result.content)}
                                        className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-full flex items-center font-medium transition-colors"
                                     >
                                        <Play className="w-4 h-4 mr-2" /> Play Audio
                                     </button>
                                     <a 
                                        href={result.content} 
                                        download="brainygen-audio.mp3" 
                                        className="border border-slate-200 hover:bg-slate-50 text-slate-600 px-6 py-2 rounded-full font-medium transition-colors"
                                     >
                                        Download
                                     </a>
                                </div>
                            </div>
                        )}

                        {result.type === 'text' && (
                            <div className="w-full h-full p-6 overflow-y-auto text-left">
                                <div className="prose prose-purple max-w-none">
                                    <p className="whitespace-pre-wrap text-slate-700 leading-relaxed">{result.content}</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};