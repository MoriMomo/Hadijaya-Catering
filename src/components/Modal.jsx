import { useLayoutEffect, useRef } from 'react';

// Native modal dialog: the browser traps focus, handles Escape and restores focus on close.
const Modal = ({ title, onCancel, children }) => {
    const ref = useRef(null);

    // Layout effect: its cleanup runs while the dialog is still in the page, so focus can be restored.
    useLayoutEffect(() => {
        const dialog = ref.current;
        dialog.showModal();
        return () => dialog.close();
    }, []);

    return (
        <dialog
            ref={ref}
            onCancel={onCancel}
            aria-labelledby="modal-title"
            className="m-auto w-[calc(100%-3rem)] max-w-sm animate-enter rounded-2xl bg-card p-6 text-ink backdrop:bg-ink/50"
        >
            <h2 id="modal-title" className="text-xl font-medium">{title}</h2>
            {children}
        </dialog>
    );
};

export default Modal;
