import { motion } from 'framer-motion'
import { Wifi, WifiOff } from 'lucide-react'
import { useHealth } from '@/api/queries'
import { AccountManager } from '@/components/AccountManager'
import { LanguageSelector } from '@/components/LanguageSelector'
import { useLanguage } from '@/contexts/LanguageContext'
import { cn } from '@/utils/cn'

export function Navbar() {
  const { data: health } = useHealth()
  const { t } = useLanguage()
  const isConnected = health?.aws_connection === 'ok'

  return (
    <motion.nav
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="fixed top-0 left-64 right-0 h-16 glass border-b border-dark-border z-30"
    >
      <div className="flex items-center justify-between h-full px-6">
        <div>
          <h2 className="text-xl font-bold text-white">{t('navbar.title')}</h2>
        </div>
        
        <div className="flex items-center space-x-4">
          <LanguageSelector />
          <AccountManager />
          <div className={cn(
            'flex items-center space-x-2 px-4 py-2 rounded-lg',
            isConnected ? 'bg-green-500/20' : 'bg-red-500/20'
          )}>
            {isConnected ? (
              <>
                <Wifi className="w-4 h-4 text-green-400" />
                <span className="text-sm text-green-400">{t('navbar.aws.connected')}</span>
              </>
            ) : (
              <>
                <WifiOff className="w-4 h-4 text-red-400" />
                <span className="text-sm text-red-400">{t('navbar.aws.disconnected')}</span>
              </>
            )}
          </div>
        </div>
      </div>
    </motion.nav>
  )
}

