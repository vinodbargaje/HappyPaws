import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Heart, ArrowLeft, Star, MapPin, Calendar, Clock, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import axios from 'axios';
import PaymentModal from '@/components/PaymentModal';
import RatingModal from '@/components/RatingModal';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function CaregiverProfile() {
  const { id } = useParams();
  const { user, updateUser } = useAuth();
  const [caregiver, setCaregiver] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showEngagementModal, setShowEngagementModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedServices, setSelectedServices] = useState([]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCaregiver();
  }, [id]);

  const fetchCaregiver = async () => {
    try {
      const response = await axios.get(`${API}/pet-caregivers/${id}`);
      setCaregiver(response.data);
    } catch (error) {
      toast.error('Failed to load caregiver profile');
    } finally {
      setLoading(false);
    }
  };

  const handleServiceToggle = (service) => {
    setSelectedServices(
      selectedServices.includes(service)
        ? selectedServices.filter((s) => s !== service)
        : [...selectedServices, service]
    );
  };

  const handleCreateEngagement = async () => {
    if (selectedServices.length === 0) {
      toast.error('Please select at least one service');
      return;
    }

    if (user?.plan === 'free' && user?.engagement_count >= 2) {
      toast.error('Free plan limit reached. Please upgrade!');
      setShowEngagementModal(false);
      setShowPaymentModal(true);
      return;
    }

    setSubmitting(true);
    try {
      await axios.post(`${API}/engagements`, {
        caregiver_id: id,
        services: selectedServices,
        notes: notes,
      });
      toast.success('Engagement request sent!');
      setShowEngagementModal(false);
      updateUser({ engagement_count: (user?.engagement_count || 0) + 1 });
      navigate('/dashboard/owner');
    } catch (error) {
      if (error.response?.status === 402) {
        toast.error('Free plan limit reached. Please upgrade!');
        setShowEngagementModal(false);
        setShowPaymentModal(true);
      } else {
        toast.error(error.response?.data?.detail || 'Failed to create engagement');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (!caregiver) {
    return <div className="flex items-center justify-center min-h-screen">Caregiver not found</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFFDF9] via-[#FFF5F0] to-[#F0F4F8]">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-white/70 border-b border-orange-100/50">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/search" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center">
              <Heart className="w-6 h-6 text-white" fill="white" />
            </div>
            <span className="text-2xl font-fredoka font-bold text-foreground">PetConnect</span>
          </Link>
          <Button variant="ghost" onClick={() => navigate('/search')} className="rounded-full" data-testid="back-btn">
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Profile Card */}
          <div className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.08)] border border-orange-100/50 bg-white p-8 mb-8">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h1 className="text-3xl sm:text-4xl font-fredoka font-bold mb-2" data-testid="caregiver-name">
                  {caregiver.full_name}
                </h1>
                <div className="flex items-center gap-2 text-muted-foreground mb-2">
                  <MapPin className="w-5 h-5" />
                  <span className="font-quicksand">{caregiver.location}</span>
                </div>
                <p className="text-muted-foreground font-quicksand">{caregiver.email}</p>
              </div>
              <div className="flex items-center gap-2 bg-accent/10 px-4 py-2 rounded-full">
                <Star className="w-6 h-6 text-accent" fill="currentColor" />
                <div>
                  <p className="text-2xl font-bold">{caregiver.rating || 0}</p>
                  <p className="text-xs text-muted-foreground">{caregiver.total_reviews || 0} reviews</p>
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4 mb-6">
              <div className="p-4 bg-primary/5 rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <Award className="w-5 h-5 text-primary" />
                  <span className="font-nunito font-semibold text-sm">Experience</span>
                </div>
                <p className="text-lg font-bold">{caregiver.experience_years} years</p>
              </div>
              <div className="p-4 bg-secondary/5 rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <MapPin className="w-5 h-5 text-secondary" />
                  <span className="font-nunito font-semibold text-sm">Service Radius</span>
                </div>
                <p className="text-lg font-bold">{caregiver.service_radius}</p>
              </div>
              <div className="p-4 bg-accent/5 rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <Calendar className="w-5 h-5 text-accent" />
                  <span className="font-nunito font-semibold text-sm">Availability</span>
                </div>
                <p className="text-sm font-bold">{caregiver.availability_days?.length || 0} days/week</p>
              </div>
            </div>

            {user?.role === 'pet_owner' && (
              <Button 
                onClick={() => setShowEngagementModal(true)} 
                size="lg" 
                className="w-full rounded-full shadow-md hover:-translate-y-0.5 transition-all duration-200 font-bold"
                data-testid="request-service-btn"
              >
                Request Service
              </Button>
            )}
          </div>

          {/* Services */}
          <div className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-orange-100/50 bg-white p-8 mb-8">
            <h2 className="text-2xl font-fredoka font-bold mb-4" data-testid="services-heading">Services Offered</h2>
            <div className="grid md:grid-cols-2 gap-3">
              {caregiver.services_offered?.map((service) => (
                <div key={service} className="p-3 bg-secondary/10 rounded-xl" data-testid={`service-${service}`}>
                  <span className="font-quicksand font-semibold text-secondary">{service}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Availability */}
          <div className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-orange-100/50 bg-white p-8 mb-8">
            <h2 className="text-2xl font-fredoka font-bold mb-4">Availability</h2>
            <div className="space-y-4">
              <div>
                <h3 className="font-nunito font-semibold mb-2 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-primary" />
                  Days
                </h3>
                <div className="flex flex-wrap gap-2">
                  {caregiver.availability_days?.map((day) => (
                    <span key={day} className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-semibold">
                      {day}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="font-nunito font-semibold mb-2 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-secondary" />
                  Time Slots
                </h3>
                <div className="flex flex-wrap gap-2">
                  {caregiver.availability_time_slots?.map((slot) => (
                    <span key={slot} className="px-3 py-1 bg-secondary/10 text-secondary rounded-full text-sm font-semibold">
                      {slot}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Certifications */}
          {caregiver.certifications && (
            <div className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-orange-100/50 bg-white p-8 mb-8">
              <h2 className="text-2xl font-fredoka font-bold mb-4">Certifications</h2>
              <p className="text-muted-foreground font-quicksand whitespace-pre-wrap">{caregiver.certifications}</p>
            </div>
          )}

          {/* Reviews */}
          <div className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-orange-100/50 bg-white p-8">
            <h2 className="text-2xl font-fredoka font-bold mb-4" data-testid="reviews-heading">Reviews</h2>
            {caregiver.ratings && caregiver.ratings.length > 0 ? (
              <div className="space-y-4">
                {caregiver.ratings.map((rating) => (
                  <div key={rating.id} className="p-4 border-2 border-gray-100 rounded-xl" data-testid={`review-${rating.id}`}>
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-nunito font-bold">{rating.owner_name}</h4>
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-accent" fill="currentColor" />
                        <span className="font-bold">{rating.rating}</span>
                      </div>
                    </div>
                    {rating.review && (
                      <p className="text-muted-foreground font-quicksand">"{rating.review}"</p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-center py-4">No reviews yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Engagement Modal */}
      <Dialog open={showEngagementModal} onOpenChange={setShowEngagementModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-fredoka font-bold">Request Service</DialogTitle>
          </DialogHeader>
          <div className="space-y-6 mt-4">
            <div>
              <Label className="font-nunito font-semibold mb-2 block">Select Services *</Label>
              <div className="grid md:grid-cols-2 gap-3">
                {caregiver.services_offered?.map((service) => (
                  <div
                    key={service}
                    onClick={() => handleServiceToggle(service)}
                    className={`p-3 rounded-xl border-2 cursor-pointer transition-all hover:scale-105 ${
                      selectedServices.includes(service)
                        ? 'border-secondary bg-secondary/10'
                        : 'border-gray-200 hover:border-secondary/50'
                    }`}
                    data-testid={`modal-service-${service}`}
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                        selectedServices.includes(service) 
                          ? 'bg-secondary border-secondary' 
                          : 'border-gray-300'
                      }`}>
                        {selectedServices.includes(service) && (
                          <svg className="w-3 h-3 text-white" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                            <path d="M5 13l4 4L19 7"></path>
                          </svg>
                        )}
                      </div>
                      <span className="font-quicksand text-sm">{service}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="notes" className="font-nunito font-semibold">Additional Notes</Label>
              <Textarea
                id="notes"
                placeholder="Any special instructions or details..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="rounded-xl border-2 border-gray-100 focus:border-orange-300 focus:ring-4 focus:ring-orange-100 transition-all min-h-24 mt-2"
                data-testid="engagement-notes-input"
              />
            </div>

            <Button
              onClick={handleCreateEngagement}
              disabled={submitting}
              className="w-full rounded-full font-bold"
              data-testid="submit-engagement-btn"
            >
              {submitting ? 'Sending...' : 'Send Request'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Payment Modal */}
      {showPaymentModal && (
        <PaymentModal
          onClose={() => setShowPaymentModal(false)}
          onSuccess={(updatedUser) => {
            updateUser(updatedUser);
            setShowPaymentModal(false);
            toast.success('Successfully upgraded to Premium!');
          }}
        />
      )}
    </div>
  );
}