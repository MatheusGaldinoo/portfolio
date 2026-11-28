import { useId, useRef, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import './MediaPreview.css';

type MediaPreviewProps = {
  label: string;
  title: string;
  className: string;
  children: ReactNode;
  media: ReactNode;
};

export function MediaPreview({ label, title, className, children, media }: MediaPreviewProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [open, setOpen] = useState(false);

  return <>
    <button type="button" className={className} aria-label={label} aria-haspopup="dialog"
      onClick={() => {
        dialog.current?.showModal();
        setOpen(true);
      }}>
      {children}
    </button>
    <dialog ref={dialog} className="media-preview" aria-labelledby={titleId} onClose={() => setOpen(false)}
      onClick={event => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}>
      <div className="media-preview__content">
        <div className="media-preview__toolbar">
          <h2 id={titleId}>{title}</h2>
          <button type="button" aria-label="Fechar visualização" onClick={() => dialog.current?.close()}>
            <X size={22} aria-hidden="true" />
          </button>
        </div>
        {open && media}
      </div>
    </dialog>
  </>;
}
