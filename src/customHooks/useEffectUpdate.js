import { useEffect, useRef } from "react"


export const useEffectUpdate = (callBack, dependencies) => {

    const isFirstRender = useRef(true)

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false
            return
        }
        callBack()
        // Generic hook: the caller controls the dependency list
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, dependencies)
}