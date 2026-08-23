import { Navbar } from '../components/layout/Navbar'
import { Footer } from '../components/layout/Footer'
import { Hero } from '../components/landing/Hero'
import { PlatformSection } from '../components/landing/PlatformSection'
import { ProblemSection } from '../components/landing/ProblemSection'
import { HowItWorks } from '../components/landing/HowItWorks'
import { FeatureGrid } from '../components/landing/FeatureGrid'
import { ExtensionShowcase } from '../components/landing/ExtensionShowcase'
import { ProductShowcase } from '../components/landing/ProductShowcase'
import { ComparisonTable } from '../components/landing/ComparisonTable'
import { FutureSection } from '../components/landing/FutureSection'
import { FinalCTA } from '../components/landing/FinalCTA'

export const LandingPage = () => {
  return (
    <div className="bg-black min-h-screen antialiased">
      <Navbar />
      <main>
        <Hero />
        <PlatformSection />
        <ProblemSection />
        <HowItWorks />
        <FeatureGrid />
        <ExtensionShowcase />
        <ProductShowcase />
        <ComparisonTable />
        <FutureSection />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  )
}
