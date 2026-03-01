import { useEffect } from 'react'
import { useThemeStore } from '@/store/themeStore'

/** 将主题同步到 document，支持暗黑模式 */
export function useThemeEffect() {
  const theme = useThemeStore((s) => s.theme)
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])
}
