import { useEffect } from 'react'

// Calls onClose when the user clicks outside the element in ref, or presses Escape.
// Used by small popups such as the create-board form and the board menu.
export function usePopoverClose(ref, onClose) {
    useEffect(() => {
        function onMouseDown(ev) {
            if (ref.current && !ref.current.contains(ev.target)) onClose()
        }
        function onKeyDown(ev) {
            if (ev.key === 'Escape') onClose()
        }
        document.addEventListener('mousedown', onMouseDown)
        document.addEventListener('keydown', onKeyDown)
        return () => {
            document.removeEventListener('mousedown', onMouseDown)
            document.removeEventListener('keydown', onKeyDown)
        }
    }, [ref, onClose])
}
