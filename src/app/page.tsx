'use client'

import { useEffect, useRef } from 'react'
import { useAppStore } from '@/lib/store'
import { AppSessionProvider } from '@/components/dimar/auth/auth-provider'
import { GlobalErrorBoundary } from '@/components/dimar/error-boundary'
import { TopNav } from '@/components/dimar/topnav'
import { MarketplaceModule } from '@/components/dimar/modules/marketplace'
import { CartDrawer } from '@/components/dimar/cart-drawer'
import { DashboardModule } from '@/components/dimar/modules/dashboard'
import { AffiliatesModule } from '@/components/dimar/modules/affiliates'
import { SuppliersModule } from '@/components/dimar/modules/suppliers'
import { PartnersModule } from '@/components/dimar/modules/partners'
import { LogisticsModule } from '@/components/dimar/modules/logistics'
import { CrmModule } from '@/components/dimar/modules/crm'
import { EmailModule } from '@/components/dimar/modules/email'
import { AdsModule } from '@/components/dimar/modules/ads'
import { ApplicationsModule } from '@/components/dimar/modules/applications'
import { BenefitsModule } from '@/components/dimar/modules/benefits'
import { SocialModule } from '@/components/dimar/modules/social'
import { SocialStudioModule } from '@/components/dimar/modules/social-studio'
import { SocialBioModule } from '@/components/dimar/modules/social-bio'
import { SocialAutomationModule } from '@/components/dimar/modules/social-automation'
import { ImpulseModule } from '@/components/dimar/modules/impulse'
import { ImpulseWizardModule } from '@/components/dimar/modules/impulse-wizard'
import { WebExpressModule } from '@/components/dimar/modules/web-express'
import { SiteAdminModule } from '@/components/dimar/modules/site-admin'
import { ZonesModule } from '@/components/dimar/modules/zones'
import { GridModule } from '@/components/dimar/modules/grid'
import { BagPlanModule } from '@/components/dimar/modules/bag-plan'
import { PlanesModule } from '@/components/dimar/modules/planes'
import { FuerzaDeltaModule } from '@/components/dimar/modules/fuerza-delta'
import { DimarClubModule } from '@/components/dimar/modules/dimarclub'
import { CourierAppModule } from '@/components/dimar/modules/courier-app'
import { PubliBagsModule } from '@/components/dimar/modules/publibags'
import { ImpulsePymes360Module } from '@/components/dimar/modules/impulsepymes360'
import { CooperativaModule } from '@/components/dimar/modules/cooperativa'
import { SupplierBackofficeModule } from '@/components/dimar/modules/supplier-backoffice'
import { AffiliateBackofficeModule } from '@/components/dimar/modules/affiliate-backoffice'
import { PartnerBackofficeModule } from '@/components/dimar/modules/partner-backoffice'
import { AlertasCenterModule } from '@/components/dimar/modules/alertas-center'
import { FinanzasModule } from '@/components/dimar/modules/finanzas'
import { DirectorioModule } from '@/components/dimar/modules/directorio'
import { OfertasModule } from '@/components/dimar/modules/ofertas'
import { OfertasAdminModule } from '@/components/dimar/modules/ofertas-admin'
import { CpaTasksModule } from '@/components/dimar/modules/cpa-tasks'
import { CpaAdminModule } from '@/components/dimar/modules/cpa-admin'
import { AlbumModule } from '@/components/dimar/modules/album'
import { AlbumAdminModule } from '@/components/dimar/modules/album-admin'
import { PresentacionModule } from '@/components/dimar/modules/presentacion'
import { FeriasModule } from '@/components/dimar/modules/ferias'
import { EmbudosModule } from '@/components/dimar/modules/embudos'
import { FacturacionModule } from '@/components/dimar/modules/facturacion'
import { AiHubModule } from '@/components/dimar/modules/ai-hub'
import { FormulariosModule } from '@/components/dimar/modules/formularios'
import { EncuestasModule } from '@/components/dimar/modules/encuestas'
import { ResenasModule } from '@/components/dimar/modules/resenas'
import { CitasModule } from '@/components/dimar/modules/citas'
import { BandejaModule } from '@/components/dimar/modules/bandeja'
import { CursosModule } from '@/components/dimar/modules/cursos'
import { ChatModule } from '@/components/dimar/modules/chat'
import { ReservasModule } from '@/components/dimar/modules/reservas'
import { ReservasAdminModule } from '@/components/dimar/modules/reservas-admin'
import { BagInvestmentModule } from '@/components/dimar/modules/bag-investment'
import { DimaModule } from '@/components/dimar/modules/dima'
import { DimaAdminModule } from '@/components/dimar/modules/dima-admin'
import { ContentCreatorModule } from '@/components/dimar/modules/content-creator'
import { Footer } from '@/components/dimar/footer'
import { canAccessModule, defaultModuleForRole } from '@/lib/permissions'

export default function Home() {
  return (
    <GlobalErrorBoundary>
      <AppSessionProvider>
        <HomeContent />
      </AppSessionProvider>
    </GlobalErrorBoundary>
  )
}

function HomeContent() {
  const activeModule = useAppStore((s) => s.activeModule)
  const setModule = useAppStore((s) => s.setModule)
  const currentUser = useAppStore((s) => s.currentUser)
  const role = currentUser?.role
  const clearCart = useAppStore((s) => s.clearCart)

  // Limpiar carrito cuando cambia de usuario (login/logout/switch)
  const prevUserId = useRef<string | null>(null)
  useEffect(() => {
    const currentId = currentUser?.id || null
    if (prevUserId.current !== null && prevUserId.current !== currentId) {
      clearCart()
    }
    prevUserId.current = currentId
  }, [currentUser?.id, clearCart])

  // Detectar ?module=X en la URL y activar ese módulo
  // Ej: dimarclub.com/?module=tienda → activa el módulo marketplace
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      const moduleParam = params.get('module')
      if (moduleParam) {
        // Lista de módulos válidos
        const validModules = [
          'marketplace', 'dashboard', 'affiliates', 'suppliers', 'partners',
          'logistics', 'crm', 'email', 'ads', 'applications', 'benefits',
          'social', 'social-studio', 'social-bio', 'social-automation',
          'impulse', 'impulse-wizard', 'web-express', 'site-admin', 'zones',
          'grid', 'bag-plan', 'planes', 'fuerza-delta', 'dimarclub',
          'impulsepymes360', 'directorio', 'fuerza', 'automatizacion',
          'courier-app', 'cooperativa', 'supplier-backoffice', 'affiliate-backoffice',
          'partner-backoffice', 'alertas', 'finanzas', 'ofertas', 'ofertas-admin',
          'cpa-tasks', 'cpa-admin', 'album', 'album-admin', 'presentacion',
          'ferias', 'embudos', 'facturacion', 'ai-hub', 'formularios',
          'encuestas', 'resenas', 'citas', 'bandeja', 'cursos', 'chat',
          'reservas', 'reservas-admin', 'bag-investment', 'dima', 'dima-admin',
          'content-creator',
        ] as const
        if (validModules.includes(moduleParam as any)) {
          setModule(moduleParam as any)
          // Limpiar el query param sin recargar
          window.history.replaceState({}, '', '/')
        }
      }
    }
  }, [setModule])

  // Escuchar toasts
  useEffect(() => {
    const handler = (e: Event) => {
      const { msg, type } = (e as CustomEvent).detail
      import('sonner').then((s) => {
        if (type === 'error') s.toast.error(msg)
        else if (type === 'info') s.toast.info(msg)
        else if (type === 'warning') s.toast.warning(msg)
        else s.toast.success(msg)
      })
    }
    window.addEventListener('dimar-toast', handler)
    return () => window.removeEventListener('dimar-toast', handler)
  }, [])

  // Redirigir si no tiene acceso
  useEffect(() => {
    if (!canAccessModule(role, activeModule)) {
      setModule(role ? defaultModuleForRole(role) : 'marketplace')
    }
  }, [role, activeModule, setModule])

  const renderModule = () => {
    switch (activeModule) {
      case 'marketplace': return <MarketplaceModule />
      case 'dashboard': return <DashboardModule />
      case 'affiliates': return <AffiliatesModule />
      case 'suppliers': return <SuppliersModule />
      case 'partners': return <PartnersModule />
      case 'logistics': return <LogisticsModule />
      case 'crm': return <CrmModule />
      case 'email': return <EmailModule />
      case 'ads': return <AdsModule />
      case 'applications': return <ApplicationsModule />
      case 'benefits': return <BenefitsModule />
      case 'social': return <SocialModule />
      case 'social-studio': return <SocialStudioModule />
      case 'social-bio': return <SocialBioModule />
      case 'social-automation': return <SocialAutomationModule />
      case 'impulse': return <ImpulseModule />
      case 'impulse-wizard': return <ImpulseWizardModule />
      case 'web-express': return <WebExpressModule />
      case 'site-admin': return <SiteAdminModule />
      case 'zones': return <ZonesModule />
      case 'grid': return <GridModule />
      case 'bag-plan': return <BagPlanModule />
      case 'planes': return <PlanesModule />
      case 'fuerza-delta': return <FuerzaDeltaModule />
      case 'dimarclub': return <DimarClubModule />
      case 'courier-app': return <CourierAppModule />
      case 'publibags': return <PubliBagsModule />
      case 'impulsepymes360': return <ImpulsePymes360Module />
      case 'cooperativa': return <CooperativaModule />
      case 'supplier-backoffice': return <SupplierBackofficeModule />
      case 'affiliate-backoffice': return <AffiliateBackofficeModule />
      case 'partner-backoffice': return <PartnerBackofficeModule />
      case 'alertas': return <AlertasCenterModule />
      case 'finanzas': return <FinanzasModule />
      case 'directorio': return <DirectorioModule />
      case 'ofertas': return <OfertasModule />
      case 'ofertas-admin': return <OfertasAdminModule />
      case 'cpa-tasks': return <CpaTasksModule />
      case 'cpa-admin': return <CpaAdminModule />
      case 'album': return <AlbumModule />
      case 'album-admin': return <AlbumAdminModule />
      case 'presentacion': return <PresentacionModule />
      case 'ferias': return <FeriasModule />
      case 'embudos': return <EmbudosModule />
      case 'facturacion': return <FacturacionModule />
      case 'ai-hub': return <AiHubModule />
      case 'formularios': return <FormulariosModule />
      case 'encuestas': return <EncuestasModule />
      case 'resenas': return <ResenasModule />
      case 'citas': return <CitasModule />
      case 'bandeja': return <BandejaModule />
      case 'cursos': return <CursosModule />
      case 'chat': return <ChatModule />
      case 'reservas': return <ReservasModule />
      case 'reservas-admin': return <ReservasAdminModule />
      case 'bag-investment': return <BagInvestmentModule />
      case 'dima': return <DimaModule />
      case 'dima-admin': return <DimaAdminModule />
      case 'content-creator': return <ContentCreatorModule />
      default: return <MarketplaceModule />
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-background bg-pattern">
      <TopNav />
      <main className="flex-1 w-full">
        {renderModule()}
      </main>
      <Footer />
      <CartDrawer />
    </div>
  )
}
