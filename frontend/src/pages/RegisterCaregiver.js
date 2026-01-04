import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const SERVICES = [
  'Dog Walking',
  'Pet Sitting (Day)',
  'Pet Sitting (Overnight)',
  'Feeding & Watering',
  'Bathing & Grooming',
  'Basic Training',
  'Medication Administration',
  'Vet Visit Assistance',
  'Playtime & Exercise',
  'Pet Boarding',
];

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const TIME_SLOTS = ['Morning', 'Afternoon', 'Evening', 'Night'];

export default function RegisterCaregiver() {
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    phone: '',
    location: '',
    service_radius: '',
    experience_years: 0,
    services_offered: [],
    availability_days: [],
    availability_time_slots: [],
    certifications: '',
  });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleServiceToggle = (service) => {
    setFormData({
      ...formData,
      services_offered: formData.services_offered.includes(service)
        ? formData.services_offered.filter((s) => s !== service)
        : [...formData.services_offered, service],
    });
  };

  const handleDayToggle = (day) => {
    setFormData({
      ...formData,
      availability_days: formData.availability_days.includes(day)
        ? formData.availability_days.filter((d) => d !== day)
        : [...formData.availability_days, day],
    });
  };

  const handleTimeSlotToggle = (slot) => {
    setFormData({
      ...formData,
      availability_time_slots: formData.availability_time_slots.includes(slot)
        ? formData.availability_time_slots.filter((s) => s !== slot)
        : [...formData.availability_time_slots, slot],
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.services_offered.length === 0) {
      toast.error('Please select at least one service');
      return;
    }
    if (formData.availability_days.length === 0) {
      toast.error('Please select at least one available day');
      return;
    }
    if (formData.availability_time_slots.length === 0) {
      toast.error('Please select at least one time slot');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API}/auth/register/pet-caregiver`, formData);
      login(response.data.access_token, response.data.user);
      toast.success('Registration successful! Welcome to PetConnect!');
      navigate('/dashboard/caregiver');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFFDF9] via-[#FFF5F0] to-[#F0F4F8] py-12 px-6">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center">
              <Heart className="w-7 h-7 text-white" fill="white" />
            </div>
            <span className="text-3xl font-fredoka font-bold text-foreground">PetConnect</span>
          </Link>
          <h1 className="text-3xl sm:text-4xl font-fredoka font-bold text-foreground mb-2" data-testid="register-caregiver-heading">
            Join as a Pet Caregiver
          </h1>
          <p className="text-muted-foreground font-quicksand">Start earning by caring for pets in your community</p>
        </div>

        <div className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.08)] border border-orange-100/50 bg-white p-8">
          {/* Free Plan Badge */}
          <div className="mb-6 p-4 bg-gradient-to-r from-secondary/10 to-primary/10 rounded-xl border border-secondary/20">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <Check className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-nunito font-bold text-lg mb-1">Free Plan Included</h3>
                <p className="text-sm text-muted-foreground font-quicksand">
                  Accept 2 free engagement requests. Upgrade anytime for unlimited opportunities!
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="full_name" className="font-nunito font-semibold">Full Name *</Label>
                <Input
                  id="full_name"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  required
                  className="rounded-xl border-2 border-gray-100 focus:border-orange-300 focus:ring-4 focus:ring-orange-100 transition-all h-12"
                  data-testid="register-caregiver-name-input"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" className="font-nunito font-semibold">Email *</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="rounded-xl border-2 border-gray-100 focus:border-orange-300 focus:ring-4 focus:ring-orange-100 transition-all h-12"
                  data-testid="register-caregiver-email-input"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="password" className="font-nunito font-semibold">Password *</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className="rounded-xl border-2 border-gray-100 focus:border-orange-300 focus:ring-4 focus:ring-orange-100 transition-all h-12"
                  data-testid="register-caregiver-password-input"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone" className="font-nunito font-semibold">Phone Number *</Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  className="rounded-xl border-2 border-gray-100 focus:border-orange-300 focus:ring-4 focus:ring-orange-100 transition-all h-12"
                  data-testid="register-caregiver-phone-input"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="location" className="font-nunito font-semibold">Location (City) *</Label>
                <Input
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  required
                  className="rounded-xl border-2 border-gray-100 focus:border-orange-300 focus:ring-4 focus:ring-orange-100 transition-all h-12"
                  data-testid="register-caregiver-location-input"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="service_radius" className="font-nunito font-semibold">Service Radius *</Label>
                <Input
                  id="service_radius"
                  name="service_radius"
                  placeholder="e.g., 5km radius"
                  value={formData.service_radius}
                  onChange={handleChange}
                  required
                  className="rounded-xl border-2 border-gray-100 focus:border-orange-300 focus:ring-4 focus:ring-orange-100 transition-all h-12"
                  data-testid="register-caregiver-radius-input"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="experience_years" className="font-nunito font-semibold">Years of Experience *</Label>
              <Input
                id="experience_years"
                name="experience_years"
                type="number"
                min="0"
                value={formData.experience_years}
                onChange={handleChange}
                required
                className="rounded-xl border-2 border-gray-100 focus:border-orange-300 focus:ring-4 focus:ring-orange-100 transition-all h-12"
                data-testid="register-caregiver-experience-input"
              />
            </div>

            <div className="space-y-2">
              <Label className="font-nunito font-semibold">Services Offered *</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {SERVICES.map((service) => (
                  <div
                    key={service}
                    onClick={() => handleServiceToggle(service)}
                    className={`p-3 rounded-xl border-2 cursor-pointer transition-all hover:scale-105 ${
                      formData.services_offered.includes(service)
                        ? 'border-secondary bg-secondary/10'
                        : 'border-gray-200 hover:border-secondary/50'
                    }`}
                    data-testid={`caregiver-service-${service.toLowerCase().replace(/[\s/()]/g, '-')}`}
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                        formData.services_offered.includes(service) 
                          ? 'bg-secondary border-secondary' 
                          : 'border-gray-300'
                      }`}>
                        {formData.services_offered.includes(service) && (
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

            <div className="space-y-2">
              <Label className="font-nunito font-semibold">Available Days *</Label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {DAYS.map((day) => (
                  <div
                    key={day}
                    onClick={() => handleDayToggle(day)}
                    className={`p-3 rounded-xl border-2 cursor-pointer transition-all hover:scale-105 ${
                      formData.availability_days.includes(day)
                        ? 'border-primary bg-primary/10'
                        : 'border-gray-200 hover:border-primary/50'
                    }`}
                    data-testid={`day-${day.toLowerCase()}`}
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                        formData.availability_days.includes(day) 
                          ? 'bg-primary border-primary' 
                          : 'border-gray-300'
                      }`}>
                        {formData.availability_days.includes(day) && (
                          <svg className="w-3 h-3 text-white" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                            <path d="M5 13l4 4L19 7"></path>
                          </svg>
                        )}
                      </div>
                      <span className="font-quicksand text-sm">{day}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label className="font-nunito font-semibold">Time Slots *</Label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {TIME_SLOTS.map((slot) => (
                  <div
                    key={slot}
                    onClick={() => handleTimeSlotToggle(slot)}
                    className={`p-3 rounded-xl border-2 cursor-pointer transition-all hover:scale-105 ${
                      formData.availability_time_slots.includes(slot)
                        ? 'border-accent bg-accent/10'
                        : 'border-gray-200 hover:border-accent/50'
                    }`}
                    data-testid={`timeslot-${slot.toLowerCase()}`}
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                        formData.availability_time_slots.includes(slot) 
                          ? 'bg-accent border-accent' 
                          : 'border-gray-300'
                      }`}>
                        {formData.availability_time_slots.includes(slot) && (
                          <svg className="w-3 h-3 text-white" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                            <path d="M5 13l4 4L19 7"></path>
                          </svg>
                        )}
                      </div>
                      <span className="font-quicksand text-sm">{slot}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="certifications" className="font-nunito font-semibold">Certifications (Optional)</Label>
              <Textarea
                id="certifications"
                name="certifications"
                placeholder="List any pet care certifications or training..."
                value={formData.certifications}
                onChange={handleChange}
                className="rounded-xl border-2 border-gray-100 focus:border-orange-300 focus:ring-4 focus:ring-orange-100 transition-all min-h-24"
                data-testid="register-caregiver-certifications-input"
              />
            </div>

            <Button
              type="submit"
              className="w-full rounded-full shadow-md hover:-translate-y-0.5 transition-all duration-200 font-bold h-12 text-lg"
              disabled={loading}
              data-testid="register-caregiver-submit-btn"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground font-quicksand">
              Already have an account?{' '}
              <Link to="/login" className="text-primary font-semibold hover:underline">
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}