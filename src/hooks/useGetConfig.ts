import { useCallback, useEffect, useState } from "react"
import { useAuthStore } from "../store/authStore"
import { readEnglishAgentHasConfigCookie, writeEnglishAgentHasConfigCookie } from "../utils/englishAgentConfigCookie"
import { englishAgentService } from "../services/englishAgent.service"

export const useGetConfig = () => {

    const user = useAuthStore((s) => s.user)
    const [englishAgentChecking, setEnglishAgentChecking] = useState(true)
    const [englishAgentHasConfig, setEnglishAgentHasConfig] = useState(true)

    useEffect(() => {
        const userId = user?.id
        if (!userId) {
          setEnglishAgentChecking(false)
          return
        }
    
        const cached = readEnglishAgentHasConfigCookie(userId)
        if (cached === true) {
          setEnglishAgentHasConfig(true)
          setEnglishAgentChecking(false)
          return
        }
    
        let cancelled = false
        setEnglishAgentChecking(true)

        ;(async () => {
          const { state, data } = await englishAgentService.getConfig()
          if (cancelled) return
          if (state) {
            writeEnglishAgentHasConfigCookie(userId, data?.hasConfig ?? false)
            setEnglishAgentHasConfig(data?.hasConfig ?? false)
          } else {
            setEnglishAgentHasConfig(true)
          }
          setEnglishAgentChecking(false)
        })()
    
        return () => {
          cancelled = true
        }
      }, [user?.id])

    const markEnglishAgentConfigured = useCallback(() => {
      const userId = user?.id
      if (userId) writeEnglishAgentHasConfigCookie(userId, true)
      setEnglishAgentHasConfig(true)
    }, [user?.id])

    return { englishAgentChecking, englishAgentHasConfig, markEnglishAgentConfigured }
}