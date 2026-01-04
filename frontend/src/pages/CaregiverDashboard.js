import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Heart, LogOut, CreditCard, Calendar, Star, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import axios from 'axios';
import PaymentModal from '@/components/PaymentModal';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function CaregiverDashboard() {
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

  const handleAccept = async (engagementId) => {
    if (user?.plan === 'free' && user?.engagement_count >= 2) {
      toast.error('Free plan limit reached. Please upgrade!');
      setShowPayment(true);
      return;
    }

    try {
      await axios.put(`${API}/engagements/${engagementId}`, { status: 'accepted' });
      toast.success('Engagement accepted!');
      fetchEngagements();
      // Update user engagement count
      updateUser({ engagement_count: (user?.engagement_count || 0) + 1 });
    } catch (error) {
      if (error.response?.status === 402) {
        toast.error('Free plan limit reached. Please upgrade!');
        setShowPayment(true);
      } else {
        toast.error(error.response?.data?.detail || 'Failed to accept engagement');
      }
    }
  };

  const handleDecline = async (engagementId) => {
    try {
      await axios.put(`${API}/engagements/${engagementId}`, { status: 'declined' });
      toast.success('Engagement declined');
      fetchEngagements();
    } catch (error) {
      toast.error('Failed to decline engagement');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    toast.success('Logged out successfully');
  };

  const pendingEngagements = engagements.filter(e => e.status === 'pending');
  const acceptedEngagements = engagements.filter(e => e.status === 'accepted');

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFFDF9] via-[#FFF5F0] to-[#F0F4F8]">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-white/70 border-b border-orange-100/50">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/dashboard/caregiver" className="flex items-center gap-2">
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
            Welcome, {user?.full_name}!
          </h1>
          <p className="text-muted-foreground font-quicksand">Manage your caregiver services</p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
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
            <h3 className="font-nunito font-bold text-sm mb-1">Plan</h3>
            <p className="text-lg font-fredoka font-bold text-primary">
              {user?.plan === 'free' ? 'Free' : 'Premium'}
            </p>
            {user?.plan === 'free' && (
              <p className="text-xs text-muted-foreground mt-1">{user?.engagement_count || 0}/2 used</p>
            )}
          </div>

          <div className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-orange-100/50 bg-white p-6" data-testid="pending-card">
            <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center mb-4">
              <Calendar className="w-6 h-6 text-yellow-600" />
            </div>
            <h3 className="font-nunito font-bold text-sm mb-1">Pending</h3>
            <p className="text-lg font-fredoka font-bold text-yellow-600">{pendingEngagements.length}</p>
          </div>

          <div className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-orange-100/50 bg-white p-6" data-testid="accepted-card">
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="font-nunito font-bold text-sm mb-1">Accepted</h3>
            <p className="text-lg font-fredoka font-bold text-green-600">{acceptedEngagements.length}</p>
          </div>

          <div className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-orange-100/50 bg-white p-6" data-testid="rating-card">
            <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center mb-4">
              <Star className="w-6 h-6 text-accent" fill="currentColor" />
            </div>
            <h3 className="font-nunito font-bold text-sm mb-1">Rating</h3>
            <p className="text-lg font-fredoka font-bold text-accent">{user?.rating || 0} / 5</p>
            <p className="text-xs text-muted-foreground">{user?.total_reviews || 0} reviews</p>
          </div>
        </div>

        {/* Upgrade Banner */}
        {user?.plan === 'free' && user?.engagement_count >= 2 && (
          <div className="mb-6 p-4 bg-orange-50 border-2 border-primary rounded-xl" data-testid="upgrade-banner">
            <h3 className="font-nunito font-bold text-primary mb-2">Upgrade to Accept More Requests!</h3>
            <p className="text-sm text-muted-foreground mb-3">
              You've reached your free plan limit. Upgrade to Premium for unlimited engagements!
            </p>
            <Button onClick={() => setShowPayment(true)} size="sm" className="rounded-full" data-testid="upgrade-now-btn">
              Upgrade Now
            </Button>
          </div>
        )}

        {/* Pending Requests */}
        <div className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-orange-100/50 bg-white p-6 mb-8">
          <h2 className="text-2xl font-fredoka font-bold mb-4" data-testid="pending-heading">Pending Requests</h2>
          {loading ? (
            <p className="text-muted-foreground">Loading...</p>
          ) : pendingEngagements.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">No pending requests</p>
          ) : (
            <div className="space-y-4">
              {pendingEngagements.map((engagement) => (
                <div key={engagement.id} className="p-4 border-2 border-yellow-100 bg-yellow-50/30 rounded-xl" data-testid={`pending-engagement-${engagement.id}`}>
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-nunito font-bold text-lg">{engagement.owner?.full_name}</h3>
                      <p className="text-sm text-muted-foreground mb-2">{engagement.owner?.location} • {engagement.owner?.pet_types?.join(', ')}</p>
                      <div className="flex flex-wrap gap-2 mb-2">
                        {engagement.services?.map((service) => (
                          <span key={service} className="px-2 py-1 bg-secondary/10 text-secondary rounded-full text-xs font-semibold">
                            {service}
                          </span>
                        ))}
                      </div>
                      {engagement.notes && (
                        <p className="text-sm text-muted-foreground italic mt-2">"{engagement.notes}"</p>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      onClick={() => handleAccept(engagement.id)} 
                      className="rounded-full flex-1"
                      data-testid={`accept-btn-${engagement.id}`}
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Accept
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => handleDecline(engagement.id)}
                      className="rounded-full flex-1 border-2"
                      data-testid={`decline-btn-${engagement.id}`}
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      Decline
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Accepted Engagements */}
        <div className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-orange-100/50 bg-white p-6">
          <h2 className="text-2xl font-fredoka font-bold mb-4" data-testid="accepted-heading">Accepted Engagements</h2>
          {acceptedEngagements.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">No accepted engagements yet</p>
          ) : (
            <div className="space-y-4">
              {acceptedEngagements.map((engagement) => (
                <div key={engagement.id} className="p-4 border-2 border-green-100 bg-green-50/30 rounded-xl" data-testid={`accepted-engagement-${engagement.id}`}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-nunito font-bold text-lg">{engagement.owner?.full_name}</h3>
                      <p className="text-sm text-muted-foreground mb-2">{engagement.owner?.phone}</p>
                      <div className="flex flex-wrap gap-2">
                        {engagement.services?.map((service) => (
                          <span key={service} className="px-2 py-1 bg-secondary/10 text-secondary rounded-full text-xs font-semibold">
                            {service}
                          </span>
                        ))}
                      </div>
                    </div>
                    <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">
                      ACCEPTED
                    </span>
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