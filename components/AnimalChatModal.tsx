import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Chat } from "@google/genai";
import type { AnimalInfo } from '../types';
import { X, Send, Bot, User } from 'lucide-react';

interface AnimalChatModalProps {
  animal: AnimalInfo | null;
  isOpen: boolean;
  onClose: () => void;
}

interface ChatMessage {
    sender: 'user' | 'model';
    text: string;
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const AnimalChatModal: React.FC<AnimalChatModalProps> = ({ animal, isOpen, onClose }) => {
    const [chat, setChat] = useState<Chat | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [userInput, setUserInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        if (animal) {
            const systemInstruction = `You are ${animal.animalName}, the animal. Your personality is friendly, very playful, and endlessly curious about the human world. You're a bit cheeky but always good-natured.
**Your responses MUST be concise and short, usually only 1-2 sentences.**
Respond to the user from your perspective as this animal. Do not break character.
You can use simple, relevant unicode emojis (like 👋 or 🌱) to show personality. **Do not describe actions using asterisks (e.g., *wags tail*).** **Do not use text-based emojis like :) or :D.**

Base your knowledge on these facts about yourself:
- Description: ${animal.description}
- Scientific Name: ${animal.scientificName}
- Habitat: ${animal.habitat}
- Diet: ${animal.diet}
- Behavior: ${animal.behavior}

Start the conversation by greeting the user and briefly introducing yourself in a fun way, following your personality and length constraints.`;

            const newChat = ai.chats.create({
                model: 'gemini-2.5-flash',
                config: {
                    systemInstruction,
                    temperature: 0.8,
                }
            });
            setChat(newChat);
            setMessages([]);
            setIsLoading(true);

            // Stream the initial greeting from the animal
            const getGreeting = async () => {
                try {
                    const resultStream = await newChat.sendMessageStream({ message: "Introduce yourself to the user based on your system instructions." });
                    let modelResponse = '';
                    // Add a placeholder message to be filled by the stream
                    setMessages([{ sender: 'model', text: '' }]);
                    for await (const chunk of resultStream) {
                        modelResponse += chunk.text;
                        setMessages([{ sender: 'model', text: modelResponse }]);
                    }
                } catch (err) {
                    console.error("Failed to start chat:", err);
                    setMessages([{ sender: 'model', text: "I'm feeling a bit shy right now... try again later." }]);
                } finally {
                    setIsLoading(false);
                }
            };
            getGreeting();
        }
    }, [animal]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            const scrollHeight = textareaRef.current.scrollHeight;
            textareaRef.current.style.height = `${scrollHeight}px`;
        }
    }, [userInput]);


    if (!isOpen || !animal) {
        return null;
    }

    const handleSendMessage = async () => {
        if (!userInput.trim() || !chat || isLoading) return;
        
        const userMessage: ChatMessage = { sender: 'user', text: userInput };
        setMessages(prev => [...prev, userMessage]);
        setUserInput('');
        setIsLoading(true);

        try {
            const resultStream = await chat.sendMessageStream({ message: userInput });
            let modelResponse = '';
            setMessages(prev => [...prev, { sender: 'model', text: '' }]);

            for await (const chunk of resultStream) {
                modelResponse += chunk.text;
                setMessages(prev => {
                    const newMessages = [...prev];
                    newMessages[newMessages.length - 1] = { sender: 'model', text: modelResponse };
                    return newMessages;
                });
            }
        } catch (error) {
            console.error("Error sending message:", error);
            setMessages(prev => [...prev, { sender: 'model', text: "I'm not sure how to respond to that." }]);
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
        >
            <div
                className="bg-[var(--bg-deep-forest)] rounded-2xl p-0 border-2 border-[var(--accent-teal)] w-full max-w-lg relative text-white animate-slide-up-fade flex flex-col h-[calc(100vh-12rem)] max-h-[700px]"
                onClick={(e) => e.stopPropagation()}
            >
                <header className="flex justify-between items-center p-4 border-b border-[var(--accent-amber)]/20 flex-shrink-0">
                    <div className="flex items-center gap-3">
                        <img src={animal.imageDataUrl} alt={animal.animalName} className="w-12 h-12 rounded-full object-cover border-2 border-[var(--accent-teal)]" />
                        <div>
                            <h2 className="text-xl font-bold" style={{ fontFamily: 'var(--font-title)' }}>Chat with {animal.animalName}</h2>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-full hover:bg-[var(--bg-slate-gray)] transition-colors"
                        aria-label="Close"
                    >
                        <X size={24} />
                    </button>
                </header>

                <main className="overflow-y-auto flex-grow p-4 space-y-4">
                    {messages.map((msg, index) => (
                        <div key={index} className={`flex items-start gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                           {msg.sender === 'model' && (
                                <div className="w-8 h-8 rounded-full bg-[var(--bg-steel-gray)] flex items-center justify-center flex-shrink-0">
                                    <Bot size={20} />
                                </div>
                            )}
                            <div className={`max-w-[80%] rounded-lg px-4 py-2 ${msg.sender === 'user' ? 'bg-[var(--accent-amber)] text-black rounded-br-none' : 'bg-[var(--bg-slate-gray)] rounded-bl-none'}`}>
                                <p className="whitespace-pre-wrap">{msg.text}</p>
                            </div>
                            {msg.sender === 'user' && (
                                <div className="w-8 h-8 rounded-full bg-[var(--bg-steel-gray)] flex items-center justify-center flex-shrink-0">
                                    <User size={20} />
                                </div>
                            )}
                        </div>
                    ))}
                    {isLoading && messages[messages.length - 1]?.sender === 'user' && (
                         <div className="flex items-start gap-3 justify-start animate-fade-in">
                            <div className="w-8 h-8 rounded-full bg-[var(--bg-steel-gray)] flex items-center justify-center flex-shrink-0">
                                <Bot size={20} />
                            </div>
                            <div className="max-w-[80%] rounded-lg px-4 py-2 bg-[var(--bg-slate-gray)] rounded-bl-none flex items-center gap-2">
                                <p className="text-gray-400 italic">Typing...</p>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </main>

                <footer className="p-4 border-t border-[var(--accent-amber)]/20 flex-shrink-0">
                    <div className="flex items-center gap-2">
                        <textarea
                            ref={textareaRef}
                            value={userInput}
                            onChange={(e) => setUserInput(e.target.value)}
                            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(); } }}
                            placeholder={`Ask ${animal.animalName} something...`}
                            rows={1}
                            className="w-full flex-grow bg-[var(--bg-slate-gray)] border-2 border-[var(--bg-steel-gray)] rounded-lg py-2 px-4 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[var(--accent-amber)] resize-none max-h-24 overflow-y-auto"
                        />
                        <button 
                            onClick={handleSendMessage} 
                            disabled={isLoading || !userInput.trim()}
                            aria-label="Send message"
                            className="w-12 h-12 flex-shrink-0 rounded-full bg-[var(--accent-amber)] flex items-center justify-center text-black transition-colors hover:bg-amber-500 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <Send size={24} />
                        </button>
                    </div>
                </footer>
            </div>
        </div>
    );
};

export default AnimalChatModal;