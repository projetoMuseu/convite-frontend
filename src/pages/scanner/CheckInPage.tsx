import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, QrCode, Keyboard } from 'lucide-react';
import { useEventDetails } from '../../hooks/useEventDetails';
import { useCheckIn } from '../../hooks/useCheckIn';
import { QRCodeScanner } from '../../components/scanner/QRCodeScanner';
import { ManualCheckIn } from '../../components/scanner/ManualCheckIn';
import { CheckInResult } from '../../components/scanner/CheckInResult';
import { Button } from '../../components/ui/Button';
import type { GuestWithEvent } from '../../types';

export const CheckInPage = () => {
  const { id: eventId } = useParams<{ id: string }>();
  const { event, isLoading: isLoadingEvent } = useEventDetails(eventId!);
  const { validateQR, checkIn, isValidating } = useCheckIn();
  
  const [scannedGuest, setScannedGuest] = useState<GuestWithEvent | null>(null);
  const [validationMessage, setValidationMessage] = useState('');
  const [isValid, setIsValid] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [mode, setMode] = useState<'scanner' | 'manual'>('scanner');

  const performCheckIn = async (guest: GuestWithEvent, code: string): Promise<void> => {
    // 1. Validar se pertence ao evento atual
    if (!event) {
      setScannedGuest(null);
      setIsValid(false);
      setValidationMessage('Erro ao carregar dados do evento');
      setShowResult(true);
      return;
    }

    console.log('🔍 Validando evento:', {
      guestEventId: guest.event.id,
      currentEventId: event.id,
      match: guest.event.id === event.id,
    });

    if (guest.event.id !== event.id) {
      setScannedGuest(null); // NÃO salvar guest se não pertence ao evento
      setIsValid(false);
      setValidationMessage(`Este convidado pertence a outro evento: "${guest.event.name}"`);
      setShowResult(true);
      return;
    }

    // 2. Validar status do evento
    if (guest.event.status === 'CANCELLED') {
      setScannedGuest(guest);
      setIsValid(false);
      setValidationMessage('Este evento foi cancelado');
      setShowResult(true);
      return;
    }

    // 3. Validar status do convidado
    if (guest.status !== 'CONFIRMED') {
      setScannedGuest(guest);
      setIsValid(false);
      setValidationMessage('Convidado não confirmou presença');
      setShowResult(true);
      return;
    }

    // 4. Validar se já fez check-in
    if (guest.checkedInAt) {
      setScannedGuest(guest);
      setIsValid(false);
      setValidationMessage('Check-in já realizado anteriormente');
      setShowResult(true);
      return;
    }

    // 5. Validar data do evento
    const eventDate = new Date(event.date);
    const now = new Date();
    
    const eventDateOnly = new Date(eventDate.getFullYear(), eventDate.getMonth(), eventDate.getDate());
    const nowDateOnly = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    if (nowDateOnly < eventDateOnly) {
      const daysUntil = Math.ceil((eventDateOnly.getTime() - nowDateOnly.getTime()) / (1000 * 60 * 60 * 24));
      setScannedGuest(guest);
      setIsValid(false);
      setValidationMessage(`Check-in só poderá ser realizado no dia do evento (faltam ${daysUntil} dia${daysUntil > 1 ? 's' : ''})`);
      setShowResult(true);
      return;
    }

    // Todas validações passaram - realizar check-in
    try {
      checkIn(code);
      
      // Atualizar guest com check-in
      setScannedGuest({
        ...guest,
        checkedInAt: new Date().toISOString(),
      });
      
      setIsValid(true);
      setValidationMessage('Check-in realizado com sucesso!');
      setShowResult(true);
    } catch (checkInError) {
      const err = checkInError as Error;
      setScannedGuest(guest);
      setIsValid(false);
      setValidationMessage(err.message || 'Erro ao realizar check-in');
      setShowResult(true);
    }
  };

  const handleScan = async (qrData: string): Promise<void> => {
    try {
      setValidationMessage('Validando QR Code...');
      
      const result = await validateQR(qrData);
      const guest = result.guest;
      
      console.log('📱 QR Code escaneado:', {
        guestName: guest.name,
        guestCode: guest.code,
        guestEventName: guest.event.name,
        guestEventId: guest.event.id,
        currentEventId: event?.id,
      });

      await performCheckIn(guest, result.guestCode);
      
    } catch (error) {
      const err = error as Error;
      setScannedGuest(null);
      setIsValid(false);
      setValidationMessage(err.message || 'QR Code inválido');
      setShowResult(true);
    }
  };

  const handleManualCheckIn = async (code: string): Promise<void> => {
    try {
      setValidationMessage('Validando código...');
      
      const { publicService } = await import('../../services/publicService');
      const guest = await publicService.getGuestByCode(code);
      
      console.log('⌨️ Código digitado:', {
        guestName: guest.name,
        guestCode: guest.code,
        guestEventName: guest.event.name,
        guestEventId: guest.event.id,
        currentEventId: event?.id,
      });

      await performCheckIn(guest, code);
      
    } catch (error) {
      const err = error as Error;
      setScannedGuest(null);
      setIsValid(false);
      setValidationMessage(err.message || 'Código inválido');
      setShowResult(true);
    }
  };

  const handleCloseResult = (): void => {
    setShowResult(false);
    setScannedGuest(null);
    setValidationMessage('');
    setIsValid(false);
  };

  if (isLoadingEvent) {
    return (
      <div className="min-h-screen bg-secondary-light flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-secondary-light flex items-center justify-center">
        <div className="card max-w-md w-full text-center">
          <div className="text-6xl mb-4">😕</div>
          <h1 className="text-2xl font-bold text-primary mb-2">
            Evento Não Encontrado
          </h1>
          <Link to="/events">
            <Button variant="primary" className="mt-4">
              Voltar para Eventos
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary-light">
      <header className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <Link
            to={`/events/${eventId}`}
            className="inline-flex items-center gap-2 text-gray-600 hover:text-primary mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar para detalhes
          </Link>
          <div className="flex items-center gap-3">
            <QrCode className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-2xl font-bold text-primary">Check-in</h1>
              <p className="text-gray-600">{event.name}</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {!showResult ? (
          <>
            <div className="flex gap-2 mb-6">
              <Button
                variant={mode === 'scanner' ? 'primary' : 'outline'}
                onClick={() => setMode('scanner')}
                className="flex-1"
              >
                <QrCode className="mr-2 h-5 w-5" />
                Scanner QR Code
              </Button>
              <Button
                variant={mode === 'manual' ? 'primary' : 'outline'}
                onClick={() => setMode('manual')}
                className="flex-1"
              >
                <Keyboard className="mr-2 h-5 w-5" />
                Check-in Manual
              </Button>
            </div>

            {mode === 'scanner' ? (
              <div className="card">
                <h2 className="text-xl font-bold text-primary mb-6">
                  Escaneie o QR Code do Convidado
                </h2>
                <QRCodeScanner
                  onScan={handleScan}
                  onError={(error: string) => console.error('Scanner error:', error)}
                />
              </div>
            ) : (
              <ManualCheckIn
                onSubmit={handleManualCheckIn}
                isLoading={isValidating}
              />
            )}
          </>
        ) : (
          <CheckInResult
            guest={scannedGuest}
            isValid={isValid}
            message={validationMessage}
            onClose={handleCloseResult}
          />
        )}

        {isValidating && (
          <div className="card mt-4 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
            <p className="text-gray-600">Validando...</p>
          </div>
        )}
      </main>
    </div>
  );
};