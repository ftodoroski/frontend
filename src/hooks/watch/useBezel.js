import { useState, useRef, useEffect, useCallback } from 'react';

export function useBezel() {
    const [bezelData, setBezelData] = useState(null);
    const timerRef = useRef(null);
    const idCounterRef = useRef(0);

    const triggerBezel = useCallback((action, zone = 'center') => {
        if (timerRef.current) clearTimeout(timerRef.current);

        idCounterRef.current += 1;
        setBezelData({ id: idCounterRef.current, action, zone });

        timerRef.current = setTimeout(() => {
            setBezelData(null);
            timerRef.current = null;
        }, 800);
    }, []);

    useEffect(() => {
        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, []);

    return { bezelData, triggerBezel };
}