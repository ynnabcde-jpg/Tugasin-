import React from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { useUIStore } from '@/stores/useUIStore';

export const ConfirmDialog: React.FC = () => {
  const confirm = useUIStore((s) => s.confirm);
  const closeConfirm = useUIStore((s) => s.closeConfirm);

  const handleConfirm = async () => {
    const fn = confirm.onConfirm;
    closeConfirm();
    if (fn) await fn();
  };

  return (
    <Modal open={confirm.open} onClose={closeConfirm} title={confirm.title} maxWidthClass="max-w-md">
      <p className="text-sm leading-relaxed text-[#4A537E] dark:text-[#C5CEEC]">{confirm.message}</p>
      <div className="mt-5 flex justify-end gap-2">
        <Button variant="secondary" onClick={closeConfirm}>Batal</Button>
        <Button variant={confirm.danger ? 'danger' : 'primary'} onClick={handleConfirm}>
          {confirm.confirmLabel}
        </Button>
      </div>
    </Modal>
  );
};
