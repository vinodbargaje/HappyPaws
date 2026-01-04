import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const PET_TYPES = ['Dog', 'Cat', 'Bird', 'Fish', 'Rabbit', 'Reptile', 'Other'];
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

export default function RegisterPetOwner() {
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    phone: '',
    location: '',
    area: '',
    pincode: '',
    pet_types: [],
    number_of_pets: 1,
    preferred_services: [],
  });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePetTypeToggle = (petType) => {
    setFormData({
      ...formData,
      pet_types: formData.pet_types.includes(petType)
        ? formData.pet_types.filter((t) => t !== petType)
        : [...formData.pet_types, petType],
    });
  };

  const handleServiceToggle = (service) => {
    setFormData({
      ...formData,
      preferred_services: formData.preferred_services.includes(service)
        ? formData.preferred_services.filter((s) => s !== service)
        : [...formData.preferred_services, service],
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.pet_types.length === 0) {
      toast.error('Please select at least one pet type');
      return;
    }
    if (formData.preferred_services.length === 0) {
      toast.error('Please select at least one preferred service');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API}/auth/register/pet-owner`, formData);
      login(response.data.access_token, response.data.user);
      toast.success('Registration successful! Welcome to PetConnect!');
      navigate('/dashboard/owner');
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
          <h1 className="text-3xl sm:text-4xl font-fredoka font-bold text-foreground mb-2" data-testid="register-owner-heading">
            Join as a Pet Owner
          </h1>
          <p className="text-muted-foreground font-quicksand">Find trusted caregivers for your furry friends</p>
        </div>

        <div className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.08)] border border-orange-100/50 bg-white p-8">
          {/* Free Plan Badge */}
          <div className="mb-6 p-4 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-xl border border-primary/20">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <Check className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-nunito font-bold text-lg mb-1">Free Plan Included</h3>
                <p className="text-sm text-muted-foreground font-quicksand">
                  Start with 2 free caregiver connections. Upgrade anytime for unlimited access!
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
                  data-testid="register-owner-name-input"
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
                  data-testid="register-owner-email-input"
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
                  data-testid="register-owner-password-input"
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
                  data-testid="register-owner-phone-input"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label htmlFor="location" className="font-nunito font-semibold">City *</Label>
                <Input
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  required
                  className="rounded-xl border-2 border-gray-100 focus:border-orange-300 focus:ring-4 focus:ring-orange-100 transition-all h-12"
                  data-testid="register-owner-location-input"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="area" className="font-nunito font-semibold">Area *</Label>
                <Input
                  id="area"
                  name="area"
                  value={formData.area}
                  onChange={handleChange}
                  required
                  className="rounded-xl border-2 border-gray-100 focus:border-orange-300 focus:ring-4 focus:ring-orange-100 transition-all h-12"
                  data-testid="register-owner-area-input"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pincode" className="font-nunito font-semibold">Pincode *</Label>
                <Input
                  id="pincode"
                  name="pincode"
                  value={formData.pincode}
                  onChange={handleChange}
                  required
                  className="rounded-xl border-2 border-gray-100 focus:border-orange-300 focus:ring-4 focus:ring-orange-100 transition-all h-12"
                  data-testid="register-owner-pincode-input"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="font-nunito font-semibold">Pet Types *</Label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {PET_TYPES.map((type) => (
                  <div
                    key={type}
                    onClick={() => handlePetTypeToggle(type)}
                    className={`p-3 rounded-xl border-2 cursor-pointer transition-all hover:scale-105 ${
                      formData.pet_types.includes(type)
                        ? 'border-primary bg-primary/10'
                        : 'border-gray-200 hover:border-primary/50'
                    }`}
                    data-testid={`pet-type-${type.toLowerCase()}`}
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                        formData.pet_types.includes(type) 
                          ? 'bg-primary border-primary' 
                          : 'border-gray-300'
                      }`}>
                        {formData.pet_types.includes(type) && (
                          <svg className="w-3 h-3 text-white" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                            <path d="M5 13l4 4L19 7"></path>
                          </svg>
                        )}
                      </div>
                      <span className="font-quicksand text-sm">{type}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="number_of_pets" className="font-nunito font-semibold">Number of Pets *</Label>
              <Input
                id="number_of_pets"
                name="number_of_pets"
                type="number"
                min="1"
                value={formData.number_of_pets}
                onChange={handleChange}
                required
                className="rounded-xl border-2 border-gray-100 focus:border-orange-300 focus:ring-4 focus:ring-orange-100 transition-all h-12"
                data-testid="register-owner-pets-count-input"
              />
            </div>

            <div className="space-y-2">
              <Label className="font-nunito font-semibold">Preferred Services *</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {SERVICES.map((service) => (
                  <div
                    key={service}
                    onClick={() => handleServiceToggle(service)}
                    className={`p-3 rounded-xl border-2 cursor-pointer transition-all hover:scale-105 ${
                      formData.preferred_services.includes(service)
                        ? 'border-secondary bg-secondary/10'
                        : 'border-gray-200 hover:border-secondary/50'
                    }`}
                    data-testid={`service-${service.toLowerCase().replace(/[\s/()]/g, '-')}`}
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                        formData.preferred_services.includes(service) 
                          ? 'bg-secondary border-secondary' 
                          : 'border-gray-300'
                      }`}>
                        {formData.preferred_services.includes(service) && (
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

            <Button
              type="submit"
              className="w-full rounded-full shadow-md hover:-translate-y-0.5 transition-all duration-200 font-bold h-12 text-lg"
              disabled={loading}
              data-testid="register-owner-submit-btn"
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