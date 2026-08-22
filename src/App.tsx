import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from '@/features/auth/AuthContext'
import { ThemeProvider } from '@/components/common/ThemeProvider'
import { AppRouter } from '@/routes'
import { CenterIntroAnimation } from '@/components/common/CenterIntroAnimation'
import { UniversalAIAssistant } from '@/features/ai/UniversalAIAssistant'

import { ToastProvider } from '@/components/ui/Toast'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
    },
  },
})

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <ToastProvider>
            <CenterIntroAnimation />
            <AppRouter />
            <UniversalAIAssistant />
          </ToastProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  )
}

export default App
