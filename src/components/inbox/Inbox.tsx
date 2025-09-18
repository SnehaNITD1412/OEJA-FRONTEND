import React, { useState, useEffect } from 'react';
import MessageList from './MessageList';
import MessageView from './MessageView';
import MessageInput from './MessageInput';
import { apiFetch, api } from '../../api';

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
    const [conversations, setConversations] = useState<Conversation[]>([]);

    useEffect(() => {
        const loadConversations = async () => {
            try {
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
            } catch {
                // Failed to load conversations
            }
        };
        loadConversations();
    }, []);

    const handleSelectPatient = async (patientId: string) => {
        setSelectedPatientId(patientId);
        try {
            const rawMessages = await api.fetchMessagesForPatient(patientId);
            const normalized: NormalizedMessage[] = (rawMessages || []).map((m: unknown) => {
                const item = m as Record<string, unknown>;
                return {
                    id: String(item.id ?? item._id ?? Math.random()),
                    text: String(item.text ?? item.message ?? ''),
                    sender:
                        (String(item.sender ?? item.role) === 'doctor')
                            ? 'Doctor'
                            : 'Patient',
                    timestamp: String(item.createdAt ?? item.timestamp ?? new Date().toISOString()),
                } as NormalizedMessage;
            });
            setConversations(prev => prev.map(convo => (convo.patientId === patientId ? { ...convo, messages: normalized } : convo)));
        } catch {
            // Failed to load messages for patient
        }
    };

    const handleSendMessage = (text: string) => {
        if (!selectedPatientId) return;
        const optimistic: NormalizedMessage = {
            id: `tmp-${Date.now()}`,
            text,
            sender: 'Doctor',
            timestamp: new Date().toISOString(),
        };
        setConversations(prev => prev.map(convo => (convo.patientId === selectedPatientId ? { ...convo, messages: [...convo.messages, optimistic] } : convo)));
    };

    return (
        <div className="flex h-[calc(100vh-80px)] bg-gray-50 rounded-lg shadow-sm overflow-hidden">
            <MessageList threads={conversations} onSelectPatient={handleSelectPatient} selectedPatientId={selectedPatientId} />
                    <div className="flex-1 flex flex-col">
                        {selectedPatientId ? (
                            <>
                                <MessageView patientId={selectedPatientId} threads={conversations} />
                                <MessageInput patientId={selectedPatientId} onSendMessage={handleSendMessage} />
                            </>
                        ) : (
                            <div className="flex-1 flex items-center justify-center bg-white p-8 text-center">
                                <h3 className="text-lg font-medium text-gray-900 mb-2">No conversation selected</h3>
                                <p className="text-gray-500 max-w-md">Select a patient from the sidebar to view and send messages</p>
                            </div>
                        )}
                    </div>
        </div>
    );
};

export default Inbox;