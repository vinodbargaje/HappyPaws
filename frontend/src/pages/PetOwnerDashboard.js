import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Heart, LogOut, Search, CreditCard, User, Star, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import axios from 'axios';
import PaymentModal from '@/components/PaymentModal';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function PetOwnerDashboard() {
  const { user, logout, updateUser } = useAuth();
  const [engagements, setEngagements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showPayment, setShowPayment] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchEngagements();
  }, []);

  const fetchEngagements = async () => {
    try {
      const response = await axios.get(`${API}/engagements`);
      setEngagements(response.data);
    } catch (error) {
      toast.error('Failed to load engagements');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    toast.success('Logged out successfully');
  };

  const isPlanLimitReached = user?.plan === 'free' && user?.engagement_count >= 2;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFFDF9] via-[#FFF5F0] to-[#F0F4F8]">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-white/70 border-b border-orange-100/50">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/dashboard/owner" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center">
              <Heart className="w-6 h-6 text-white" fill="white" />
            </div>
            <span className="text-2xl font-fredoka font-bold text-foreground">PetConnect</span>
          </Link>
          <Button variant="ghost" onClick={handleLogout} className="rounded-full" data-testid="logout-btn">
            <LogOut className="w-5 h-5 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-fredoka font-bold mb-2" data-testid="dashboard-welcome">
            Welcome back, {user?.full_name}!
          </h1>
          <p className="text-muted-foreground font-quicksand">Manage your pet care needs from here</p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-orange-100/50 bg-white p-6" data-testid="plan-card">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <CreditCard className="w-6 h-6 text-primary" />
              </div>
              {user?.plan === 'free' && (
                <span className="px-3 py-1 bg-orange-100 text-primary rounded-full text-xs font-bold">FREE</span>
              )}
              {user?.plan === 'paid' && (
                <span className="px-3 py-1 bg-secondary/20 text-secondary rounded-full text-xs font-bold">PREMIUM</span>
              )}
            </div>
            <h3 className="font-nunito font-bold text-lg mb-1">Current Plan</h3>
            <p className="text-2xl font-fredoka font-bold text-primary mb-2">
              {user?.plan === 'free' ? 'Free Plan' : 'Premium Plan'}
            </p>
            <p className="text-sm text-muted-foreground mb-4">
              {user?.plan === 'free' 
                ? `${user?.engagement_count || 0} / 2 connections used`
                : 'Unlimited connections'}
            </p>
            {user?.plan === 'free' && (
              <Button 
                size="sm" 
                onClick={() => setShowPayment(true)} 
                className="rounded-full w-full"
                data-testid="upgrade-plan-btn"
              >
                Upgrade to Premium
              </Button>
            )}
          </div>

          <div className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-orange-100/50 bg-white p-6" data-testid="engagements-card">
            <div className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center mb-4">
              <Calendar className="w-6 h-6 text-secondary" />
            </div>
            <h3 className="font-nunito font-bold text-lg mb-1">Engagements</h3>
            <p className="text-2xl font-fredoka font-bold text-secondary">{engagements.length}</p>
            <p className="text-sm text-muted-foreground">Active connections</p>
          </div>

          <div className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-orange-100/50 bg-white p-6" data-testid="pets-card">
            <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center mb-4">
              <Heart className="w-6 h-6 text-accent" />
            </div>
            <h3 className="font-nunito font-bold text-lg mb-1">Your Pets</h3>
            <p className="text-2xl font-fredoka font-bold text-accent">{user?.number_of_pets || 0}</p>
            <p className="text-sm text-muted-foreground">{user?.pet_types?.join(', ')}</p>
          </div>
        </div>

        {/* Plan Limit Warning */}
        {isPlanLimitReached && (
          <div className="mb-6 p-4 bg-orange-50 border-2 border-primary rounded-xl" data-testid="plan-limit-warning">
            <h3 className="font-nunito font-bold text-primary mb-2">Free Plan Limit Reached!</h3>
            <p className="text-sm text-muted-foreground mb-3">
              You've used all 2 free connections. Upgrade to Premium for unlimited access!
            </p>
            <Button onClick={() => setShowPayment(true)} size="sm" className="rounded-full" data-testid="upgrade-now-btn">
              Upgrade Now
            </Button>
          </div>
        )}

        {/* Actions */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Link to="/search">
            <div className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-orange-100/50 bg-white p-8 hover:shadow-lg transition-all hover:scale-105 cursor-pointer" data-testid="search-caregivers-card">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center">
                  <Search className="w-7 h-7 text-primary" />
                </div>
                <div>
                  <h3 className="font-nunito font-bold text-xl mb-1">Find Caregivers</h3>
                  <p className="text-sm text-muted-foreground">Search for trusted pet caregivers nearby</p>
                </div>
              </div>
            </div>
          </Link>

          <div className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-orange-100/50 bg-white p-8">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-secondary/10 rounded-full flex items-center justify-center">
                <User className="w-7 h-7 text-secondary" />
              </div>
              <div>
                <h3 className="font-nunito font-bold text-xl mb-1">Profile</h3>
                <p className="text-sm text-muted-foreground">{user?.email}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Engagements List */}
        <div className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-orange-100/50 bg-white p-6">
          <h2 className="text-2xl font-fredoka font-bold mb-4" data-testid="engagements-heading">Your Engagements</h2>
          {loading ? (
            <p className="text-muted-foreground">Loading...</p>
          ) : engagements.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-4">No engagements yet</p>
              <Link to="/search">
                <Button className="rounded-full" data-testid="find-caregiver-btn">Find a Caregiver</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {engagements.map((engagement) => (
                <div key={engagement.id} className="p-4 border-2 border-gray-100 rounded-xl hover:border-primary/30 transition-all" data-testid={`engagement-${engagement.id}`}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-nunito font-bold text-lg">{engagement.caregiver?.full_name}</h3>
                      <p className="text-sm text-muted-foreground mb-2">{engagement.caregiver?.location}</p>
                      <div className="flex flex-wrap gap-2 mb-2">
                        {engagement.services?.map((service) => (
                          <span key={service} className="px-2 py-1 bg-secondary/10 text-secondary rounded-full text-xs font-semibold">
                            {service}
                          </span>
                        ))}
                      </div>
                      {engagement.notes && (
                        <p className="text-sm text-muted-foreground italic">"{engagement.notes}"</p>
                      )}
                    </div>
                    <div className="ml-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        engagement.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                        engagement.status === 'accepted' ? 'bg-green-100 text-green-700' :
                        engagement.status === 'declined' ? 'bg-red-100 text-red-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {engagement.status.toUpperCase()}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Payment Modal */}
      {showPayment && (
        <PaymentModal onClose={() => setShowPayment(false)} onSuccess={(updatedUser) => {
          updateUser(updatedUser);
          setShowPayment(false);
          toast.success('Successfully upgraded to Premium!');
        }} />
      )}
    </div>
  );
}