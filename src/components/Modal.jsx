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
            className="m-auto w-[calc(100%-2.5rem)] max-w-sm animate-enter rounded-3xl bg-white p-6 text-daun backdrop:bg-daun/60"
        >
            <h2 id="modal-title" className="text-3xl">{title}</h2>
            {children}
        </dialog>
    );
};

export default Modal;
