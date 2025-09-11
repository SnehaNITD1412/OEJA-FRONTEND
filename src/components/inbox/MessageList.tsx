// src/components/MessageList.tsx
import React, { useMemo, useState } from 'react';
import MessageItem from './MessageItem';

interface ConversationThread {
    patientId: string;
    patientName: string;
    messages: Array<{ id: string; text: string; sender: 'Doctor' | 'Patient'; timestamp: string }>;
}

interface MessageListProps {
    threads: ConversationThread[];
    onSelectPatient: (patientId: string) => void;
    selectedPatientId: string | null;
}

const MessageList: React.FC<MessageListProps> = ({ threads, onSelectPatient, selectedPatientId }) => {
    const [query, setQuery] = useState('');
    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return threads;
        return threads.filter(t =>
            t.patientName.toLowerCase().includes(q) ||
            t.patientId.toLowerCase().includes(q) ||
            (t.messages[t.messages.length-1]?.text || '').toLowerCase().includes(q)
        );
    }, [threads, query]);
    return (
        <div className="w-80 border-r bg-white overflow-y-auto">
            <div className="sticky top-0 z-10 bg-white border-b p-4">
                <h2 className="text-xl font-bold text-gray-800">Messages</h2>
                <div className="mt-2 relative">
                    <input
                        type="text"
                        placeholder="Search conversations..."
                        value={query}
                        onChange={(e)=>setQuery(e.target.value)}
                        className="w-full pl-8 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                    <svg
                        className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                        />
                    </svg>
                </div>
            </div>
            <div className="divide-y">
                {filtered.map(thread => (
                    <MessageItem
                        key={thread.patientId}
                        thread={thread}
                        onSelectPatient={onSelectPatient}
                        isSelected={thread.patientId === selectedPatientId}
                    />
                ))}
                {filtered.length === 0 && (
                    <div className="p-4 text-sm text-gray-500">No conversations found</div>
                )}
            </div>
        </div>
    );
};

export default MessageList;