import { Link } from 'react-router-dom';
import { Dog, Heart, Users, Shield, Star, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFFDF9] via-[#FFF5F0] to-[#F0F4F8]">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-white/70 border-b border-orange-100/50">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center">
              <Heart className="w-6 h-6 text-white" fill="white" />
            </div>
            <span className="text-2xl font-fredoka font-bold text-foreground">PetConnect</span>
          </div>
          <Link to="/login">
            <Button variant="ghost" className="rounded-full font-nunito font-semibold" data-testid="header-login-btn">
              Login
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-6 py-16 md:py-24">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-fredoka font-bold text-foreground leading-tight" data-testid="hero-heading">
              Find Trusted Pet Care in Your Neighborhood
            </h1>
            <p className="text-base sm:text-lg text-secondary-foreground/80 font-quicksand">
              Connect with loving pet caregivers who'll treat your furry friends like family. From daily walks to overnight sitting, we've got you covered.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/register/pet-owner">
                <Button size="lg" className="rounded-full shadow-md hover:-translate-y-0.5 transition-all duration-200 font-bold text-lg px-8 w-full sm:w-auto" data-testid="hero-owner-btn">
                  I'm a Pet Owner
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link to="/register/caregiver">
                <Button size="lg" variant="outline" className="rounded-full border-2 border-primary hover:bg-primary/10 transition-all duration-200 font-bold text-lg px-8 w-full sm:w-auto" data-testid="hero-caregiver-btn">
                  I'm a Caregiver
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
            </div>
          </div>
          <div className="relative">
            <div className="rounded-2xl overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.12)] border-4 border-white animate-bounce-slow">
              <img
                src="https://images.unsplash.com/photo-1759914915081-b206224de813?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzl8MHwxfHNlYXJjaHwyfHxoYXBweSUyMGRvZyUyMG93bmVyJTIwcGFya3xlbnwwfHx8fDE3Njc1MjIyNzJ8MA&ixlib=rb-4.1.0&q=85"
                alt="Happy Corgi smiling in a park"
                className="w-full h-auto"
                data-testid="hero-image"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-white py-16 md:py-24">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-fredoka font-bold text-center mb-12" data-testid="features-heading">
            Why Choose PetConnect?
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-orange-100/50 bg-white p-6 hover:shadow-lg transition-shadow hover:scale-105 duration-200" data-testid="feature-trusted">
              <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                <Shield className="w-7 h-7 text-primary" />
              </div>
              <h3 className="text-xl font-nunito font-semibold mb-2">Verified Caregivers</h3>
              <p className="text-muted-foreground font-quicksand">All caregivers are background checked and verified for your peace of mind.</p>
            </div>
            <div className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-orange-100/50 bg-white p-6 hover:shadow-lg transition-shadow hover:scale-105 duration-200" data-testid="feature-local">
              <div className="w-14 h-14 bg-secondary/10 rounded-full flex items-center justify-center mb-4">
                <Users className="w-7 h-7 text-secondary" />
              </div>
              <h3 className="text-xl font-nunito font-semibold mb-2">Local Community</h3>
              <p className="text-muted-foreground font-quicksand">Find trusted pet care right in your neighborhood.</p>
            </div>
            <div className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-orange-100/50 bg-white p-6 hover:shadow-lg transition-shadow hover:scale-105 duration-200" data-testid="feature-reviews">
              <div className="w-14 h-14 bg-accent/10 rounded-full flex items-center justify-center mb-4">
                <Star className="w-7 h-7 text-accent" />
              </div>
              <h3 className="text-xl font-nunito font-semibold mb-2">Real Reviews</h3>
              <p className="text-muted-foreground font-quicksand">Read honest reviews from other pet owners in your area.</p>
            </div>
            <div className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-orange-100/50 bg-white p-6 hover:shadow-lg transition-shadow hover:scale-105 duration-200" data-testid="feature-services">
              <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                <Dog className="w-7 h-7 text-primary" />
              </div>
              <h3 className="text-xl font-nunito font-semibold mb-2">All Services</h3>
              <p className="text-muted-foreground font-quicksand">From walks to boarding, find exactly what your pet needs.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 md:py-24 bg-gradient-to-r from-primary/10 via-secondary/10 to-accent/10">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-fredoka font-bold mb-6" data-testid="cta-heading">
            Ready to Get Started?
          </h2>
          <p className="text-lg text-muted-foreground mb-8 font-quicksand max-w-2xl mx-auto">
            Join thousands of happy pet owners and caregivers. Start free today!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register/pet-owner">
              <Button size="lg" className="rounded-full shadow-md hover:-translate-y-0.5 transition-all duration-200 font-bold text-lg px-8" data-testid="cta-owner-btn">
                Find a Caregiver
              </Button>
            </Link>
            <Link to="/register/caregiver">
              <Button size="lg" variant="secondary" className="rounded-full shadow-md hover:-translate-y-0.5 transition-all duration-200 font-bold text-lg px-8" data-testid="cta-caregiver-btn">
                Become a Caregiver
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground/5 py-8">
        <div className="container mx-auto px-6 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Heart className="w-5 h-5 text-primary" fill="currentColor" />
            <span className="font-fredoka font-bold text-lg">PetConnect</span>
          </div>
          <p className="text-sm text-muted-foreground font-quicksand">
            © 2025 PetConnect. Connecting pets with loving care.
          </p>
        </div>
      </footer>
    </div>
  );
}