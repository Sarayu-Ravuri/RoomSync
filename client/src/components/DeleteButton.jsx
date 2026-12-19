import { useState } from 'react';
import { Trash2 } from 'lucide-react';

function DeleteButton({ onDelete, disabled }) {
    const [confirm, setConfirm] = useState(false);

    if (confirm) {
        return (
            <div className="delete-confirm">

                <button
                    className="btn-danger"
                    disabled={disabled}
                    onClick={async () => {
                        const success = await onDelete();

                        if (success) {
                            setConfirm(false);
                        }
                    }}
                >
                    Confirm
                </button>

                <button
                    className="text-button"
                    disabled={disabled}
                    onClick={() => setConfirm(false)}
                >
                    Cancel
                </button>

            </div>
        );
    }

    return (
        <button
            className="action-button danger"
            title="Delete"
            aria-label="Delete"
            disabled={disabled}
            onClick={() => setConfirm(true)}
        >
            <Trash2 size={17} />
        </button>
    );
}

export default DeleteButton;