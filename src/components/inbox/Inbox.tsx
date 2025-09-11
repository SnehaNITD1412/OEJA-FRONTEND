import React, { useState, useEffect } from 'react';
import MessageList from './MessageList';
import MessageView from './MessageView';
import MessageInput from './MessageInput';
import { apiFetch, api } from '../../api';

// Define types for data coming from the backend
type NormalizedMessage = {
    id: string;
    text: string;
    sender: 'Doctor' | 'Patient';
    timestamp: string;
};

interface Conversation {
    patientId: string;
    patientName: string;
    messages: NormalizedMessage[];
}

const Inbox: React.FC = () => {
    const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
    // 1. Fixed useState: removed dummyData and initialized with an empty array
    const [conversations, setConversations] = useState<Conversation[]>([]);
    
    // 2. Use useEffect to fetch conversations when the component loads
    useEffect(() => {
        const loadConversations = async () => {
            try {
                // Build conversation list from approved appointments
                const res = await apiFetch('/doctor/appointments?status=approved');
                const rows = (res?.data || []) as Array<{ patientId: string; patientName?: string }>;
                const uniqueByPatient = new Map<string, Conversation>();
                rows.forEach(r => {
                    if (!r?.patientId) return;
                    if (!uniqueByPatient.has(r.patientId)) {
                        uniqueByPatient.set(r.patientId, {
                            patientId: r.patientId,
                            patientName: r.patientName || r.patientId,
                            messages: [],
                        });
                    }
                });
                setConversations(Array.from(uniqueByPatient.values()));
            } catch (error) {
                console.error("Failed to fetch conversations", error);
            }
        };
        loadConversations();
    }, []);

    // 3. When a patient is selected, fetch their messages
    const handleSelectPatient = async (patientId: string) => {
        setSelectedPatientId(patientId);
        try {
            const rawMessages = await api.fetchMessagesForPatient(patientId);
            const normalized: NormalizedMessage[] = (rawMessages || []).map((m: any) => ({
                id: String(m.id || m._id || Math.random()),
                text: String(m.text || m.message || ''),
                sender: (m.sender === 'doctor' || m.role === 'doctor') ? 'Doctor' : 'Patient',
                timestamp: String(m.createdAt || m.timestamp || new Date().toISOString()),
            }));
            setConversations(prevConvos =>
                prevConvos.map(convo =>
                    convo.patientId === patientId ? { ...convo, messages: normalized } : convo
                )
            );
        } catch (error) {
            console.error(`Failed to fetch messages for ${patientId}`, error);
        }
    };

    // 4. Callback from MessageInput to update UI optimistically
    const handleSendMessage = (text: string) => {
        if (!selectedPatientId) return;
        const optimistic: NormalizedMessage = {
            id: `tmp-${Date.now()}`,
            text,
            sender: 'Doctor',
            timestamp: new Date().toISOString(),
        };
        setConversations(prevConvos =>
            prevConvos.map(convo =>
                convo.patientId === selectedPatientId
                    ? { ...convo, messages: [...convo.messages, optimistic] }
                    : convo
            )
        );
    };

    return (
        <div className="flex h-[calc(100vh-80px)] bg-gray-50 rounded-lg shadow-sm overflow-hidden">
            <MessageList 
                threads={conversations} // Now passing real data from state
                onSelectPatient={handleSelectPatient} 
                selectedPatientId={selectedPatientId}
            />
            <div className="flex-1 flex flex-col">
                {selectedPatientId ? (
                    <>
                        <MessageView patientId={selectedPatientId} threads={conversations} />
                        <MessageInput patientId={selectedPatientId} onSendMessage={handleSendMessage} />
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center bg-white p-8 text-center">
                        {/* ... No conversation selected UI ... */}
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No conversation selected</h3>
                        <p className="text-gray-500 max-w-md">
                            Select a patient from the sidebar to view and send messages
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Inbox;