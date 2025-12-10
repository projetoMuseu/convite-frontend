import { useMutation } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { publicService } from '../services/publicService';
import { guestService } from '../services/guestService';
import type { GuestWithEvent } from '../types';

interface ValidateQRResult {
  guest: GuestWithEvent;
  guestCode: string;
}

export const useCheckIn = () => {
  // Validar QR Code
  const validateQRMutation = useMutation({
    mutationFn: async (qrData: string): Promise<ValidateQRResult> => {
      // Parse do QR Code (formato: eventSlug|guestCode|timestamp)
      const parts = qrData.split('|');
      
      if (parts.length !== 3) {
        throw new Error('QR Code inválido');
      }

      const [, guestCode] = parts;
      
      // Buscar convidado pela rota pública (retorna com event)
      const guest = await publicService.getGuestByCode(guestCode);
      
      return { guest, guestCode };
    },
  });

  // Realizar check-in
  const checkInMutation = useMutation({
    mutationFn: (code: string) => guestService.checkIn(code),
    onSuccess: () => {
      toast.success('Check-in realizado com sucesso! ✅');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Erro ao realizar check-in');
    },
  });

  return {
    validateQR: validateQRMutation.mutateAsync,
    checkIn: checkInMutation.mutate,
    isValidating: validateQRMutation.isPending,
    isCheckingIn: checkInMutation.isPending,
  };
};