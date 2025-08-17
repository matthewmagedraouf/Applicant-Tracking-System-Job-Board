import { PageLayout } from '@/components/layout'
import { Hero } from '@/components/sections/hero'
import { Target, Zap, Briefcase } from 'lucide-react'

export default function Home() {
  return (
    <PageLayout containerized={false}>
      <Hero />
      
      {/* Features Section */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
        <div className="text-center space-y-12">
          <div className="space-y-6">
            <h2 className="text-4xl lg:text-5xl xl:text-6xl font-bold">
              <span className="text-black">Your Gateway to</span>
              <br />
              <span className="text-brand-primary">Career Success</span>
            </h2>
            <p className="text-xl lg:text-2xl text-black max-w-4xl mx-auto">
              Experience the future of recruitment with our intelligent ATS platform designed 
              for modern professionals and forward-thinking companies.
            </p>
          </div>

          {/* Feature Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-12 mt-16">
            <div className="bg-gradient-to-br from-semantic-info/10 to-brand-primary/10 p-8 rounded-2xl border-2 border-semantic-info/20 hover:shadow-brand transform hover:-translate-y-2 transition-all duration-300">
              <div className="w-16 h-16 bg-semantic-info/20 rounded-2xl flex items-center justify-center mb-6">
                <Target className="w-8 h-8 text-semantic-info" />
              </div>
              <h3 className="text-xl font-semibold text-black mb-4">Perfect Match</h3>
              <p className="text-black">AI-powered matching connects you with opportunities that align with your skills and career goals.</p>
            </div>

            <div className="bg-gradient-to-br from-brand-secondary/10 to-semantic-info/10 p-8 rounded-2xl border-2 border-brand-secondary/20 hover:shadow-success transform hover:-translate-y-2 transition-all duration-300">
              <div className="w-16 h-16 bg-brand-secondary/20 rounded-2xl flex items-center justify-center mb-6">
                <Zap className="w-8 h-8 text-brand-secondary" />
              </div>
              <h3 className="text-xl font-semibold text-black mb-4">Lightning Fast</h3>
              <p className="text-black">Apply to multiple positions with one click. No more repetitive forms or lengthy processes.</p>
            </div>

            <div className="bg-gradient-to-br from-semantic-warning/10 to-semantic-warning/10 p-8 rounded-2xl border-2 border-semantic-warning/30 hover:shadow-lg transform hover:-translate-y-2 transition-all duration-300">
              <div className="w-16 h-16 bg-semantic-warning/20 rounded-2xl flex items-center justify-center mb-6">
                <Briefcase className="w-8 h-8 text-semantic-warning" />
              </div>
              <h3 className="text-xl font-semibold text-black mb-4">Career Growth</h3>
              <p className="text-black">Track your applications, get feedback, and access resources to accelerate your career journey.</p>
            </div>
          </div>
        </div>
      </section>
    </PageLayout>
  )
}
