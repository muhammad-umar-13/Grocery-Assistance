import { useState, useRef } from 'react';

export function useOfflineSpeech(onTranscription: (text: string, isFinal: boolean) => void) {
  const [isRecording, setIsRecording] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  const startOfflineRecognition = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Offline mode requires Chrome/Edge/Safari.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsRecording(true);
    };

    recognition.onresult = (event: any) => {
      const result = event.results[event.results.length - 1];
      const text = result[0].transcript;
      onTranscription(text, result.isFinal);
    };

    recognition.onerror = (event: any) => {
      setError(`Offline Voice: ${event.error}`);
    };

    recognition.start();
    recognitionRef.current = recognition;
  };

  const stopOfflineRecognition = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setIsRecording(false);
  };

  return { startOfflineRecognition, stopOfflineRecognition, isRecording, error };
}
