'use client'

import { ArrowRight, Search, Briefcase, Users, TrendingUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import Link from 'next/link'

interface HeroProps {
  className?: string
}

export function Hero({ className }: HeroProps) {

  return (
    <section className={cn(
      'relative overflow-hidden hero-gradient text-black',
      className
    )}>
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(122,193,65,0.1)_2px,transparent_2px)] bg-[length:80px_80px]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_70%,rgba(18,227,216,0.08)_1px,transparent_1px)] bg-[length:60px_60px]" />
      </div>
      
      <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <div className="space-y-8">
            <div className="space-y-4">
              <h1 className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold leading-tight">
                Find Your Next
                <span className="block text-brand-primary">
                  Dream Job
                </span>
                <span className="block text-2xl md:text-3xl lg:text-4xl text-semantic-info font-medium mt-2">
                  With LeanOn Hub
                </span>
              </h1>
              <p className="text-xl lg:text-2xl text-black leading-relaxed max-w-2xl">
                Connect with top employers and discover opportunities that match your skills and ambitions. 
                Join thousands of professionals who trust LeanOn Hub for their career journey.
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 lg:gap-6">
              <Link href="/register">
                <Button 
                  size="lg" 
                  className="bg-brand-primary hover:bg-brand-primary/90 text-white font-semibold px-8 py-4 text-lg shadow-brand-lg hover:shadow-brand-lg transform hover:-translate-y-1"
                >
                  Find Dream Jobs
                  <Search className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/register">
                <Button 
                  variant="outline" 
                  size="lg"
                  className="border-2 border-brand-secondary text-brand-secondary hover:bg-brand-secondary hover:text-white font-semibold px-8 py-4 text-lg transform hover:-translate-y-1 transition-all duration-200"
                >
                  Hire Top Talent
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-6 pt-8 border-t border-gray-200">
              <div className="text-center lg:text-left">
                <div className="text-2xl lg:text-3xl xl:text-4xl font-bold text-semantic-warning">15K+</div>
                <div className="text-sm text-black font-medium">Active Jobs</div>
              </div>
              <div className="text-center lg:text-left">
                <div className="text-2xl lg:text-3xl xl:text-4xl font-bold text-brand-secondary">50K+</div>
                <div className="text-sm text-black font-medium">Candidates</div>
              </div>
              <div className="text-center lg:text-left">
                <div className="text-2xl lg:text-3xl xl:text-4xl font-bold text-semantic-warning">2K+</div>
                <div className="text-sm text-black font-medium">Companies</div>
              </div>
            </div>
          </div>

          {/* Visual Elements */}
          <div className="relative hidden lg:block">
            <div className="relative z-10 grid grid-cols-2 gap-6">
              {/* Feature Cards */}
              <div className="space-y-6">
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border-2 border-semantic-info/20 shadow-brand hover:shadow-brand hover:-translate-y-1 transition-all duration-300">
                  <Briefcase className="h-10 w-10 text-semantic-info mb-4" />
                  <h3 className="font-semibold mb-2 text-black text-lg">Smart Matching</h3>
                  <p className="text-sm text-black">AI-powered job recommendations tailored to your skills</p>
                </div>
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border-2 border-brand-secondary/20 shadow-success hover:shadow-success hover:-translate-y-1 transition-all duration-300">
                  <TrendingUp className="h-10 w-10 text-brand-secondary mb-4" />
                  <h3 className="font-semibold mb-2 text-black text-lg">Career Growth</h3>
                  <p className="text-sm text-black">Track and accelerate your professional journey</p>
                </div>
              </div>
              
              <div className="space-y-6 pt-12">
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border-2 border-semantic-warning/30 hover:-translate-y-1 transition-all duration-300">
                  <Users className="h-10 w-10 text-semantic-warning mb-4" />
                  <h3 className="font-semibold mb-2 text-black text-lg">Network</h3>
                  <p className="text-sm text-black">Connect with industry leaders and peers</p>
                </div>
                <div className="bg-gradient-to-br from-brand-primary/10 to-semantic-info/10 backdrop-blur-sm rounded-2xl p-6 border-2 border-brand-primary/30 shadow-brand hover:-translate-y-1 transition-all duration-300">
                  <Search className="h-10 w-10 text-brand-primary mb-4" />
                  <h3 className="font-semibold mb-2 text-black text-lg">Easy Search</h3>
                  <p className="text-sm text-black">Find your dream job in just a few clicks</p>
                </div>
              </div>
            </div>

            {/* Background Decorations */}
            <div className="absolute -top-8 -right-8 w-80 h-80 bg-brand-primary/10 rounded-full blur-3xl animate-pulse-slow" />
            <div className="absolute -bottom-12 -left-12 w-72 h-72 bg-semantic-info/10 rounded-full blur-3xl animate-pulse-slow" />
            <div className="absolute top-1/2 right-1/4 w-48 h-48 bg-brand-secondary/10 rounded-full blur-2xl" />
          </div>
        </div>
      </div>

    </section>
  )
}