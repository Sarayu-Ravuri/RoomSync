import { useState, useEffect, useCallback, useRef } from 'react';

import api, {
    getErrorMessage
} from '../services/api';

export default function useHouseholdData(
    householdId,
    resources
) {
    const [data, setData] = useState({});
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    const locked = useRef(false);

    const base = `/households/${householdId}`;

    const load = useCallback(async signal => {
        const names = resources.split(',');

        const results = await Promise.all(
            names.map(name =>
                api.get(`${base}/${name}`, { signal })
            )
        );

        if (!signal?.aborted) {
            setData(
                Object.fromEntries(
                    names.map((name, index) => [
                        name,
                        results[index].data
                    ])
                )
            );
        }

    }, [base, resources]);

    useEffect(() => {
        const controller = new AbortController();

        setLoading(true);
        setError('');

        load(controller.signal)
            .catch(error => {
                if (!controller.signal.aborted) {
                    setError(getErrorMessage(error));
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            });

        return () => controller.abort();

    }, [load]);

    const mutate = async action => {
if (locked.current || loading) return false;
        locked.current = true;
        setBusy(true);
        setError('');

        try {
            await action(base);

            try {
                await load();
            } catch {
                setError(
                    'Changes saved, but data could not be refreshed. Reload the page.'
                );
            }

            return true;

        } catch (error) {
            setError(getErrorMessage(error));
            return false;

        } finally {
            locked.current = false;
            setBusy(false);
        }
    };

    return {
        data,
        loading,
        busy: busy || loading,
        error,
        setError,
        mutate
    };
}