import { useParams, useSearchParams, Navigate } from 'react-router-dom';
import { useState } from 'react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  Calendar,
  Clock,
  MapPin,
  CheckCircle,
  XCircle,
  Loader2,
  Mail,
  Phone,
} from 'lucide-react';
import { usePublicGuest } from '../../hooks/usePublicGuest';
import { Button } from '../../components/ui/Button';
import { QRCodeDisplay } from '../../components/public/QRCodeDisplay';
import { CompanionForm } from '../../components/public/CompanionForm';

export const PublicConfirmationPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const codeFromUrl = searchParams.get('code') || '';
  
  const [enteredCode, setEnteredCode] = useState(codeFromUrl);
  const [codeSubmitted, setCodeSubmitted] = useState(!!codeFromUrl);

  const {
    guest,
    qrCode,
    isLoading,
    confirmPresence,
    declinePresence,
    addCompanion,
    removeCompanion,
    isConfirming,
    isDeclining,
    isAddingCompanion,
    isRemovingCompanion,
  } = usePublicGuest(codeSubmitted ? enteredCode : undefined);

  const handleCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (enteredCode.trim()) {
      setCodeSubmitted(true);
    }
  };

  const handleConfirm = () => {
    confirmPresence(enteredCode);
  };

  const handleDecline = () => {
    declinePresence(enteredCode);
  };

  // Redirect se não tem slug
  if (!slug) {
    return <Navigate to="/login" replace />;
  }

  // Form para inserir código
  if (!codeSubmitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center p-4">
        <div className="card max-w-md w-full">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold text-primary mb-2">
              🎉 Confirmar Presença
            </h1>
            <p className="text-gray-600">Digite seu código de convite</p>
          </div>

          <form onSubmit={handleCodeSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Código do Convite
              </label>
              <input
                type="text"
                value={enteredCode}
                onChange={(e) => setEnteredCode(e.target.value.toUpperCase())}
                placeholder="Ex: XLR8"
                maxLength={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg font-mono text-center text-2xl uppercase focus:ring-2 focus:ring-primary focus:border-transparent"
                required
              />
              <p className="mt-2 text-sm text-gray-500 text-center">
                Código único de 4 caracteres
              </p>
            </div>

            <Button type="submit" variant="primary" className="w-full" size="lg">
              Continuar
            </Button>
          </form>
        </div>
      </div>
    );
  }

  // Loading
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center">
        <div className="text-center text-white">
          <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4" />
          <p>Carregando...</p>
        </div>
      </div>
    );
  }

  // Código inválido
  if (!guest) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center p-4">
        <div className="card max-w-md w-full text-center">
          <div className="text-6xl mb-4">❌</div>
          <h1 className="text-2xl font-bold text-primary mb-2">
            Código Inválido
          </h1>
          <p className="text-gray-600 mb-6">
            O código <span className="font-mono font-bold">{enteredCode}</span> não foi encontrado.
          </p>
          <Button
            variant="primary"
            className="w-full"
            onClick={() => {
              setCodeSubmitted(false);
              setEnteredCode('');
            }}
          >
            Tentar Novamente
          </Button>
        </div>
      </div>
    );
  }

  const event = guest.event;
  const eventDate = new Date(event.date);
  const isPast = eventDate < new Date();
  const isCancelled = event.status === 'CANCELLED';
  const isPending = guest.status === 'PENDING';
  const isConfirmed = guest.status === 'CONFIRMED';
  const isDeclined = guest.status === 'DECLINED';

  return (
    <div className="min-h-screen bg-secondary-light">
      {/* Header */}
      <header className="bg-gradient-to-r from-primary to-primary-dark text-white">
        <div className="max-w-4xl mx-auto px-4 py-8 text-center">
          <h1 className="text-4xl font-bold mb-2">{event.name}</h1>
          {event.description && (
            <p className="text-white/90">{event.description}</p>
          )}
        </div>
      </header>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Evento Cancelado */}
        {isCancelled && (
          <div className="card mb-6 bg-error/10 border-2 border-error">
            <div className="flex items-start gap-3">
              <XCircle className="h-6 w-6 text-error flex-shrink-0 mt-1" />
              <div>
                <h3 className="text-lg font-bold text-error mb-1">
                  Evento Cancelado
                </h3>
                <p className="text-error/80">
                  Infelizmente este evento foi cancelado pelo organizador.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Info do Convidado */}
        <div className="card mb-6">
          <h2 className="text-2xl font-bold text-primary mb-4">
            Olá, {guest.name}! 👋
          </h2>
          
          {/* Detalhes do Evento */}
          <div className="space-y-3 mb-6">
            <div className="flex items-start gap-3">
              <Calendar className="h-5 w-5 text-primary mt-0.5" />
              <div>
                <p className="font-medium text-gray-700">Data</p>
                <p className="text-gray-600">
                  {format(eventDate, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                  {isPast && ' (já ocorreu)'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="h-5 w-5 text-primary mt-0.5" />
              <div>
                <p className="font-medium text-gray-700">Horário</p>
                <p className="text-gray-600">{event.time}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-primary mt-0.5" />
              <div>
                <p className="font-medium text-gray-700">Local</p>
                <p className="text-gray-600">{event.location}</p>
              </div>
            </div>
          </div>

          {/* Status do Convite */}
          {isPending && !isCancelled && !isPast && (
            <div className="space-y-4">
              <p className="text-gray-700 font-medium">
                Você confirmará sua presença?
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={handleConfirm}
                  isLoading={isConfirming}
                  className="bg-success hover:bg-success/90"
                >
                  <CheckCircle className="mr-2 h-5 w-5" />
                  Sim, Confirmar Presença
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={handleDecline}
                  isLoading={isDeclining}
                  className="text-error hover:bg-error/10"
                >
                  <XCircle className="mr-2 h-5 w-5" />
                  Não Poderei Comparecer
                </Button>
              </div>
            </div>
          )}

          {isConfirmed && (
            <div className="p-4 bg-success/10 border-2 border-success rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="h-6 w-6 text-success" />
                <h3 className="text-lg font-bold text-success">
                  Presença Confirmada!
                </h3>
              </div>
              <p className="text-success/80">
                Sua presença foi confirmada em {format(new Date(guest.confirmedAt!), "dd/MM/yyyy 'às' HH:mm")}
              </p>
            </div>
          )}

          {isDeclined && (
            <div className="p-4 bg-gray-100 border-2 border-gray-300 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <XCircle className="h-6 w-6 text-gray-600" />
                <h3 className="text-lg font-bold text-gray-700">
                  Você não confirmou presença
                </h3>
              </div>
              <p className="text-gray-600 mb-3">
                Para alterar sua resposta, entre em contato com o organizador:
              </p>
              <div className="flex gap-2">
                {guest.email && (
                  <a href={`mailto:${guest.email}`}>
                    <Button variant="outline" size="sm">
                      <Mail className="mr-2 h-4 w-4" />
                      E-mail
                    </Button>
                  </a>
                )}
                {guest.phone && (
                  <a href={`https://wa.me/${guest.phone.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" size="sm">
                      <Phone className="mr-2 h-4 w-4" />
                      WhatsApp
                    </Button>
                  </a>
                )}
              </div>
            </div>
          )}
        </div>

        {/* QR Code (só para confirmados) */}
        {isConfirmed && qrCode && (
          <QRCodeDisplay
            qrCode={qrCode}
            guestName={guest.name}
            guestCode={guest.code}
          />
        )}

        {/* Acompanhante (só para confirmados ou pendentes) */}
        {(isConfirmed || isPending) && !isCancelled && (
          <div className="mt-6">
            <CompanionForm
              guest={guest}
              onAddCompanion={addCompanion}
              onRemoveCompanion={removeCompanion}
              isLoading={isAddingCompanion || isRemovingCompanion}
            />
          </div>
        )}
      </main>
    </div>
  );
};